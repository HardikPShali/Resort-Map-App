import { useEffect, useState } from "react";
import "./App.css";

const TILE_MAP = {
  "W": "cabana",
  "#": "arrowCrossing",
  "p": "pool",
  ".": "parchmentBasic",
  "c": "arrowSplit"
};

export default function App() {
  const [map, setMap] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ room: "", name: "" });

  const fetchMap = async () => {
    const res = await fetch("http://localhost:3001/map");
    const data = await res.json();
    setMap(data);
  };

  useEffect(() => {
    fetchMap();
  }, []);

  const book = async () => {
    const res = await fetch("http://localhost:3001/book", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cabanaId: selected.id,
        room: form.room,
        name: form.name
      })
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.message);
      return;
    }

    alert("Booking successful");
    setSelected(null);
    fetchMap();
  };

  if (!map) return <div>Loading map...</div>;

  return (
    <div className="app">
      <h1>🏝 Resort Map</h1>

      <div className="map">
        {map.grid.map((row, rIdx) => (
          <div key={rIdx} className="row">
            {row.map((cell, cIdx) => {
              const cabana = map.cabanas.find(
                c => c.row === rIdx && c.col === cIdx
              );

              const img = TILE_MAP[cell] || "parchmentBasic";

              return (
                <div
                  key={`${rIdx}-${cIdx}`}
                  className="tile"
                  onClick={() => {
                    if (cabana) {
                      setSelected(cabana);
                    }
                  }}
                >
                  <img
                    src={`/assets/${img}.png`}
                    alt={cell}
                  />

                  {cabana && (
                    <div
                      className={`overlay ${cabana.status === "booked" ? "booked" : "available"
                        }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {selected && (
        <div className="modal-backdrop">
          <div className="modal">
            <h2>🏝 Book Cabana</h2>

            <label>Room Number</label>
            <input
              value={form.room}
              onChange={(e) =>
                setForm({ ...form, room: e.target.value })
              }
              placeholder="e.g. 101"
            />

            <label>Guest Name</label>
            <input
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              placeholder="e.g. Alice Smith"
            />

            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setSelected(null)}>
                Cancel
              </button>

              <button className="btn-primary" onClick={book}>
                Book
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}