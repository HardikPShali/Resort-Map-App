const express = require("express");
const router = express.Router();
const service = require("../services/resortService");

router.get("/map", (req, res) => {
  res.json(service.getMap());
});

router.post("/book", (req, res) => {
  try {
    const result = service.bookCabana(req.body);
    res.json({ success: true, data: result });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
});

module.exports = router;