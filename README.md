# Task API (W3 · A1 — Connecting CRUD to a Database)

A CRUD Task API that started as an in-memory array (Assignment 1) and now
persists data in a real **SQLite** database. The API surface is
unchanged — only the storage layer is different.

## Why SQLite?

SQLite needs no separate database server, no installation, and no
configuration. The entire database lives in a single file (`tasks.db`)
right next to the code, which makes it perfect for learning how an API
talks to SQL before moving on to something like PostgreSQL.

## Where the database file is stored

`tasks.db` is created automatically in the project root, next to
`server.js`, the first time the app runs. It is git-ignored so every
clone starts fresh.

## How to start the project

```bash
npm install
node server.js
```

The server starts on `http://localhost:3000`. On first run it will:

1. Create `tasks.db` if it doesn't exist.
2. Create the `tasks` table if it doesn't exist.
3. Insert 3 example tasks **only if the table is empty**.

Restarting the server afterwards will **not** wipe or re-seed your data.

## Endpoints

| Method | Path              | Description                          |
|--------|-------------------|---------------------------------------|
| GET    | `/tasks`          | List all tasks (supports `?search=`, `?done=true`, `?sort=title`) |
| GET    | `/tasks/:id`      | Get one task (404 if not found)       |
| POST   | `/tasks`          | Create a task (400 if `title` missing)|
| PUT    | `/tasks/:id`      | Update a task (404 if not found)      |
| DELETE | `/tasks/:id`      | Delete a task (404 if not found)      |
| GET    | `/stats`          | Task counts via SQL `COUNT()`         |

## Example SQL query I ran

Opened `tasks.db` in DB Browser for SQLite and ran:

```sql
SELECT * FROM tasks WHERE done = 1;
```

This returned only the completed tasks, and the API's `?done=true`
filter reflects exactly the same result.

## Screenshot of database viewer
![alt text](<WhatsApp Image 2026-08-14 at 00.15.45.jpeg>)
_Add your own screenshot here after opening `tasks.db` in DB Browser
for SQLite, e.g. `![tasks table](./screenshot.png)`._

## Schema

```sql
CREATE TABLE tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
```
