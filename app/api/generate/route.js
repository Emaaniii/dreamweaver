import { NextResponse } from 'next/server';
import { generateStory } from '@/app/lib/gemini';
import { generateImage } from '@/app/lib/imagen';
import { getMockStory } from '@/app/lib/mockStory';
import { takeToken, clientIp } from '@/app/lib/rateLimit';

export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(request) {
  const ip = clientIp(request);
  const gate = takeToken(ip);
  if (!gate.ok) {
    return NextResponse.json(
      { error: 'rate_limited', retryAfterSeconds: gate.retryAfterSeconds },
      { status: 429, headers: { 'Retry-After': String(gate.retryAfterSeconds) } }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const description = String(body?.description || '').trim();
  if (description.length < 4) {
    return NextResponse.json({ error: 'description_too_short' }, { status: 400 });
  }
  if (description.length > 500) {
    return NextResponse.json({ error: 'description_too_long' }, { status: 400 });
  }

  if (process.env.MOCK_AI === '1') {
    await new Promise((r) => setTimeout(r, 1200));
    return NextResponse.json(getMockStory());
  }

  try {
    const slides = await generateStory({ description });
    const images = await Promise.all(
      slides.map((s) =>
        generateImage({ prompt: s.imagePrompt }).catch((err) => {
          console.error('image generation failed:', err.message);
          return { dataUrl: null, error: err.message };
        })
      )
    );
    return NextResponse.json({
      slides: slides.map((s, i) => ({
        text: s.text,
        imagePrompt: s.imagePrompt,
        image: images[i],
      })),
    });
  } catch (err) {
    console.error('generate failed:', err);
    return NextResponse.json(
      { error: 'generation_failed', message: err.message },
      { status: 500 }
    );
  }
}
