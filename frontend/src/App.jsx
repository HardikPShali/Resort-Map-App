import { useEffect, useState } from "react";
import { bookCabana, getMap } from "./api";
import BookingModal from "./components/BookingModal";
import MapGrid from "./components/MapGrid";
import "./App.css";

export default function App() {
  const [map, setMap] = useState(null);
  const [selectedCabana, setSelectedCabana] = useState(null);
  const [message, setMessage] = useState(null);
  const [isBooking, setIsBooking] = useState(false);

  async function loadMap() {
    try {
      setMap(await getMap());
    } catch {
      setMessage({ type: "error", text: "Could not load the resort map. Is the backend running?" });
    }
  }

  useEffect(() => {
    loadMap();
  }, []);

  async function handleBooking(form) {
    setIsBooking(true);
    setMessage(null);

    try {
      await bookCabana({ cabanaId: selectedCabana.id, ...form });
      setSelectedCabana(null);
      setMessage({
        type: "success",
        text: `Cabana ${selectedCabana.id.replace("cabana-", "")} booked successfully.`
      });
      await loadMap();
    } catch (error) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setIsBooking(false);
    }
  }

  function handleCabanaSelect(cabana) {
    if (cabana.status === "booked") {
      setMessage({
        type: "info",
        text: `Cabana ${cabana.id.replace("cabana-", "")} is not available.`
      });
      return;
    }

    setMessage(null);
    setSelectedCabana(cabana);
  }

  return (
    <main className="app">
      <header className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Hotel cabana booking</p>
          <h1>Resort Map</h1>
          <p className="subhead">Live cabana availability for registered resort guests.</p>
        </div>
        {map && (
          <div className="stats" aria-label="Cabana availability">
            <span>
              <strong>{availableCount(map.cabanas)}</strong>
              Available
            </span>
            <span>
              <strong>{bookedCount(map.cabanas)}</strong>
              Booked
            </span>
            <span>
              <strong>{map.cabanas.length}</strong>
              Total
            </span>
          </div>
        )}
      </header>

      {message && (
        <p className={`message is-${message.type}`} role={message.type === "error" ? "alert" : "status"}>
          {message.text}
        </p>
      )}

      <section className="map-shell">
        <div className="map-toolbar">
          <div>
            <p className="toolbar-label">Poolside zone</p>
            <h2>Cabana board</h2>
          </div>
          {map && <span className="counter">{availableCount(map.cabanas)} open now</span>}
        </div>

        {map ? (
          <MapGrid grid={map.grid} cabanas={map.cabanas} onSelect={handleCabanaSelect} />
        ) : (
          <p className="loading">Loading map...</p>
        )}
      </section>

      <section className="legend" aria-label="Map legend">
        <span><i className="swatch cabana" />Available cabana</span>
        <span><i className="swatch booked" />Booked cabana</span>
        <span><i className="swatch pool" />Pool</span>
        <span><i className="swatch path" />Path</span>
        <span><i className="swatch chalet" />Chalet</span>
        <span><i className="swatch empty" />Empty space</span>
      </section>

      {selectedCabana && (
        <BookingModal
          cabana={selectedCabana}
          isSubmitting={isBooking}
          onClose={() => setSelectedCabana(null)}
          onSubmit={handleBooking}
        />
      )}
    </main>
  );
}

function availableCount(cabanas) {
  return cabanas.filter(cabana => cabana.status === "available").length;
}

function bookedCount(cabanas) {
  return cabanas.filter(cabana => cabana.status === "booked").length;
}
