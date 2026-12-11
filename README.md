# VERBIX
### Vocabulary • Expression • Reading • Building • Intelligent Exploration

> **"Words Shape Thoughts. VERBIX Shapes Futures."**
>
> **Created & Developed by SHARAN V**

VERBIX is an AI-powered bilingual (English + Tamil) educational platform designed to help students master vocabulary, grammar, reading comprehension, SVO sentence structure, sentence formation, and creative writing with confidence.

---

## Core Learning Modules

1. **Word Explorer & Visual Word Engine** — Phonetics, IPA, syllable breakdown, English + natural Tamil definitions, contextual usage, synonyms, honest antonyms, word family, 3 grammar-checked example sentences, and relevance-first visual references (Wikimedia Commons + Conceptual Scene Cards).
2. **SVO Sentence Decoder** — Color-coded sentence pattern analyzer supporting SVO, SV, SVC, SVOO, SVOC, passive voice, questions, and imperatives with Tamil role explanations.
3. **Grammar Intelligence (Grammar Lab + AI Grammar Corrector)** — Progressive curriculum covering Parts of Speech, Sentence Grammar, all 12 Tenses (with Tamil notes & exercises), and Advanced Grammar, paired with a 3-mode AI Grammar Corrector.
4. **Reading Studio & Paragraph Decoder** — Leveled comprehension passages with interactive MCQ evaluation (main idea, inference, context, tone) and sentence-by-sentence Paragraph Decoder.
5. **Sentence Builder** — Interactive SVO/modifier composer and word-order coach producing Basic, Expanded, and Advanced sentences with Tamil translations.
6. **Creative Writing Studio** — Guided coaching modes (Ideas, Outline, Improve, Mistakes, Vocabulary, Next Sentence) that preserve the student's own voice.
7. **Vocabulary Trainer** — Word of the Day, Academic & Daily-Use English, Formal vs. Informal, Commonly Confused Words, Idioms, Phrasal Verbs, Collocations, and Roots/Affixes.
8. **My Learning Progress, Wordbook & Quiz Engine** — Personal Wordbook, 11 interactive quiz types, adaptive practice recommendations, and pronunciation audio via Web Speech API.

---

## Local Development & Verification

### Environment Variables

Set `GEMINI_API_KEY` in your server environment (never prefix with `VITE_` or expose to the browser).

### Commands

```bash
npm install
npm run dev      # Starts Express + Vite dev server on http://0.0.0.0:3000
npm run lint     # Runs TypeScript type-checking (tsc --noEmit)
npm test         # Runs unit and API integration tests
npm run build    # Builds production frontend into ./dist
npm start        # Serves production Express + ./dist on port 3000
```

---

## Cloudflare Deployment (Workers + Assets / Pages + D1)

1. Build the frontend bundle:
   ```bash
   npm run build
   ```
2. Configure your Gemini secret securely in Cloudflare:
   ```bash
   npx wrangler secret put GEMINI_API_KEY
   ```
3. *(Optional)* Create a Cloudflare D1 database for persistent student wordbooks:
   ```bash
   npx wrangler d1 create verbix-db
   npx wrangler d1 execute verbix-db --file=./worker/schema.sql
   ```
   Uncomment the `[[d1_databases]]` block in `wrangler.toml` with your generated `database_id`.
4. Deploy with Wrangler:
   ```bash
   npx wrangler deploy
   ```

---

© 2026 VERBIX. Created & Developed by **SHARAN V**.
