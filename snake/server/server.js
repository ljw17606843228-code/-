const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// 提供游戏页面与静态资源，便于同一地址联网互通
const gameRoot = path.join(__dirname, '..');
app.use(express.static(gameRoot));
app.get('/', (req, res) => {
  res.sendFile(path.join(gameRoot, 'index.html'));
});

const dbPath = path.join(__dirname, 'leaderboard.db');
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS leaderboard (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    score INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_leaderboard_name ON leaderboard(name);
  CREATE INDEX IF NOT EXISTS idx_leaderboard_score ON leaderboard(score DESC);
`);

// GET 全服排行榜（按分数从高到低，同名只保留最高分）
app.get('/api/leaderboard', (req, res) => {
  try {
    const rows = db.prepare(`
      SELECT name, MAX(score) AS score
      FROM leaderboard
      GROUP BY name
      ORDER BY score DESC
    `).all();
    res.json(rows.map(r => ({ name: r.name || '匿名', score: r.score })));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '获取排行榜失败' });
  }
});

// POST 提交分数（同名则更新为更高分）
app.post('/api/leaderboard', (req, res) => {
  try {
    const { name, score } = req.body;
    const displayName = (name && String(name).trim()) ? String(name).trim() : '匿名';
    const numScore = Math.max(0, parseInt(score, 10) || 0);
    const now = Date.now();

    const existing = db.prepare('SELECT id, score FROM leaderboard WHERE name = ?').get(displayName);
    if (existing) {
      if (numScore > existing.score) {
        db.prepare('UPDATE leaderboard SET score = ?, updated_at = ? WHERE name = ?').run(numScore, now, displayName);
      }
    } else {
      db.prepare('INSERT INTO leaderboard (name, score, updated_at) VALUES (?, ?, ?)').run(displayName, numScore, now);
    }
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '提交失败' });
  }
});

app.listen(PORT, () => {
  console.log(`贪吃蛇服务已启动: http://localhost:${PORT}`);
  console.log('  打开上述地址即可玩游戏，排行榜全服互通');
  console.log('  GET  /api/leaderboard - 获取全服排行榜');
  console.log('  POST /api/leaderboard - 提交分数 (body: { name, score })');
});
