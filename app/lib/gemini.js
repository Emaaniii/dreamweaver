import { SYSTEM_PROMPT, buildUserPrompt, RESPONSE_SCHEMA } from './prompts';

const MODEL = 'gemini-2.5-flash';
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

function parseSlides(raw) {
  const text = raw?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Gemini returned no content');
  const parsed = JSON.parse(text);
  if (!Array.isArray(parsed.slides) || parsed.slides.length !== 4) {
    throw new Error('Gemini response did not contain 4 slides');
  }
  return parsed.slides.map((s) => ({
    text: String(s.text || '').trim(),
    imagePrompt: String(s.imagePrompt || '').trim(),
  }));
}

async function callGemini(apiKey, contents, extraSystem) {
  const body = {
    systemInstruction: {
      parts: [{ text: SYSTEM_PROMPT + (extraSystem ? `\n\n${extraSystem}` : '') }],
    },
    contents: [{ role: 'user', parts: [{ text: contents }] }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: RESPONSE_SCHEMA,
      temperature: 0.85,
    },
  };
  const res = await fetch(`${ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini ${res.status}: ${errText}`);
  }
  return res.json();
}

export async function generateStory({ description }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not configured');

  const userPrompt = buildUserPrompt(description);

  try {
    return parseSlides(await callGemini(apiKey, userPrompt));
  } catch (firstErr) {
    return parseSlides(
      await callGemini(
        apiKey,
        userPrompt,
        'Your previous response was invalid. Respond with valid JSON only matching the requested shape.'
      )
    );
  }
}
