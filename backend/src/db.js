const fs = require("fs");
const path = require("path");

const ALLOWED_MAP_TILES = new Set([".", "#", "c", "p", "W"]);
const ROOM_PATTERN = /^\d{3,5}$/;
const NAME_PATTERN = /^[A-Za-z][A-Za-z\s'.-]{1,79}$/;

class ResortStore {
  constructor(mapPath, bookingsPath) {
    this.mapPath = mapPath;
    this.bookingsPath = bookingsPath;
    this.grid = [];
    this.bookings = [];
    this.cabanas = new Map();
  }

  init() {
    this.grid = this.readMap();
    this.bookings = this.readBookings();
    this.cabanas = this.findCabanas(this.grid);
    if (this.cabanas.size === 0) throw new Error("Map must contain at least one cabana");
  }

  readMap() {
    const raw = fs.readFileSync(path.resolve(this.mapPath), "utf-8").trimEnd();
    if (!raw) throw new Error("Map file is empty");

    const grid = raw
      .split(/\r?\n/)
      .filter(Boolean)
      .map(line => [...line]);

    const width = grid[0].length;
    const hasInvalidShape = grid.some(row => row.length !== width);
    if (hasInvalidShape) throw new Error("Map rows must all have the same width");

    const invalidTile = grid.flat().find(tile => !ALLOWED_MAP_TILES.has(tile));
    if (invalidTile) throw new Error(`Unsupported map tile: ${invalidTile}`);

    return grid;
  }

  readBookings() {
    const raw = fs.readFileSync(path.resolve(this.bookingsPath), "utf-8");
    const bookings = JSON.parse(raw);

    if (!Array.isArray(bookings)) {
      throw new Error("Bookings file must contain an array");
    }

    bookings.forEach((booking, index) => {
      if (!isValidRoom(booking.room) || !isValidGuestName(booking.guestName)) {
        throw new Error(`Invalid booking at index ${index}`);
      }
    });

    return bookings;
  }

  findCabanas(grid) {
    let nextId = 1;
    const cabanas = new Map();

    grid.forEach((row, rowIndex) => {
      row.forEach((tile, colIndex) => {
        if (tile !== "W") return;

        cabanas.set(`cabana-${nextId++}`, {
          row: rowIndex,
          col: colIndex,
          status: "available"
        });
      });
    });

    return cabanas;
  }

  getMap() {
    return {
      grid: this.grid,
      cabanas: [...this.cabanas.entries()].map(([id, cabana]) => ({
        id,
        ...cabana
      }))
    };
  }

  bookCabana({ cabanaId, room, name } = {}) {
    const validationError = validateBookingRequest({ cabanaId, room, name });
    if (validationError) return validationError;

    const cabana = this.cabanas.get(cabanaId);
    if (!cabana) return failure("Cabana not found", 404);
    if (cabana.status === "booked") return failure("Cabana already booked", 409);
    if (!this.isRegisteredGuest(room, name)) {
      return failure("Invalid room or guest name", 403);
    }

    cabana.status = "booked";
    return { ok: true, cabana: { id: cabanaId, ...cabana } };
  }

  isRegisteredGuest(room, name) {
    const normalizedRoom = String(room).trim();
    const normalizedName = String(name).trim().toLowerCase();

    return this.bookings.some(
      booking =>
        booking.room === normalizedRoom &&
        booking.guestName.toLowerCase() === normalizedName
    );
  }
}

function validateBookingRequest({ cabanaId, room, name }) {
  if (!cabanaId || !room || !name) {
    return failure("Cabana, room and guest name are required", 422);
  }

  if (!/^cabana-\d+$/.test(String(cabanaId))) {
    return failure("Cabana id is invalid", 422);
  }

  if (!isValidRoom(room)) {
    return failure("Room number must be 3 to 5 digits", 422);
  }

  if (!isValidGuestName(name)) {
    return failure("Guest name must be 2 to 80 letters", 422);
  }

  return null;
}

function isValidRoom(room) {
  return ROOM_PATTERN.test(String(room).trim());
}

function isValidGuestName(name) {
  return NAME_PATTERN.test(String(name).trim());
}

function failure(message, status = 400) {
  return { ok: false, message, status };
}

module.exports = ResortStore;
