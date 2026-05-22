import { useState } from 'react';

export default function SubmitPhraseForm({ onSubmit }) {
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setSubmitting(true);
    await onSubmit(text.trim());
    setText('');
    setSubmitting(false);
  }

  return (
    <div className="submit-phrase-form">
      <h2>💬 Add a Phrase to Translate</h2>
      <p className="form-hint">Share an expression, mood, or moment — let the emoji magic begin!</p>
      <form onSubmit={handleSubmit}>
        <div className="input-row">
          <input
            type="text"
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder='e.g. "I need coffee" or "Friday afternoon feeling"...'
            maxLength={200}
            autoComplete="off"
          />
          <button type="submit" disabled={!text.trim() || submitting} className="submit-btn">
            {submitting ? '⏳ Adding...' : '🚀 Add Phrase'}
          </button>
        </div>
        {text.length > 150 && (
          <div className="char-count">{200 - text.length} characters left</div>
        )}
      </form>
    </div>
  );
}
