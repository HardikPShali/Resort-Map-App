const fs = require("fs");

function parseMap(filePath) {
  const content = fs.readFileSync(filePath, "utf-8");

  const grid = content
    .trim()
    .split("\n")
    .map(line => line.split(""));

  const cabanas = [];

  grid.forEach((row, r) => {
    row.forEach((cell, c) => {
      if (cell === "W") {
        cabanas.push({
          id: `cabana-${r}-${c}`,
          row: r,
          col: c,
          status: "available"
        });
      }
    });
  });

  return { grid, cabanas };
}

module.exports = parseMap;