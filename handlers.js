const db = require("./db");

let handlers = {};

// REGISTER
handlers["POST /users"] = (req, res) => {
  console.log(req.body); 

  const { username, password } = req.body;

  if (!username || !password) {
    res.writeHead(400);
    return res.end("Missing data");
  }

  db.prepare(
    "INSERT INTO users (username, password, role) VALUES (?, ?, ?)"
  ).run(username, password, "user");

  res.writeHead(200);
  res.end("User created");
};

// LOGIN
handlers["POST /session"] = (req, res) => {
  const { username, password } = req.body;

  const user = db.prepare(
    "SELECT * FROM users WHERE username=? AND password=?"
  ).get(username, password);

  if (!user) {
    res.writeHead(403);
    return res.end("Wrong credentials");
  }

  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify(user));
};

// GET TODOS(READ)
handlers["GET /todos"] = (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const user_id = url.searchParams.get("user_id");
  const role = url.searchParams.get("role");

  let todos;

  if (role === "admin") {
    // admin vidi sve + username
    todos = db.prepare(`
      SELECT todos.*, users.username
      FROM todos
      JOIN users ON todos.user_id = users.id
    `).all();
  } else {
    // user vidi samo svoje
    todos = db.prepare(`
      SELECT todos.*, users.username
      FROM todos
      JOIN users ON todos.user_id = users.id
      WHERE user_id=?
    `).all(user_id);
  }

  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify(todos));
};

// CREATE TODO (svi mogu)
handlers["POST /todos"] = (req, res) => {
  const { text, user_id } = req.body;

  db.prepare("INSERT INTO todos (text, user_id) VALUES (?, ?)")
    .run(text, user_id);

  res.writeHead(200);
  res.end("Added");
};

// DELETE TODO (samo admin)
handlers["DELETE /todos"] = (req, res) => {
  const { id, role, user_id } = req.body;

  if (role === "admin") {
    db.prepare("DELETE FROM todos WHERE id=?").run(id);
  } else {
    db.prepare("DELETE FROM todos WHERE id=? AND user_id=?")
      .run(id, user_id);
  }

  res.writeHead(200);
  res.end("Deleted");
};

// UPDATE TODO (samo admin)
handlers["PUT /todos"] = (req, res) => {
  const { id, text, role, user_id } = req.body;

  if (role === "admin") {
    db.prepare("UPDATE todos SET text=? WHERE id=?")
      .run(text, id);
  } else {
    db.prepare("UPDATE todos SET text=? WHERE id=? AND user_id=?")
      .run(text, id, user_id);
  }

  res.writeHead(200);
  res.end("Updated");
};

module.exports = handlers;