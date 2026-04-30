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

## Mock mode (no API keys)

Set `MOCK_AI=1` in `.env.local` to bypass every paid call. `/api/generate` returns a canned 4-slide fox-and-moon story with placeholder SVG images (~1.2s artificial delay so the loader is visible). `/api/tts` returns 503 with a friendly "use Sleepy Voice or unset MOCK_AI" message — the Storyteller path renders the error inline and the user can stay in the free voice. Use this for all UI work; flip `MOCK_AI=` blank only when actually testing real generation.

## Architecture

**Stack:** Next.js 14 App Router, JavaScript (no TypeScript), React 18. Inline SVG for visuals. Plain CSS in `app/globals.css` (no Tailwind, no CSS-in-JS).

**State machine.** `app/page.js` is a `'use client'` orchestrator owning three states: `phase ∈ { idle | generating | reading }` plus a `story` payload and `error` string. Transitions are linear: `idle → generating → reading → idle`. Each phase mounts exactly one screen component (`PromptForm | DreamLoader | StoryViewer`). The `NightSky` backdrop persists across all phases.

**Provider adapter (important).** `app/lib/imageProvider.js` is a one-line dispatcher reading `IMAGE_PROVIDER` env. Two implementations under `app/lib/providers/`:
- `dalle.js` — OpenAI DALL-E 3 (`b64_json` → dataUrl). Default. Working.
- `lumenpro.js` — **stub that throws** "REST API not wired yet". The user has only LumenPro's MCP endpoint, not their public REST URL. When LumenPro REST details surface, only this one file changes.

Add a third provider? Drop a file in `providers/` exporting `generateImage({ prompt, size })` and add a branch in `imageProvider.js`. Don't touch `/api/generate/route.js` for provider swaps — the indirection is the whole point.

**OpenRouter prompt strategy (`app/lib/prompts.js` + `openrouter.js`).** Single call per story, `response_format: { type: 'json_object' }`, model `openai/gpt-4o-mini`. The system prompt enforces 4 slides, 50–120 words each, soothing arc (setup → wonder → discovery → drift-to-sleep), and per-slide `imagePrompt` ending in a fixed style anchor for visual continuity. One call (not four) is what makes the narrative cohere — if you parallelize, characters drift between slides. There's one retry on JSON-parse failure with a stricter "JSON only" reminder appended.

**Voice-over (`app/components/AudioController.js`).** Two modes via `VoiceToggle`:
- `free` → `window.speechSynthesis` (zero server). Includes an iOS-Safari `onend`-unreliability fallback that polls `speechSynthesis.speaking` every 250 ms.
- `storyteller` → `POST /api/tts` (OpenAI `tts-1`, voice `shimmer`, speed 0.9). Returns mp3 blob, played via a hidden `<audio>` element.

The error state is **sticky** — `setError(null)` runs only when actively starting playback, not on every effect re-run. This is on purpose: a silent error after a failed TTS fetch (which happens in mock mode and on missing keys) confused early testers.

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
- **Secrets** (`OPENROUTER_API_KEY`, `OPENAI_API_KEY`) are read **only** in `app/api/*/route.js` and the lib files imported by them — never from a `'use client'` file. The bundle scan in the verification checklist confirms zero leaks.
- **Form submission gotcha for browser automation:** `preview_fill` (and similar tools that set `.value` directly) doesn't always trigger React's controlled-input `onChange`, leaving `state.value === ''` and silently bypassing `if (valid) onSubmit(...)`. Workaround: dispatch an `input` event manually after setting the value, or call `form.requestSubmit()` directly. Real users typing into the textarea aren't affected.
- **`.env.local`** is gitignored; commit `.env.example` only. There is no `.env` (also ignored).
- **`.claude/`** is gitignored. Project-wide settings shouldn't land in tracked paths here.
