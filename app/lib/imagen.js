const MODEL = 'imagen-3.0-generate-002';
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:predict`;

export async function generateImage({ prompt, aspectRatio = '1:1' }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not configured');

  const body = {
    instances: [{ prompt }],
    parameters: {
      sampleCount: 1,
      aspectRatio,
      personGeneration: 'ALLOW_ADULT',
      safetyFilterLevel: 'BLOCK_ONLY_HIGH',
    },
  };

  const res = await fetch(`${ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Imagen ${res.status}: ${errText}`);
  }

  const data = await res.json();
  const pred = data?.predictions?.[0];
  const b64 = pred?.bytesBase64Encoded;
  const mime = pred?.mimeType || 'image/png';
  if (!b64) throw new Error('Imagen returned no image data');

  return { dataUrl: `data:${mime};base64,${b64}`, provider: 'imagen' };
}
