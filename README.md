# Dreamweaver

A bedtime story generator. Type a description, get back a 4-slide illustrated story narrated in the browser's sleepy voice.

- **Text:** Google Gemini (`gemini-2.5-flash`) via the Generative Language API
- **Images:** Google Imagen 3 (`imagen-3.0-generate-002`) via the same API
- **Voice:** browser `speechSynthesis`

One Google AI Studio API key powers both text and image generation.

## Local development

This machine runs Node from `~/.node-portable/`, which isn't on the system PATH. Two options for the first install:

```bash
# Option A — prepend PATH for the install only
PATH="$HOME/.node-portable/bin:$PATH" npm install

# Option B — call the portable npm directly
~/.node-portable/bin/npm install
```

The `dev`/`build`/`start` scripts invoke `node ./node_modules/next/dist/bin/next` directly, so once dependencies are installed any `npm run dev` works without further PATH gymnastics.

```bash
npm run dev   # http://localhost:3000
```

## Environment

Copy `.env.example` to `.env.local`. For pure UI work, set `MOCK_AI=1` and leave `GEMINI_API_KEY` blank — `/api/generate` returns canned slides + placeholder SVG images. For real generation, get a key from https://aistudio.google.com/apikey and paste it in.

```env
GEMINI_API_KEY=...
MOCK_AI=               # set to 1 to bypass all paid APIs
```

The key never reaches the browser — every external call lives in a Next.js Route Handler.

## Cost shape (real mode)

Per story: 1 Gemini text call (essentially free at low volume — Gemini 2.5 Flash has a generous free tier) + 4 Imagen 3 calls (~3¢ each, so ~12¢/story). Imagen requires a paid Google account with billing enabled; the free tier covers Gemini text only.

Per-IP rate limit caps stories at 5/hour in-memory. For multi-instance hosting, swap `app/lib/rateLimit.js` for an Upstash-backed bucket.
