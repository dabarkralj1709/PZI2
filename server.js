const http = require("http");
const fs = require("fs");
const handlers = require("./handlers");

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, "http://localhost:3000");
  const path = parsedUrl.pathname;

  const handler = handlers[req.method + " " + path];

  if (handler) {
    let body = "";

    req.on("data", chunk => {
      body += chunk.toString();
    });

    req.on("end", () => {
      req.body = body ? JSON.parse(body) : {};
      handler(req, res);
    });

    return;
  }

  if (path === "/" || path === "/index.html") {
    const html = fs.readFileSync("./client/index.html");
    res.writeHead(200, { "Content-Type": "text/html" });
    return res.end(html);
  }

  if (path === "/app.js") {
    const js = fs.readFileSync("./client/app.js");
    res.writeHead(200, { "Content-Type": "application/javascript" });
    return res.end(js);
  }

  res.writeHead(404);
  res.end("Not found");
});

server.listen(3000, () => {
  console.log("http://localhost:3000");
});