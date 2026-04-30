# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev     # http://localhost:3000  (autoPort if 3000 is busy)
npm run build
npm start       # serve production build
npm run lint
```

The `dev`/`build`/`start`/`lint` scripts call `node ./node_modules/next/dist/bin/next ...` directly — avoids the `env: node not found` failure when `~/.node-portable/bin` isn't on PATH. There is no test runner.

**Node:** This machine has no system Node. Node 20 lives at `~/.node-portable/`. Only `npm install` needs PATH gymnastics — once `node_modules` exists, every subsequent `npm run *` works because the scripts use absolute-relative paths to the Next binary.

```bash
# first time only
PATH="$HOME/.node-portable/bin:$PATH" npm install
# OR
~/.node-portable/bin/npm install
```

## Mock mode (no API key)

Set `MOCK_AI=1` in `.env.local` to bypass every Google call. `/api/generate` returns a canned 4-slide fox-and-moon story with placeholder SVG images (~1.2s artificial delay so the loader is visible). Use this for all UI work; flip `MOCK_AI=` blank only when testing real generation.

## Architecture

**Stack:** Next.js 14 App Router, JavaScript (no TypeScript), React 18. Inline SVG for visuals. Plain CSS in `app/globals.css` (no Tailwind, no CSS-in-JS).

**State machine.** `app/page.js` is a `'use client'` orchestrator owning three states: `phase ∈ { idle | generating | reading }` plus a `story` payload and `error` string. Transitions are linear: `idle → generating → reading → idle`. Each phase mounts exactly one screen component (`PromptForm | DreamLoader | StoryViewer`). The `NightSky` backdrop persists across all phases.

**One provider, one key (Google).** The single `GEMINI_API_KEY` in `.env.local` powers both text and images via the Generative Language API at `generativelanguage.googleapis.com`:
- `app/lib/gemini.js` — `generateStory({ description })` calls `gemini-2.5-flash` with `responseMimeType: 'application/json'` + `responseSchema` so output is valid JSON guaranteed by the model. Single call per story (not four parallel calls) — narrative continuity comes from one model invocation seeing the whole story arc. One retry on JSON parse failure with a stricter system reminder.
- `app/lib/imagen.js` — `generateImage({ prompt, aspectRatio })` calls `imagen-3.0-generate-002:predict`. Returns `{ dataUrl: 'data:image/png;base64,...' }`. Imagen is paid-only on Google's tier — the Gemini free tier covers text but not images.
- `app/lib/prompts.js` — system prompt + `RESPONSE_SCHEMA` (OpenAPI subset Gemini understands).

The `/api/generate` route handler orchestrates: rate-limit check → `generateStory` → `Promise.all` of 4 `generateImage` calls → combined response.

**Voice-over (`app/components/AudioController.js`).** Browser-only — `window.speechSynthesis`, no server route. Includes an iOS-Safari `onend`-unreliability fallback that polls `speechSynthesis.speaking` every 250 ms. There is no Storyteller/paid voice path; the Gemini-only architecture intentionally drops it. If you need a higher-quality voice later, add `app/api/tts/route.js` calling Google Cloud Text-to-Speech (separate Google Cloud product, requires service account + billing).

**Rate limit (`app/lib/rateLimit.js`).** In-memory token bucket per IP, 5 stories / hour, refilled continuously. Resets on every server restart and every Fast Refresh in dev — that's fine for a single-instance deploy. For multi-instance hosting swap the `Map` for an Upstash-backed bucket; the `takeToken` API stays the same.

## Visual decomposition

- **NightSky** = `night-sky-gradient` (layered radials over `#0a1230 → #1c2657`) + `StarField` + `CrescentMoon`. Fixed full-bleed, `z-index: 0`, `pointer-events: none`.
- **StarField** — 110 randomly-positioned `<span class="star">`s with staggered `twinkle` keyframe (opacity + scale). **Hydration trap:** randomization runs in `useEffect`-gated `mounted` state so SSR markup matches CSR. If you skip the gate you'll get hydration warnings.
- **CrescentMoon** — outer halo radial + inner `moonFill` radial + offset navy circle to carve the crescent + specular `<ellipse class="moon-shine">` driven by `moonShimmer` keyframe. Position lives in `.night-sky .crescent-moon` (top-right); the loader uses the bare `.crescent-moon` (no positioning).
- **CloudBubble** — multi-bump SVG `<path>` with `feGaussianBlur stdDeviation="2.5"` + drop-shadow, semi-opaque `rgba(220,220,235,0.78)` fill. **HTML text is overlaid via absolute positioning, not `<foreignObject>`** — better text rendering and a11y.

All keyframes (`twinkle`, `moonShimmer`, `cloudDrift`, `dreamPulse`, `fadeIn`) live in `globals.css`. There's a `prefers-reduced-motion` block that flattens everything to 0.01ms.

## Conventions worth knowing

- **`'use client'`** is on every interactive component plus `page.js`. There are no Server Components — by design (the whole UI is stateful and the only server work is in Route Handlers).
- **Path alias `@/*`** maps to repo root via `jsconfig.json`. Use `@/app/lib/...` instead of long relative imports.
- **The secret** (`GEMINI_API_KEY`) is read **only** in `app/lib/gemini.js` and `app/lib/imagen.js`, which are imported only from `app/api/generate/route.js`. Never from a `'use client'` file.
- **Form submission gotcha for browser automation:** `preview_fill` (and similar tools that set `.value` directly) doesn't always trigger React's controlled-input `onChange`, leaving `state.value === ''` and silently bypassing `if (valid) onSubmit(...)`. Workaround: dispatch an `input` event manually after setting the value, or call `form.requestSubmit()` directly. Real users typing into the textarea aren't affected.
- **`.env.local`** is gitignored; commit `.env.example` only. There is no `.env` (also ignored).
- **`.claude/`** is gitignored. Project-wide settings shouldn't land in tracked paths here.
- **Vercel deploy note:** `/api/generate` sets `maxDuration = 60` to match Hobby-tier function limits. With Gemini text (~3s) + Imagen 3 images (~5–10s each, parallel), real-mode generation typically completes in 15–25s.
