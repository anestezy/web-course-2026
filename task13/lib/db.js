import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';

const dbPath = process.env.VERCEL
  ? path.join('/tmp', 'database.sqlite')
  : path.join(process.cwd(), 'data', 'database.sqlite');

if (!process.env.VERCEL) {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
}

function initDb(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
    );
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL,
      category_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      comment TEXT,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );
  `);

  const { count } = db.prepare('SELECT COUNT(*) AS count FROM categories').get();
  if (count === 0) {
    const insert = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
    insert.run('Еда', 'expense');
    insert.run('Транспорт', 'expense');
    insert.run('Зарплата', 'income');
  }
}

function createDb() {
  const db = new Database(dbPath);
  db.pragma('foreign_keys = ON');
  initDb(db);
  return db;
}

const globalForDb = globalThis;
export const db = globalForDb.__zenMoneyDb ?? (globalForDb.__zenMoneyDb = createDb());