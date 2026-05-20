import { useState } from "react";

export default function BookingModal({ cabana, onClose, onSubmit }) {
  const [room, setRoom] = useState("");
  const [name, setName] = useState("");

  return (
    <div className="modal">
      <h2>Book Cabana</h2>

      <input
        placeholder="Room Number"
        value={room}
        onChange={e => setRoom(e.target.value)}
      />

      <input
        placeholder="Guest Name"
        value={name}
        onChange={e => setName(e.target.value)}
      />

      <button
        onClick={() =>
          onSubmit({ cabanaId: cabana.id, room, name })
        }
      >
        Book
      </button>

      <button onClick={onClose}>Cancel</button>
    </div>
  );
}