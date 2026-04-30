import { NextResponse } from 'next/server';
import { synthesize } from '@/app/lib/tts';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const text = String(body?.text || '').trim();
  if (!text) return NextResponse.json({ error: 'text_required' }, { status: 400 });
  if (text.length > 1500) return NextResponse.json({ error: 'text_too_long' }, { status: 400 });

  const voice = body?.voice && /^[a-z]+$/.test(body.voice) ? body.voice : 'shimmer';

  if (process.env.MOCK_AI === '1') {
    return NextResponse.json(
      { error: 'tts_disabled_in_mock', message: 'OpenAI TTS is unavailable in mock mode. Use the free Sleepy Voice or unset MOCK_AI.' },
      { status: 503 }
    );
  }

  try {
    const audio = await synthesize({ text, voice });
    return new Response(audio, {
      status: 200,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'private, max-age=3600',
      },
    });
  } catch (err) {
    console.error('tts failed:', err);
    return NextResponse.json(
      { error: 'tts_failed', message: err.message },
      { status: 500 }
    );
  }
}
