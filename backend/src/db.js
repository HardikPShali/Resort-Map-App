const fs = require("fs");

class DB {
  constructor(mapPath, bookingsPath) {
    this.mapPath = mapPath;
    this.bookingsPath = bookingsPath;

    this.map = null;
    this.bookings = [];
    this.cabanas = new Map(); // id → status
  }

  loadMap() {
    const raw = fs.readFileSync(this.mapPath, "utf-8");
    const lines = raw.trim().split("\n");

    const grid = lines.map(line => line.split(""));

    let cabanaCounter = 1;

    const cabanas = [];

    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        if (grid[r][c] === "W") {
          const id = `cabana-${cabanaCounter++}`;

          cabanas.push({
            id,
            row: r,
            col: c,
            status: "available"
          });

          this.cabanas.set(id, {
            row: r,
            col: c,
            status: "available"
          });
        }
      }
    }

    this.map = { grid, cabanas };
  }

  loadBookings() {
    const raw = fs.readFileSync(this.bookingsPath, "utf-8");
    this.bookings = JSON.parse(raw);
  }

  init() {
    this.loadMap();
    this.loadBookings();
  }

  validateGuest(room, name) {
    return this.bookings.some(
      b => b.room === room && b.guestName === name
    );
  }

  bookCabana(cabanaId, room, name) {
    const cabana = this.cabanas.get(cabanaId);

    if (!cabana) return { ok: false, message: "Cabana not found" };
    if (cabana.status === "booked") return { ok: false, message: "Already booked" };

    const valid = this.validateGuest(room, name);
    if (!valid) return { ok: false, message: "Invalid room or guest name" };

    cabana.status = "booked";

    this.cabanas.set(cabanaId, cabana);

    return { ok: true, cabana };
  }

  getMap() {
    const cabanaArray = [];

    for (const [id, data] of this.cabanas.entries()) {
      cabanaArray.push({
        id,
        ...data
      });
    }

    return {
      grid: this.map.grid,
      cabanas: cabanaArray
    };
  }
}

module.exports = DB;