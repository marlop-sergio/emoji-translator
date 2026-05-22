import { useState } from 'react';
import TranslationItem from './TranslationItem';

const CARD_COLORS = [
  'card-pink', 'card-purple', 'card-blue', 'card-green',
  'card-yellow', 'card-orange', 'card-teal', 'card-rose'
];

export default function PhraseCard({ phrase, onAddTranslation, onVote }) {
  const [emojiInput, setEmojiInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const colorClass = CARD_COLORS[phrase.id % CARD_COLORS.length];

  const topTranslation = phrase.translations[0];

  async function handleSubmit(e) {
    e.preventDefault();
    if (!emojiInput.trim()) return;
    setSubmitting(true);
    await onAddTranslation(phrase.id, emojiInput.trim());
    setEmojiInput('');
    setSubmitting(false);
  }

  return (
    <div className={`phrase-card ${colorClass}`}>
      {topTranslation && topTranslation.votes > 0 && (
        <div className="top-badge">👑 Top Translation</div>
      )}

      <div className="phrase-text">
        <span className="quote-mark">"</span>
        {phrase.text}
        <span className="quote-mark">"</span>
      </div>

      <div className="translation-count">
        {phrase.translations.length === 0
          ? '✨ No translations yet'
          : `${phrase.translations.length} translation${phrase.translations.length > 1 ? 's' : ''}`}
      </div>

      <div className="translations">
        {phrase.translations.length === 0 ? (
          <p className="no-translations">Be the first to translate below! 👇</p>
        ) : (
          phrase.translations.map((t, idx) => (
            <TranslationItem
              key={t.id}
              translation={t}
              isTop={idx === 0 && t.votes > 0}
              onVote={() => onVote(t.id, phrase.id)}
            />
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="emoji-form">
        <input
          type="text"
          value={emojiInput}
          onChange={e => setEmojiInput(e.target.value)}
          placeholder="Your emoji translation... 🎨"
          autoComplete="off"
        />
        <button type="submit" disabled={!emojiInput.trim() || submitting} title="Submit translation">
          {submitting ? '⏳' : '✅'}
        </button>
      </form>
    </div>
  );
}
