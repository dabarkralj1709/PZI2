// GLOBAL USER
window.currentUser = null;


// =======================
// LOGIN / REGISTER / LOGOUT
// =======================
class LoginForm extends HTMLElement {
  connectedCallback() {
    this.render();
  }

  render() {
    // LOGIRAN
    if (window.currentUser) {
      this.innerHTML = `
        <p>Logged in as <b>${window.currentUser.username}</b> (${window.currentUser.role})</p>
        <button id="logout">Logout</button>
        <hr>
      `;

      this.querySelector("#logout").onclick = () => {
        window.currentUser = null;
        this.render();
        document.querySelector("todo-list").load();
      };

      return;
    }

    // NIJE LOGIRAN
    this.innerHTML = `
      <h3>Login / Register</h3>
      <input id="user" placeholder="username">
      <input id="pass" type="password" placeholder="password">

      <br>
      <button id="login">Login</button>
      <button id="register">Register</button>
      <hr>
    `;

    // LOGIN
    this.querySelector("#login").onclick = async () => {
      const username = this.querySelector("#user").value;
      const password = this.querySelector("#pass").value;

      const res = await fetch("/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });

      if (res.status === 200) {
        const user = await res.json();
        console.log(user);

        window.currentUser = user;

        alert("Login OK");

        this.render();
        document.querySelector("todo-list").load();
      } else {
        alert("Login failed");
      }
    };

    // REGISTER
    this.querySelector("#register").onclick = async () => {
      const username = this.querySelector("#user").value;
      const password = this.querySelector("#pass").value;

      await fetch("/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }) // ✅ bez role
      });
 
      alert("User registered!");
    };
  }
}

customElements.define("login-form", LoginForm);


// =======================
// TODO LIST
// =======================
class TodoList extends HTMLElement {
  connectedCallback() {
    this.render();
  }

  render() {
    this.innerHTML = `
      <h3>Todos</h3>
      <input id="text" placeholder="new todo">
      <button id="add">Add</button>
      <div id="list"></div>
    `;

    this.querySelector("#add").onclick = () => this.addTodo();
  }

  async load() {
    this.render();

    if (!window.currentUser) {
      this.querySelector("#list").innerHTML = "<p>Login first!</p>";
      return;
    }

    // fetch ovisno o useru
    const res = await fetch(
      `/todos?user_id=${window.currentUser.id}&role=${window.currentUser.role}`
    );

    const data = await res.json();

    const list = this.querySelector("#list");
    list.innerHTML = "";

    data.forEach(todo => {
      const div = document.createElement("div");

      div.innerHTML = `
        <span>
          ${todo.text}
          ${window.currentUser.role === "admin" ? 
            `<small>(${todo.username})</small>` : ""}
        </span>
        ${
          window.currentUser.role === "admin" ||
          todo.user_id == window.currentUser.id
            ? `
          <button class="edit">Edit</button>
          <button class="delete">X</button>
        `
            : ""
        }
      `;

      // DELETE
      if (
        window.currentUser.role === "admin" ||
        todo.user_id == window.currentUser.id
      ) {
        div.querySelector(".delete").onclick = () => {
          this.deleteTodo(todo.id);
        };

        div.querySelector(".edit").onclick = () => {
          const newText = prompt("Novi tekst:", todo.text);
          if (newText) {
            this.updateTodo(todo.id, newText);
          }
        };
      }

      list.appendChild(div);
    });
  }

  async addTodo() {
    if (!window.currentUser) {
      alert("Login first!");
      return;
    }

    const text = this.querySelector("#text").value;
    if (!text) return;

    await fetch("/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        user_id: window.currentUser.id
      })
    });

    this.querySelector("#text").value = "";
    this.load();
  }

  async deleteTodo(id) {
    await fetch("/todos", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        role: window.currentUser.role,
        user_id: window.currentUser.id
      })
    });

    this.load();
  }

  async updateTodo(id, text) {
    await fetch("/todos", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        text,
        role: window.currentUser.role,
        user_id: window.currentUser.id
      })
    });

    this.load();
  }
}

customElements.define("todo-list", TodoList);