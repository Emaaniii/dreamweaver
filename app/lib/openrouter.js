import { SYSTEM_PROMPT, buildUserPrompt } from './prompts';

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'openai/gpt-4o-mini';

function parseSlides(raw) {
  const content = raw?.choices?.[0]?.message?.content;
  if (!content) throw new Error('OpenRouter returned no message content');
  const parsed = JSON.parse(content);
  if (!Array.isArray(parsed.slides) || parsed.slides.length !== 4) {
    throw new Error('OpenRouter response did not contain 4 slides');
  }
  return parsed.slides.map((s) => ({
    text: String(s.text || '').trim(),
    imagePrompt: String(s.imagePrompt || '').trim(),
  }));
}

async function callOpenRouter(apiKey, messages) {
  const res = await fetch(OPENROUTER_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://dreamweaver.local',
      'X-Title': 'Dreamweaver',
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      response_format: { type: 'json_object' },
      temperature: 0.85,
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenRouter ${res.status}: ${text}`);
  }
  return res.json();
}

export async function generateStory({ description }) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('OPENROUTER_API_KEY is not configured');

  const baseMessages = [
    { role: 'system', content: SYSTEM_PROMPT },
    { role: 'user', content: buildUserPrompt(description) },
  ];

  try {
    return parseSlides(await callOpenRouter(apiKey, baseMessages));
  } catch (firstErr) {
    const retryMessages = [
      ...baseMessages,
      { role: 'system', content: 'Your previous response was invalid. Respond with valid JSON only matching the requested shape — no markdown, no commentary.' },
    ];
    return parseSlides(await callOpenRouter(apiKey, retryMessages));
  }
}
