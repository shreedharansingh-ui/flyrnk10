// server.js
// Same CRUD API as Assignment 1 (Week 2), but now every endpoint reads
// from / writes to the SQLite database (tasks.db) instead of an
// in-memory array. URLs, request bodies, and response shapes are
// unchanged from Assignment 1.

const express = require("express");
const db = require("./db");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Helper: convert the SQLite `done` integer (0/1) into a real boolean
// before sending it back to the client.
function serializeTask(row) {
  return {
    id: row.id,
    title: row.title,
    done: !!row.done,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

// ---------------------------------------------------------------------
// GET /tasks
// Optional extras supported via query params:
//   ?search=milk   -> SQL LIKE match on title
//   ?done=true     -> filter by completion state
//   ?sort=title    -> alphabetical order
// ---------------------------------------------------------------------
app.get("/tasks", (req, res) => {
  const { search, done, sort } = req.query;

  let sql = "SELECT * FROM tasks WHERE 1=1";
  const params = [];

  if (search !== undefined) {
    sql += " AND title LIKE ?";
    params.push(`%${search}%`);
  }

  if (done !== undefined) {
    sql += " AND done = ?";
    params.push(done === "true" ? 1 : 0);
  }

  sql += sort === "title" ? " ORDER BY title ASC" : " ORDER BY id ASC";

  const rows = db.prepare(sql).all(...params);
  res.json(rows.map(serializeTask));
});

// Bonus: GET /stats -> counts using SQL's COUNT(), not JS
app.get("/stats", (req, res) => {
  const total = db.prepare("SELECT COUNT(*) AS c FROM tasks").get().c;
  const completed = db
    .prepare("SELECT COUNT(*) AS c FROM tasks WHERE done = 1")
    .get().c;
  res.json({ total, completed, pending: total - completed });
});

// GET /tasks/:id
app.get("/tasks/:id", (req, res) => {
  const row = db
    .prepare("SELECT * FROM tasks WHERE id = ?")
    .get(req.params.id);

  if (!row) {
    return res.status(404).json({ error: "Task not found" });
  }
  res.json(serializeTask(row));
});

// POST /tasks
app.post("/tasks", (req, res) => {
  const { title, done } = req.body || {};

  if (!title || typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ error: "Title is required" });
  }

  const result = db
    .prepare("INSERT INTO tasks (title, done) VALUES (?, ?)")
    .run(title.trim(), done ? 1 : 0);

  const row = db
    .prepare("SELECT * FROM tasks WHERE id = ?")
    .get(result.lastInsertRowid);

  res.status(201).json(serializeTask(row));
});

// PUT /tasks/:id
app.put("/tasks/:id", (req, res) => {
  const existing = db
    .prepare("SELECT * FROM tasks WHERE id = ?")
    .get(req.params.id);

  if (!existing) {
    return res.status(404).json({ error: "Task not found" });
  }

  const { title, done } = req.body || {};

  if (title !== undefined && (typeof title !== "string" || !title.trim())) {
    return res.status(400).json({ error: "Title must be a non-empty string" });
  }

  const newTitle = title !== undefined ? title.trim() : existing.title;
  const newDone = done !== undefined ? (done ? 1 : 0) : existing.done;

  db.prepare(
    "UPDATE tasks SET title = ?, done = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(newTitle, newDone, req.params.id);

  const updated = db
    .prepare("SELECT * FROM tasks WHERE id = ?")
    .get(req.params.id);

  res.json(serializeTask(updated));
});

// DELETE /tasks/:id
app.delete("/tasks/:id", (req, res) => {
  const existing = db
    .prepare("SELECT * FROM tasks WHERE id = ?")
    .get(req.params.id);

  if (!existing) {
    return res.status(404).json({ error: "Task not found" });
  }

  db.prepare("DELETE FROM tasks WHERE id = ?").run(req.params.id);
  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`Task API running on http://localhost:${PORT}`);
});
