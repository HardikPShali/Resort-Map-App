import assert from "node:assert/strict";
import test from "node:test";
import { validateBookingForm } from "../src/bookingFormValidation.js";

test("booking form accepts valid guest details", () => {
  assert.deepEqual(validateBookingForm({ room: "101", name: "Alice Smith" }), {});
});

test("booking form requires room and guest name", () => {
  assert.deepEqual(validateBookingForm({ room: "", name: "" }), {
    room: "Room number is required.",
    name: "Guest name is required."
  });
});

test("booking form validates room number and guest name format", () => {
  assert.deepEqual(validateBookingForm({ room: "10A", name: "A" }), {
    room: "Use a 3 to 5 digit room number.",
    name: "Use the guest name from the hotel booking."
  });
});
