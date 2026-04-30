'use client';

import { useState } from 'react';
import NightSky from './components/NightSky';
import PromptForm from './components/PromptForm';
import DreamLoader from './components/DreamLoader';
import StoryViewer from './components/StoryViewer';

function mapErrorCode(code) {
  switch (code) {
    case 'rate_limited':
      return "I've told quite a few stories — let's rest a moment and try again soon.";
    case 'description_too_short':
      return 'Tell me a little more — at least a few words.';
    case 'description_too_long':
      return 'Just a sentence or two — keep it short and dreamy.';
    case 'generation_failed':
      return "The dream slipped away. Let's try again.";
    case 'invalid_json':
      return 'Something garbled the request. Please try again.';
    default:
      return null;
  }
}

export default function Home() {
  const [phase, setPhase] = useState('idle');
  const [story, setStory] = useState(null);
  const [error, setError] = useState(null);

  async function handleSubmit(description) {
    setError(null);
    setPhase('generating');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data.message || mapErrorCode(data.error) || `Server returned ${res.status}`
        );
      }
      if (!data.slides || data.slides.length !== 4) {
        throw new Error('The story came back incomplete. Please try again.');
      }
      setStory(data);
      setPhase('reading');
    } catch (err) {
      setError(err.message || 'Something went wrong.');
      setPhase('idle');
    }
  }

  function handleRestart() {
    setStory(null);
    setError(null);
    setPhase('idle');
  }

  return (
    <main className="dreamweaver">
      <NightSky />
      {phase === 'idle' && <PromptForm onSubmit={handleSubmit} error={error} />}
      {phase === 'generating' && <DreamLoader />}
      {phase === 'reading' && story && (
        <StoryViewer story={story} onRestart={handleRestart} />
      )}
    </main>
  );
}
