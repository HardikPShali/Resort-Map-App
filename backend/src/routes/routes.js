const express = require("express");

function createRoutes(store) {
  const router = express.Router();

  router.get("/map", (req, res) => {
    res.json(store.getMap());
  });

  router.get("/health", (req, res) => {
    res.json({ ok: true });
  });

  router.post("/cabanas/:cabanaId/bookings", (req, res) => {
    const result = store.bookCabana({
      cabanaId: req.params.cabanaId,
      ...req.body
    });
    res.status(result.ok ? 200 : result.status).json(result);
  });

  router.post("/book", (req, res) => {
    const result = store.bookCabana(req.body);
    res.status(result.ok ? 200 : result.status).json(result);
  });

  return router;
}

module.exports = createRoutes;
