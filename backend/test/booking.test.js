const assert = require("node:assert/strict");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const createApp = require("../src/app");
const ResortStore = require("../src/db");

function createStore() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "resort-map-"));
  const mapPath = path.join(dir, "map.ascii");
  const bookingsPath = path.join(dir, "bookings.json");

  fs.writeFileSync(mapPath, "W.\n.W\n", "utf-8");
  fs.writeFileSync(
    bookingsPath,
    JSON.stringify([{ room: "101", guestName: "Alice Smith" }]),
    "utf-8"
  );

  const store = new ResortStore(mapPath, bookingsPath);
  store.init();
  return store;
}

async function withServer(store, run) {
  const server = http.createServer(createApp(store));
  await new Promise(resolve => server.listen(0, resolve));

  try {
    const { port } = server.address();
    await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

test("GET /map returns the parsed grid and available cabanas", async () => {
  await withServer(createStore(), async baseUrl => {
    const response = await fetch(`${baseUrl}/map`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(body.grid, [
      ["W", "."],
      [".", "W"]
    ]);
    assert.deepEqual(
      body.cabanas.map(cabana => cabana.status),
      ["available", "available"]
    );
  });
});

test("POST /cabanas/:id/bookings books a cabana for a registered guest", async () => {
  await withServer(createStore(), async baseUrl => {
    const response = await fetch(`${baseUrl}/cabanas/cabana-1/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        room: "101",
        name: "Alice Smith"
      })
    });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.ok, true);
    assert.equal(body.cabana.status, "booked");

    const map = await fetch(`${baseUrl}/map`).then(res => res.json());
    assert.equal(map.cabanas[0].status, "booked");
  });
});

test("POST /cabanas/:id/bookings rejects unknown guests and already booked cabanas", async () => {
  await withServer(createStore(), async baseUrl => {
    const invalidGuest = await fetch(`${baseUrl}/cabanas/cabana-1/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        room: "999",
        name: "Alice Smith"
      })
    });

    assert.equal(invalidGuest.status, 403);
    assert.equal((await invalidGuest.json()).message, "Invalid room or guest name");

    await fetch(`${baseUrl}/cabanas/cabana-1/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        room: "101",
        name: "Alice Smith"
      })
    });

    const duplicate = await fetch(`${baseUrl}/cabanas/cabana-1/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        room: "101",
        name: "Alice Smith"
      })
    });

    assert.equal(duplicate.status, 409);
    assert.equal((await duplicate.json()).message, "Cabana already booked");
  });
});

test("POST /cabanas/:id/bookings validates request shape before booking", async () => {
  await withServer(createStore(), async baseUrl => {
    const missingFields = await fetch(`${baseUrl}/cabanas/cabana-1/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({})
    });

    assert.equal(missingFields.status, 422);
    assert.equal((await missingFields.json()).message, "Cabana, room and guest name are required");

    const badCabana = await fetch(`${baseUrl}/cabanas/pool-1/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        room: "101",
        name: "Alice Smith"
      })
    });

    assert.equal(badCabana.status, 422);
    assert.equal((await badCabana.json()).message, "Cabana id is invalid");
  });
});

test("GET /health reports service readiness", async () => {
  await withServer(createStore(), async baseUrl => {
    const response = await fetch(`${baseUrl}/health`);

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
  });
});
