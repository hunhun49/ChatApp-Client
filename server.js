const path = require("path");
const express = require("express");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
const port = Number(process.env.CLIENT_PORT || 3000);

const appConfig = {
  apiBaseUrl: process.env.API_BASE_URL || "http://127.0.0.1:3001",
  socketUrl: process.env.SOCKET_URL || "http://127.0.0.1:3002",
};

app.use("/src", express.static(path.join(__dirname, "src")));
app.use("/styles", express.static(path.join(__dirname, "public", "styles")));
app.use(
  "/vendor/socket.io-client",
  express.static(path.join(__dirname, "node_modules", "socket.io-client", "dist"))
);
app.use(express.static(path.join(__dirname, "public")));

app.get("/config.js", (req, res) => {
  const safeConfig = JSON.stringify(appConfig);
  res.type("application/javascript");
  res.send(`window.__APP_CONFIG__ = ${safeConfig};`);
});

app.get("/health", (req, res) => {
  res.status(200).json({ ok: true });
});

app.listen(port, () => {
  console.log(`Client server listening on port ${port}`);
});
