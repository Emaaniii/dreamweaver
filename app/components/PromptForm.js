'use client';

import { useState } from 'react';

const MIN_LENGTH = 10;
const MAX_LENGTH = 500;

export default function PromptForm({ onSubmit, error }) {
  const [value, setValue] = useState('');
  const valid = value.trim().length >= MIN_LENGTH;

  return (
    <form
      className="prompt-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSubmit(value.trim());
      }}
    >
      <h1 className="prompt-title">Tell me a story…</h1>
      <p className="prompt-subtitle">
        Whisper a description and I&apos;ll spin a four-part bedtime tale.
      </p>
      <textarea
        className="prompt-input"
        rows={4}
        maxLength={MAX_LENGTH}
        placeholder="A small fox who wants to meet the moon…"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        aria-label="Story description"
      />
      <div className="prompt-meta">
        <span className="prompt-count">
          {value.length}/{MAX_LENGTH}
        </span>
        <button type="submit" className="prompt-submit" disabled={!valid}>
          Spin a Story
        </button>
      </div>
      {error && (
        <div className="prompt-error" role="alert">
          {error}
        </div>
      )}
    </form>
  );
}
