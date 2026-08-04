import Database from 'better-sqlite3';

// Connects to a file named 'local.db' in your project root. 
// It will create the file automatically if it doesn't exist.
const db = new Database('local.db');

// Optional: Make it faster and safer
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    due_date TEXT NOT NULL, 
    topic TEXT,
    status TEXT CHECK(status IN ('Todo', 'In-Progress', 'Complete')) NOT NULL DEFAULT 'Todo',
    is_archived INTEGER NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`);
export default db;