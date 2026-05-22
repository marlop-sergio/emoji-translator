import express from 'express';
import cors from 'cors';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DB_FILE = join(__dirname, 'db.json');

const SEED_DATA = {
  phrases: [
    { id: 1, text: "I need coffee", created_at: new Date().toISOString() },
    { id: 2, text: "It's Monday morning", created_at: new Date().toISOString() },
    { id: 3, text: "I'm absolutely starving", created_at: new Date().toISOString() },
    { id: 4, text: "Best day ever!", created_at: new Date().toISOString() },
    { id: 5, text: "Can't wait for the weekend", created_at: new Date().toISOString() }
  ],
  translations: [
    { id: 1,  phrase_id: 1, emojis: "☕😩🙏",     votes: 5,  created_at: new Date().toISOString() },
    { id: 2,  phrase_id: 1, emojis: "🫖😴💤",     votes: 3,  created_at: new Date().toISOString() },
    { id: 3,  phrase_id: 2, emojis: "😭📅🌧️",    votes: 8,  created_at: new Date().toISOString() },
    { id: 4,  phrase_id: 2, emojis: "⏰😤🥱",     votes: 6,  created_at: new Date().toISOString() },
    { id: 5,  phrase_id: 3, emojis: "🍕👀😤",     votes: 4,  created_at: new Date().toISOString() },
    { id: 6,  phrase_id: 3, emojis: "🐻🍔🔥",     votes: 2,  created_at: new Date().toISOString() },
    { id: 7,  phrase_id: 4, emojis: "🌟🎉🥳✨",   votes: 9,  created_at: new Date().toISOString() },
    { id: 8,  phrase_id: 4, emojis: "🦄🌈💫🎊",   votes: 7,  created_at: new Date().toISOString() },
    { id: 9,  phrase_id: 5, emojis: "📅😮‍💨🕐",  votes: 5,  created_at: new Date().toISOString() },
    { id: 10, phrase_id: 5, emojis: "🛋️🎮🍿🙌", votes: 11, created_at: new Date().toISOString() }
  ],
  nextPhraseId: 6,
  nextTranslationId: 11
};

function loadDb() {
  try {
    return JSON.parse(readFileSync(DB_FILE, 'utf8'));
  } catch {
    saveDb(SEED_DATA);
    return SEED_DATA;
  }
}

function saveDb(data) {
  writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

let db = loadDb();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/phrases', (req, res) => {
  const result = db.phrases
    .slice()
    .reverse()
    .map(p => ({
      ...p,
      translations: db.translations
        .filter(t => t.phrase_id === p.id)
        .sort((a, b) => b.votes - a.votes)
    }));
  res.json(result);
});

app.post('/api/phrases', (req, res) => {
  const { text } = req.body;
  if (!text?.trim()) return res.status(400).json({ error: 'Text is required' });

  const phrase = {
    id: db.nextPhraseId++,
    text: text.trim(),
    created_at: new Date().toISOString()
  };
  db.phrases.push(phrase);
  saveDb(db);
  res.status(201).json({ ...phrase, translations: [] });
});

app.post('/api/phrases/:id/translations', (req, res) => {
  const { emojis } = req.body;
  const phraseId = parseInt(req.params.id);
  if (!emojis?.trim()) return res.status(400).json({ error: 'Emojis are required' });

  const translation = {
    id: db.nextTranslationId++,
    phrase_id: phraseId,
    emojis: emojis.trim(),
    votes: 0,
    created_at: new Date().toISOString()
  };
  db.translations.push(translation);
  saveDb(db);
  res.status(201).json(translation);
});

app.post('/api/translations/:id/vote', (req, res) => {
  const id = parseInt(req.params.id);
  const translation = db.translations.find(t => t.id === id);
  if (!translation) return res.status(404).json({ error: 'Not found' });
  translation.votes++;
  saveDb(db);
  res.json(translation);
});

if (existsSync(join(__dirname, 'dist'))) {
  app.use(express.static(join(__dirname, 'dist')));
  app.get('*', (_req, res) => res.sendFile(join(__dirname, 'dist', 'index.html')));
}

app.listen(3002, () => {
  console.log('🚀 Emoji Translator API running at http://localhost:3002');
});
