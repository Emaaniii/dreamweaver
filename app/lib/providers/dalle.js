const OPENAI_IMAGES_URL = 'https://api.openai.com/v1/images/generations';

export async function generateImage({ prompt, size = '1024x1024' }) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OPENAI_API_KEY is not configured');

  const res = await fetch(OPENAI_IMAGES_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'dall-e-3',
      prompt,
      size,
      n: 1,
      response_format: 'b64_json',
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`OpenAI Images ${res.status}: ${text}`);
  }

  const data = await res.json();
  const b64 = data?.data?.[0]?.b64_json;
  if (!b64) throw new Error('OpenAI Images returned no image data');

  return { dataUrl: `data:image/png;base64,${b64}`, provider: 'dalle' };
}
