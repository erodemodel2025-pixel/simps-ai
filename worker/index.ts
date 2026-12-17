/**
 * Cloudflare Worker API entry point for SIMPS AI.
 * Mirrors core Express /api/* routes for Cloudflare Workers + Pages + D1 deployment.
 */
import { GoogleGenAI } from '@google/genai';

export interface Env {
  GEMINI_API_KEY?: string;
  OXFORD_APP_ID?: string;
  OXFORD_APP_KEY?: string;
  DB?: D1Database;
  SIMPS_CACHE?: KVNamespace;
  VERBIX_CACHE?: KVNamespace;
}

interface D1Database {
  prepare(query: string): {
    bind(...values: unknown[]): {
      all<T = unknown>(): Promise<{ results: T[] }>;
      run(): Promise<{ success: boolean }>;
    };
  };
}

interface KVNamespace {
  get(key: string): Promise<string | null>;
  put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
}

const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), geolocation=(), microphone=(self)',
  'Content-Type': 'application/json; charset=utf-8',
};

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: SECURITY_HEADERS,
  });
}

function getKv(env: Env): KVNamespace | undefined {
  return env.SIMPS_CACHE || env.VERBIX_CACHE;
}

async function fetchEdgeDictionaryEntry(word: string) {
  const clean = word.trim().toLowerCase();
  try {
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(clean)}`);
    if (!res.ok) return null;
    const data = (await res.json()) as Array<{
      word: string;
      phonetic?: string;
      phonetics?: Array<{ text?: string; audio?: string }>;
      meanings?: Array<{
        partOfSpeech?: string;
        definitions?: Array<{ definition?: string; example?: string; synonyms?: string[]; antonyms?: string[] }>;
      }>;
    }>;
    const entry = data[0];
    if (!entry) return null;

    const usAudio = entry.phonetics?.find((p) => p.audio && /-us\.mp3/i.test(p.audio))?.audio;
    const ukAudio = entry.phonetics?.find((p) => p.audio && /-(uk|gb)\.mp3/i.test(p.audio))?.audio;
    const anyAudio = entry.phonetics?.find((p) => Boolean(p.audio))?.audio;
    const ipa = entry.phonetic || entry.phonetics?.find((p) => p.text)?.text || '';
    const firstMeaning = entry.meanings?.[0];
    const firstDef = firstMeaning?.definitions?.[0];

    return {
      word: entry.word,
      ipa,
      audioUrl: anyAudio || usAudio || ukAudio,
      audioUrls: {
        ...(usAudio ? { us: usAudio } : {}),
        ...(ukAudio ? { uk: ukAudio } : {}),
      },
      partOfSpeech: firstMeaning?.partOfSpeech || 'noun',
      definition: firstDef?.definition || '',
      example: firstDef?.example || '',
      synonyms: Array.from(new Set(firstDef?.synonyms || [])).slice(0, 6),
      antonyms: Array.from(new Set(firstDef?.antonyms || [])).slice(0, 6),
      source: 'Free Dictionary API',
    };
  } catch {
    return null;
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const kv = getKv(env);

    if (url.pathname === '/api/health') {
      return jsonResponse({
        ok: true,
        service: 'SIMPS AI Worker',
        aiConfigured: Boolean(env.GEMINI_API_KEY),
        oxfordConfigured: Boolean(env.OXFORD_APP_ID && env.OXFORD_APP_KEY),
        d1Configured: Boolean(env.DB),
        kvConfigured: Boolean(kv),
      });
    }

    if (url.pathname === '/api/dictionary/lookup' && request.method === 'GET') {
      const word = (url.searchParams.get('word') || '').trim().slice(0, 80);
      if (!word) return jsonResponse({ error: 'Query parameter "word" is required.' }, 400);
      const entry = await fetchEdgeDictionaryEntry(word);
      if (!entry) return jsonResponse({ error: `No verified dictionary entry found for "${word}".` }, 404);
      return jsonResponse(entry);
    }

    if (url.pathname === '/api/wordbook' && env.DB) {
      if (request.method === 'GET') {
        const studentId = url.searchParams.get('studentId') || 'local';
        const { results } = await env.DB.prepare(
          'SELECT word, part_of_speech, phonetic, english_meaning, tamil_meaning, status, date_added FROM wordbook WHERE student_id = ? ORDER BY date_added DESC LIMIT 100'
        )
          .bind(studentId)
          .all();
        return jsonResponse({ entries: results });
      }
      if (request.method === 'POST') {
        const body = (await request.json()) as Record<string, string>;
        if (!body.word) return jsonResponse({ error: 'Word is required.' }, 400);
        await env.DB.prepare(
          'INSERT OR REPLACE INTO wordbook (student_id, word, part_of_speech, phonetic, english_meaning, tamil_meaning, status, date_added) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        )
          .bind(
            body.studentId || 'local',
            body.word,
            body.partOfSpeech || '',
            body.phonetic || '',
            body.englishMeaning || '',
            body.tamilMeaning || '',
            body.status || 'learning',
            new Date().toISOString()
          )
          .run();
        return jsonResponse({ saved: true });
      }
    }

    if (request.method !== 'POST') {
      return jsonResponse({ error: 'Method not allowed.' }, 405);
    }

    try {
      const body = (await request.json()) as Record<string, unknown>;

      if (url.pathname === '/api/explorer/smart-search') {
        const query = String(body.query || '').trim().slice(0, 140);
        if (!query) return jsonResponse({ error: 'Please enter a word or phrase.' }, 400);

        const cacheKey = `smart:${query.toLowerCase()}:${String(body.level || 'intermediate')}`;
        if (kv) {
          const cached = await kv.get(cacheKey);
          if (cached) return new Response(cached, { status: 200, headers: SECURITY_HEADERS });
        }

        const dict = !/\s/.test(query) ? await fetchEdgeDictionaryEntry(query) : null;
        if (dict && !env.GEMINI_API_KEY) {
          return jsonResponse({
            query,
            intent: 'word_lookup',
            intentSummary: 'Verified dictionary lookup',
            relevanceLabel: 'Best match',
            primaryWord: {
              word: dict.word,
              correctSpelling: dict.word,
              phonetic: dict.ipa,
              ipa: dict.ipa,
              audioUrl: dict.audioUrl,
              audioUrls: dict.audioUrls,
              partOfSpeech: dict.partOfSpeech,
              englishMeaning: dict.definition,
              tamilMeaning: '',
              examples: dict.example
                ? [{ sentence: dict.example, tamilTranslation: '', difficulty: 'intermediate', usageExplanation: 'Dictionary example', grammarChecked: true, validationNote: 'Verified' }]
                : [],
              synonyms: dict.synonyms.map((s) => ({ word: s, englishMeaning: '', tamilMeaning: '', usageDifference: '', difficulty: 'intermediate' })),
              antonyms: dict.antonyms.map((a) => ({ word: a, englishMeaning: '', tamilMeaning: '', differenceNote: '' })),
              verifiedSources: [dict.source],
            },
            alternatives: [],
          });
        }

        if (!env.GEMINI_API_KEY) {
          return jsonResponse(
            { error: 'AI service configuration is missing for multi-word smart search.' },
            503
          );
        }

        const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
        const aiRes = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Analyze this English-learning search query for a Tamil learner: "${query}". Return concise JSON with targetWord, partOfSpeech, englishMeaning, tamilMeaning, exampleSentence, and intent.`,
          config: { responseMimeType: 'application/json' },
        });
        const payload = aiRes.text || '{}';
        if (kv) {
          await kv.put(cacheKey, payload, { expirationTtl: 86400 });
        }
        return new Response(payload, { status: 200, headers: SECURITY_HEADERS });
      }

      if (!env.GEMINI_API_KEY) {
        return jsonResponse(
          { error: 'AI service configuration is missing. Please configure GEMINI_API_KEY.' },
          503
        );
      }

      const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

      if (url.pathname === '/api/grammar/correct') {
        const text = String(body.text || '').trim().slice(0, 600);
        if (!text) return jsonResponse({ error: 'Sentence text is required.' }, 400);
        const aiRes = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Check grammar and punctuation of "${text}" while keeping the learner's exact meaning. Return JSON with original, corrected, hasErrors, overallSummary, and overallTamilExplanation.`,
          config: { responseMimeType: 'application/json' },
        });
        return new Response(aiRes.text || '{}', { status: 200, headers: SECURITY_HEADERS });
      }

      if (url.pathname === '/api/word/explore') {
        const word = String(body.word || '').trim().slice(0, 80);
        if (!word) return jsonResponse({ error: 'Please enter a word to explore.' }, 400);

        const cacheKey = `word:${word.toLowerCase()}:${String(body.level || 'intermediate')}`;
        if (kv) {
          const cached = await kv.get(cacheKey);
          if (cached) return new Response(cached, { status: 200, headers: SECURITY_HEADERS });
        }

        const aiRes = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Explain the English word "${word}" in simple English and natural Tamil with part of speech, synonyms, antonyms, word family, and 3 verified example sentences.`,
          config: { responseMimeType: 'application/json' },
        });

        const payload = aiRes.text || '{}';
        if (kv) {
          await kv.put(cacheKey, payload, { expirationTtl: 86400 });
        }
        return new Response(payload, { status: 200, headers: SECURITY_HEADERS });
      }

      return jsonResponse({ error: 'Unsupported worker endpoint.' }, 404);
    } catch {
      return jsonResponse(
        { error: 'Unable to complete your learning request right now. Please try again.' },
        502
      );
    }
  },
};
