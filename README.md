# Dreamweaver

A bedtime story generator. Type a description, get back a 4-slide illustrated story narrated in a sleepy voice.

- **Text:** OpenRouter → `openai/gpt-4o-mini`
- **Images:** OpenAI DALL-E 3 (LumenPro adapter stub for later)
- **Voice:** browser `speechSynthesis` (default), OpenAI `tts-1` (upgrade)

## Local development

This machine runs Node from `~/.node-portable/`, which isn't on the system PATH. Two options:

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

Copy `.env.example` to `.env.local`. For pure UI work, set `MOCK_AI=1` and leave the keys blank — `/api/generate` returns canned slides + placeholder SVG images. For real generation, fill in `OPENROUTER_API_KEY` and `OPENAI_API_KEY`.

```env
OPENROUTER_API_KEY=...
OPENAI_API_KEY=...
IMAGE_PROVIDER=dalle   # or "lumenpro" once that adapter is wired
MOCK_AI=               # set to 1 to bypass all paid APIs
```

Keys never reach the browser — every external call lives in a Next.js Route Handler.

## Cost shape (real mode)

Per story: 1 OpenRouter text call (~$0.001) + 4 DALL-E images (~$0.16) + optional TTS (~$0.01–0.02 per slide).

Per-IP rate limit caps stories at 5/hour in-memory. For multi-instance hosting, swap `app/lib/rateLimit.js` for an Upstash-backed bucket.
