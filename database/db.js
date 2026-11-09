
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'helpdesk.db');

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Błąd połączenia z bazą:', err.message);
  } else {
    console.log('Połączono z bazą:', DB_PATH);
  }
});

db.run(`PRAGMA foreign_keys = ON`);

// Tabela użytkowników
db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    email      TEXT    NOT NULL UNIQUE,
    password   TEXT    NOT NULL,
    role       TEXT    NOT NULL DEFAULT 'user',
    created_at TEXT    NOT NULL DEFAULT (datetime('now'))
  )
`);

// Tabela zgłoszeń
db.run(`
  CREATE TABLE IF NOT EXISTS tickets (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT    NOT NULL,
    description TEXT    NOT NULL,
    category    TEXT    NOT NULL,
    type        TEXT    NOT NULL DEFAULT 'Incident',
    priority    TEXT    NOT NULL DEFAULT 'Średni',
    status      TEXT    NOT NULL DEFAULT 'Nowe',
    created_by  INTEGER NOT NULL,
    assigned_to INTEGER,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT    NOT NULL DEFAULT (datetime('now')),

    FOREIGN KEY (created_by) REFERENCES users(id),
    FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
  )
`);

// Migracja – dodanie kolumny type do istniejącej tabeli
db.all(`PRAGMA table_info(tickets)`, (err, columns) => {
  if (err) {
    console.error('Błąd sprawdzania struktury tabeli tickets:', err.message);
    return;
  }

  const hasTypeColumn = columns.some(column => column.name === 'type');

  if (!hasTypeColumn) {
    db.run(
      `ALTER TABLE tickets ADD COLUMN type TEXT NOT NULL DEFAULT 'Incident'`,
      (err) => {
        if (err) {
          console.error('Błąd dodawania kolumny type:', err.message);
        } else {
          console.log('Dodano kolumnę type do tabeli tickets.');
        }
      }
    );
  } else {
    console.log('Kolumna type już istnieje.');
  }
});

// Tabela komentarzy
db.run(`
  CREATE TABLE IF NOT EXISTS comments (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_id  INTEGER NOT NULL,
    user_id    INTEGER NOT NULL,
    content    TEXT    NOT NULL,
    created_at TEXT    NOT NULL DEFAULT (datetime('now')),

    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id)
  )
`);

module.exports = db;
