/**
 * Cloudflare Worker API entry point for VERBIX.
 * Mirrors the Express /api/* endpoints for Cloudflare Workers + Pages + D1 deployment.
 */
import { GoogleGenAI } from '@google/genai';

export interface Env {
  GEMINI_API_KEY: string;
  DB?: D1Database;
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
  'Permissions-Policy': 'camera=(), geolocation=(), microphone=()',
  'Content-Type': 'application/json; charset=utf-8',
};

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: SECURITY_HEADERS,
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/health') {
      return jsonResponse({
        ok: true,
        service: 'VERBIX Worker',
        aiConfigured: Boolean(env.GEMINI_API_KEY),
        d1Configured: Boolean(env.DB),
      });
    }

    if (!env.GEMINI_API_KEY) {
      return jsonResponse(
        { error: 'AI service configuration is missing. Please configure the GEMINI_API_KEY secret.' },
        503
      );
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
      const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
      const body = (await request.json()) as Record<string, unknown>;

      if (url.pathname === '/api/word/explore') {
        const word = String(body.word || '').trim().slice(0, 80);
        if (!word) return jsonResponse({ error: 'Please enter a word to explore.' }, 400);

        const cacheKey = `word:${word.toLowerCase()}:${String(body.level || 'intermediate')}`;
        if (env.VERBIX_CACHE) {
          const cached = await env.VERBIX_CACHE.get(cacheKey);
          if (cached) return new Response(cached, { status: 200, headers: SECURITY_HEADERS });
        }

        const aiRes = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Explain the English word "${word}" in simple English and natural Tamil with part of speech, synonyms, antonyms, word family, and 3 verified example sentences.`,
          config: { responseMimeType: 'application/json' },
        });

        const payload = aiRes.text || '{}';
        if (env.VERBIX_CACHE) {
          await env.VERBIX_CACHE.put(cacheKey, payload, { expirationTtl: 86400 });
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
