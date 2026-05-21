const express = require("express");
const cors = require("cors");
const createRoutes = require("./routes/routes");

function createApp(store) {
  const app = express();
  const allowedOrigin = process.env.CORS_ORIGIN || "*";

  app.disable("x-powered-by");
  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    next();
  });
  app.use(cors({ origin: allowedOrigin }));
  app.use(express.json({ limit: "16kb" }));
  app.use(createRoutes(store));
  app.use((req, res) => {
    res.status(404).json({ ok: false, message: "Route not found" });
  });
  app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && "body" in err) {
      return res.status(400).json({ ok: false, message: "Invalid JSON body" });
    }

    return res.status(500).json({ ok: false, message: "Unexpected server error" });
  });

  return app;
}

module.exports = createApp;
