const express = require("express");
const cors = require("cors");
const DB = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

const db = new DB(
  process.argv.includes("--map")
    ? process.argv[process.argv.indexOf("--map") + 1]
    : "./map.ascii",
  process.argv.includes("--bookings")
    ? process.argv[process.argv.indexOf("--bookings") + 1]
    : "./bookings.json"
);

db.init();

app.get("/map", (req, res) => {
  res.json(db.getMap());
});

app.post("/book", (req, res) => {
  const { cabanaId, room, name } = req.body;

  const result = db.bookCabana(cabanaId, room, name);

  if (!result.ok) {
    return res.status(400).json(result);
  }

  res.json(result);
});

app.listen(3001, () => {
  console.log("Backend running on http://localhost:3001");
});