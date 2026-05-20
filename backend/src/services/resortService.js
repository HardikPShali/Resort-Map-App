let state = {
  grid: [],
  cabanas: [],
  guests: []
};

function init(mapData, guests) {
  state.grid = mapData.grid;
  state.cabanas = mapData.cabanas;
  state.guests = guests;
}

function getMap() {
  return {
    grid: state.grid,
    cabanas: state.cabanas
  };
}

function bookCabana({ cabanaId, room, name }) {
  const guest = state.guests.find(
    g => g.room === room && g.name === guestName
  );

  if (!guest) {
    throw new Error("Invalid guest credentials");
  }

  const cabana = state.cabanas.find(c => c.id === cabanaId);

  if (!cabana) throw new Error("Cabana not found");

  if (cabana.status === "booked") {
    throw new Error("Cabana already booked");
  }

  cabana.status = "booked";

  return cabana;
}

module.exports = { init, getMap, bookCabana };