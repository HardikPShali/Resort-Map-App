const fs = require("fs");

function loadBookings(path) {
  return JSON.parse(fs.readFileSync(path, "utf-8"));
}

module.exports = loadBookings;