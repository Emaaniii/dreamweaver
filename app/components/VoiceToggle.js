'use client';

const MODES = [
  { id: 'free', label: 'Sleepy Voice', sub: 'free' },
  { id: 'storyteller', label: 'Storyteller', sub: 'better' },
];

export default function VoiceToggle({ mode, onChange }) {
  return (
    <div className="voice-toggle" role="radiogroup" aria-label="Narration voice">
      {MODES.map((m) => (
        <button
          key={m.id}
          type="button"
          role="radio"
          aria-checked={mode === m.id}
          className={`voice-toggle-option ${mode === m.id ? 'active' : ''}`}
          onClick={() => onChange(m.id)}
        >
          <span className="voice-toggle-label">{m.label}</span>
          <span className="voice-toggle-sub">{m.sub}</span>
        </button>
      ))}
    </div>
  );
}
