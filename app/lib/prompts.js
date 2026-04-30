export const SYSTEM_PROMPT = `You are a bedtime storyteller. You craft soothing 4-part stories for a child to fall asleep to.

Rules:
- Exactly 4 slides.
- Each slide's "text" is 50–120 words.
- Tone: gentle, calm, dreamy. No jeopardy, no abrupt loud sounds, no scary turns.
- Narrative arc across the slides: (1) calm setup, (2) gentle wonder, (3) quiet discovery, (4) drifting peacefully to sleep.
- The final slide must end with the main character — or the listener — falling asleep.
- Each slide has an "imagePrompt": a vivid scene description ending with this exact style anchor: "watercolor dreamscape, soft pastel palette, gentle moonlight, no text". Keep characters and setting consistent across all four images.
- Respond with JSON only. No commentary, no markdown fences.`;

export function buildUserPrompt(description) {
  const trimmed = String(description || '').trim().slice(0, 500);
  return `Story description: ${trimmed}

Respond with JSON in exactly this shape:
{
  "slides": [
    { "text": "...", "imagePrompt": "..." },
    { "text": "...", "imagePrompt": "..." },
    { "text": "...", "imagePrompt": "..." },
    { "text": "...", "imagePrompt": "..." }
  ]
}`;
}

// Gemini response schema (OpenAPI-subset). Gemini enforces this server-side
// when generationConfig.responseSchema is set + responseMimeType is JSON.
export const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    slides: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          text: { type: 'string' },
          imagePrompt: { type: 'string' },
        },
        required: ['text', 'imagePrompt'],
      },
    },
  },
  required: ['slides'],
};
