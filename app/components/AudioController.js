'use client';

import { useEffect, useRef, useState } from 'react';

export default function AudioController({ text, mode, playing, onEnd }) {
  const audioElRef = useRef(null);
  const audioUrlRef = useRef(null);
  const utteranceRef = useRef(null);
  const pollRef = useRef(null);
  const [error, setError] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);

  function stopAll() {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try { window.speechSynthesis.cancel(); } catch {}
    }
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
    if (audioElRef.current) {
      try {
        audioElRef.current.pause();
        audioElRef.current.currentTime = 0;
      } catch {}
    }
    utteranceRef.current = null;
  }

  function playFreeVoice(textToSpeak, finishCb) {
    if (typeof window === 'undefined' || !window.speechSynthesis) {
      setError('Your browser does not support speech synthesis.');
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

    // iOS fallback: poll for speaking state
    let started = false;
    pollRef.current = setInterval(() => {
      if (!window.speechSynthesis.speaking && !started) {
        // Not started yet; keep waiting briefly
        return;
      }
      started = true;
      if (!window.speechSynthesis.speaking) {
        finishOnce();
      }
    }, 250);
  }

  async function playStorytellerVoice(textToSpeak, finishCb) {
    setError(null);
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: textToSpeak }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || `Couldn't reach the storyteller (${res.status}).`);
      }
      const blob = await res.blob();
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
      const url = URL.createObjectURL(blob);
      audioUrlRef.current = url;
      setAudioUrl(url);
      // Audio element will mount with new src; play in next frame
      requestAnimationFrame(() => {
        const el = audioElRef.current;
        if (el) {
          el.onended = finishCb;
          el.play().catch(() => finishCb());
        } else {
          finishCb();
        }
      });
    } catch (err) {
      setError(err.message);
      finishCb();
    }
  }

  useEffect(() => {
    stopAll();
    if (!playing || !text) return;

    setError(null);
    if (mode === 'free') {
      playFreeVoice(text, () => {
        if (onEnd) onEnd();
      });
    } else {
      playStorytellerVoice(text, () => {
        if (onEnd) onEnd();
      });
    }

    return () => {
      stopAll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, text, mode]);

  // Cleanup blob URL on unmount
  useEffect(() => {
    return () => {
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    };
  }, []);

  return (
    <>
      {audioUrl && mode === 'storyteller' && (
        <audio ref={audioElRef} src={audioUrl} preload="auto" hidden />
      )}
      {error && (
        <div className="tts-error" role="alert">
          {error}
        </div>
      )}
    </>
  );
}
