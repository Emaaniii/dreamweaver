'use client';

import { useEffect, useRef, useState } from 'react';
import Slide from './Slide';
import VoiceToggle from './VoiceToggle';
import AudioController from './AudioController';

export default function StoryViewer({ story, onRestart }) {
  const [index, setIndex] = useState(0);
  const [voiceMode, setVoiceMode] = useState('free');
  const [playing, setPlaying] = useState(false);
  const total = story.slides.length;

  const advanceTimerRef = useRef(null);
  const touchStartXRef = useRef(null);

  function clearAdvanceTimer() {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }

  const goPrev = () => {
    clearAdvanceTimer();
    setIndex((i) => Math.max(0, i - 1));
  };
  const goNext = () => {
    clearAdvanceTimer();
    setIndex((i) => Math.min(total - 1, i + 1));
  };
  const goTo = (i) => {
    clearAdvanceTimer();
    setIndex(Math.max(0, Math.min(total - 1, i)));
  };

  // Stop playback and any pending auto-advance when slide changes
  useEffect(() => {
    setPlaying(false);
    return clearAdvanceTimer;
  }, [index]);

  function handleVoiceChange(next) {
    if (next === voiceMode) return;
    if (playing) {
      // Brief stop, then restart in new mode
      setPlaying(false);
      setVoiceMode(next);
      setTimeout(() => setPlaying(true), 60);
    } else {
      setVoiceMode(next);
    }
  }

  function onAudioEnd() {
    setPlaying(false);
    if (index < total - 1) {
      advanceTimerRef.current = setTimeout(() => {
        setIndex((i) => Math.min(total - 1, i + 1));
      }, 2000);
    }
  }

  function onTouchStart(e) {
    touchStartXRef.current = e.changedTouches[0].clientX;
  }
  function onTouchEnd(e) {
    if (touchStartXRef.current == null) return;
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) > 50) {
      if (dx > 0) goPrev();
      else goNext();
    }
  }

  const slide = story.slides[index];

  return (
    <div
      className="story-viewer"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <VoiceToggle mode={voiceMode} onChange={handleVoiceChange} />

      <div className="slide-stage">
        <button
          className="nav-chevron prev"
          onClick={goPrev}
          disabled={index === 0}
          aria-label="Previous slide"
        >
          ‹
        </button>

        <Slide slide={slide} index={index} total={total} />

        <button
          className="nav-chevron next"
          onClick={goNext}
          disabled={index === total - 1}
          aria-label="Next slide"
        >
          ›
        </button>
      </div>

      <div className="dot-indicators" role="tablist">
        {story.slides.map((_, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={`Go to slide ${i + 1}`}
            className={`dot ${i === index ? 'active' : ''}`}
            onClick={() => goTo(i)}
          >
            <svg viewBox="0 0 10 10" width="14" height="14" aria-hidden="true">
              <polygon
                points="5,0 6.2,3.8 10,3.8 6.9,6.2 8.1,10 5,7.6 1.9,10 3.1,6.2 0,3.8 3.8,3.8"
                fill="currentColor"
              />
            </svg>
          </button>
        ))}
      </div>

      <div className="viewer-controls">
        <button
          type="button"
          className="play-button"
          onClick={() => setPlaying((p) => !p)}
        >
          {playing ? '⏸  Pause' : '▶  Play'}
        </button>
        <button type="button" className="restart-button" onClick={onRestart}>
          Tell another
        </button>
      </div>

      <AudioController
        text={slide.text}
        mode={voiceMode}
        playing={playing}
        onEnd={onAudioEnd}
      />
    </div>
  );
}
