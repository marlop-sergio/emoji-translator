import { useState } from 'react';

const VOTED_KEY = 'emoji-translator-voted';

function getVoted() {
  try {
    return new Set(JSON.parse(localStorage.getItem(VOTED_KEY) || '[]'));
  } catch {
    return new Set();
  }
}

function saveVoted(set) {
  localStorage.setItem(VOTED_KEY, JSON.stringify([...set]));
}

export default function TranslationItem({ translation, isTop, onVote }) {
  const [votes, setVotes] = useState(translation.votes);
  const [voted, setVoted] = useState(() => getVoted().has(translation.id));
  const [animating, setAnimating] = useState(false);

  async function handleVote() {
    if (voted) return;
    setAnimating(true);
    setVoted(true);
    setVotes(v => v + 1);

    const stored = getVoted();
    stored.add(translation.id);
    saveVoted(stored);

    await onVote();
    setTimeout(() => setAnimating(false), 600);
  }

  return (
    <div className={`translation-item ${isTop ? 'is-top' : ''} ${animating ? 'bounce' : ''}`}>
      <span className="emoji-display">{translation.emojis}</span>
      <button
        className={`vote-btn ${voted ? 'voted' : ''}`}
        onClick={handleVote}
        title={voted ? 'Already voted!' : 'Vote for this!'}
        disabled={voted}
      >
        {voted ? '❤️' : '🤍'} {votes}
      </button>
    </div>
  );
}
