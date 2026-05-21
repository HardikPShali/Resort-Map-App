const path = require("path");
const createApp = require("./app");
const ResortStore = require("./db");

const PORT = process.env.PORT || 3001;

function readOption(name, fallback) {
  const index = process.argv.indexOf(`--${name}`);
  return index === -1 ? fallback : process.argv[index + 1];
}

const store = new ResortStore(
  readOption("map", "map.ascii"),
  readOption("bookings", "bookings.json")
);

store.init();

createApp(store).listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
