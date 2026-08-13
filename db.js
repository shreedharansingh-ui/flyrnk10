// db.js
// Sets up the SQLite database, creates the `tasks` table if it doesn't
// already exist, and seeds three example tasks the very first time the
// app runs (i.e. only when the table is empty).

const Database = require("better-sqlite3");
const path = require("path");

const DB_PATH = path.join(__dirname, "tasks.db");
const db = new Database(DB_PATH);

// Stage 0: create table if missing
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    done INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

// Seed example tasks only if table is empty
const countRow = db.prepare("SELECT COUNT(*) AS count FROM tasks").get();

if (countRow.count === 0) {
  const insert = db.prepare(
    "INSERT INTO tasks (title, done) VALUES (?, ?)"
  );
  const seed = db.transaction((tasks) => {
    for (const t of tasks) insert.run(t.title, t.done ? 1 : 0);
  });

  seed([
    { title: "Buy milk", done: 0 },
    { title: "Read chapter 3", done: 0 },
    { title: "Walk the dog", done: 1 },
  ]);

  console.log("Seeded 3 example tasks (first run).");
}

module.exports = db;
