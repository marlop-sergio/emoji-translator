import { useState, useEffect } from 'react';
import PhraseCard from './components/PhraseCard';
import SubmitPhraseForm from './components/SubmitPhraseForm';

export default function App() {
  const [phrases, setPhrases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchPhrases();
  }, []);

  async function fetchPhrases() {
    try {
      const res = await fetch('/api/phrases');
      setPhrases(await res.json());
    } catch {
      setError('Could not connect to server. Make sure it is running.');
    } finally {
      setLoading(false);
    }
  }

  async function addPhrase(text) {
    const res = await fetch('/api/phrases', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    const newPhrase = await res.json();
    setPhrases(prev => [newPhrase, ...prev]);
  }

  async function addTranslation(phraseId, emojis) {
    const res = await fetch(`/api/phrases/${phraseId}/translations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ emojis })
    });
    const newTranslation = await res.json();
    setPhrases(prev => prev.map(p =>
      p.id === phraseId
        ? { ...p, translations: [...p.translations, newTranslation] }
        : p
    ));
  }

  async function vote(translationId, phraseId) {
    const res = await fetch(`/api/translations/${translationId}/vote`, { method: 'POST' });
    const updated = await res.json();
    setPhrases(prev => prev.map(p =>
      p.id === phraseId
        ? {
            ...p,
            translations: p.translations
              .map(t => t.id === translationId ? updated : t)
              .sort((a, b) => b.votes - a.votes)
          }
        : p
    ));
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header-emoji-row">
          {['🌈', '✨', '🎨', '🦄', '💫', '🎉', '🌟', '💬'].map((e, i) => (
            <span key={i} className="float-emoji" style={{ animationDelay: `${i * 0.3}s` }}>{e}</span>
          ))}
        </div>
        <h1>Emoji Translator</h1>
        <p>Turn words into vibes! Submit phrases and translate them into emoji magic ✨</p>
        <div className="header-hint">
          💡 Tip: Open your emoji picker with <kbd>Win + .</kbd> (Windows) or <kbd>⌘ + Ctrl + Space</kbd> (Mac)
        </div>
      </header>

      <main className="main">
        <SubmitPhraseForm onSubmit={addPhrase} />

        {loading && (
          <div className="status-message">
            <span className="spin">🌀</span> Loading the emoji universe...
          </div>
        )}

        {error && (
          <div className="status-message error">
            ⚠️ {error}
          </div>
        )}

        {!loading && !error && phrases.length === 0 && (
          <div className="status-message">
            🙈 No phrases yet! Be the first to add one above!
          </div>
        )}

        {!loading && !error && phrases.length > 0 && (
          <div className="phrases-grid">
            {phrases.map(phrase => (
              <PhraseCard
                key={phrase.id}
                phrase={phrase}
                onAddTranslation={addTranslation}
                onVote={vote}
              />
            ))}
          </div>
        )}
      </main>

      <footer className="footer">
        Made with 💜 and emojis
      </footer>
    </div>
  );
}
