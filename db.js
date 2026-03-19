const Database = require("better-sqlite3");

const path = require("path");

const db = new Database(path.join(__dirname, "database.db"));

db.prepare(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT,
  password TEXT,
  role TEXT
)
`).run();

db.prepare(`
CREATE TABLE IF NOT EXISTS todos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT,
  user_id INTEGER
)
`).run();

module.exports = db;