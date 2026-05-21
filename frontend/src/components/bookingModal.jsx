import { useState } from "react";
import { validateBookingForm } from "../bookingFormValidation";

export default function BookingModal({ cabana, isSubmitting, onClose, onSubmit }) {
  const [form, setForm] = useState({ room: "", name: "" });
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [touched, setTouched] = useState({});
  const errors = validateBookingForm(form);
  const visibleErrors = Object.fromEntries(
    Object.entries(errors).filter(([field]) => touched[field] || isSubmitted)
  );
  const isValid = Object.keys(errors).length === 0;

  function updateField(event) {
    setForm(current => ({
      ...current,
      [event.target.name]: event.target.value
    }));
  }

  function markTouched(event) {
    setTouched(current => ({
      ...current,
      [event.target.name]: true
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitted(true);
    if (!isValid || isSubmitting) return;

    onSubmit(form);
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <form
        aria-label={`Book ${cabana.id}`}
        className="modal"
        onMouseDown={event => event.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <h2>Book {cabana.id.replace("cabana-", "Cabana ")}</h2>

        <label htmlFor="room">Room number</label>
        <input
          aria-describedby={visibleErrors.room ? "room-error" : undefined}
          aria-invalid={Boolean(visibleErrors.room)}
          autoFocus
          id="room"
          name="room"
          onBlur={markTouched}
          onChange={updateField}
          placeholder="101"
          value={form.room}
        />
        {visibleErrors.room && (
          <p className="field-error" id="room-error">
            {visibleErrors.room}
          </p>
        )}

        <label htmlFor="name">Guest name</label>
        <input
          aria-describedby={visibleErrors.name ? "name-error" : undefined}
          aria-invalid={Boolean(visibleErrors.name)}
          id="name"
          name="name"
          onBlur={markTouched}
          onChange={updateField}
          placeholder="Alice Smith"
          value={form.name}
        />
        {visibleErrors.name && (
          <p className="field-error" id="name-error">
            {visibleErrors.name}
          </p>
        )}

        <div className="modal-actions">
          <button className="btn-secondary" disabled={isSubmitting} onClick={onClose} type="button">
            Cancel
          </button>
          <button className="btn-primary" disabled={!isValid || isSubmitting} type="submit">
            {isSubmitting ? "Booking..." : "Book"}
          </button>
        </div>
      </form>
    </div>
  );
}
