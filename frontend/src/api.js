const BASE = import.meta.env.VITE_API_URL || "http://localhost:3001";

export const getMap = () =>
  fetchJson("/map");

export const bookCabana = ({ cabanaId, room, name }) =>
  fetchJson(`/cabanas/${cabanaId}/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ room, name })
  });

async function fetchJson(path, options) {
  const response = await fetch(`${BASE}${path}`, options);
  const contentType = response.headers.get("content-type") || "";
  const body = contentType.includes("application/json")
    ? await response.json()
    : { message: "Unexpected response from server" };

  if (!response.ok) {
    throw new Error(body.message || "Request failed");
  }

  return body;
}
