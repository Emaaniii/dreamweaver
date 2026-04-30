'use client';

import { useEffect, useRef, useState } from 'react';

export default function AudioController({ text, playing, onEnd }) {
  const utteranceRef = useRef(null);
  const pollRef = useRef(null);
  const [error, setError] = useState(null);

  function stopAll() {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch {}
    }
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
    utteranceRef.current = null;
  }

  function speak(textToSpeak, finishCb) {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      setError('Your browser does not support spoken narration.');
      finishCb();
      return;
    }
    const u = new SpeechSynthesisUtterance(textToSpeak);
    u.rate = 0.9;
    u.pitch = 1.0;
    let finished = false;
    const finishOnce = () => {
      if (finished) return;
      finished = true;
      if (pollRef.current) {
        clearInterval(pollRef.current);
        pollRef.current = null;
      }
      finishCb();
    };
    u.onend = finishOnce;
    u.onerror = finishOnce;
    utteranceRef.current = u;
    window.speechSynthesis.speak(u);

    // iOS Safari fallback: poll for speaking state
    let started = false;
    pollRef.current = setInterval(() => {
      if (!window.speechSynthesis.speaking && !started) return;
      started = true;
      if (!window.speechSynthesis.speaking) finishOnce();
    }, 250);
  }

  useEffect(() => {
    stopAll();
    if (!playing || !text) return;

    setError(null);
    speak(text, () => {
      if (onEnd) onEnd();
    });

    return () => {
      stopAll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, text]);

  if (!error) return null;
  return (
    <div className="tts-error" role="alert">
      {error}
    </div>
  );
}
