const ROOM_PATTERN = /^\d{3,5}$/;
const NAME_PATTERN = /^[A-Za-z][A-Za-z\s'.-]{1,79}$/;

export function validateBookingForm({ room, name }) {
  const errors = {};
  const trimmedRoom = room.trim();
  const trimmedName = name.trim();

  if (trimmedRoom && !ROOM_PATTERN.test(trimmedRoom)) {
    errors.room = "Use a 3 to 5 digit room number.";
  }

  if (trimmedName && !NAME_PATTERN.test(trimmedName)) {
    errors.name = "Use the guest name from the hotel booking.";
  }

  if (!trimmedRoom) errors.room = "Room number is required.";
  if (!trimmedName) errors.name = "Guest name is required.";

  return errors;
}
