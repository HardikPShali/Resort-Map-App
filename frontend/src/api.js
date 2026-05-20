const BASE = "http://localhost:3001";

export const getMap = () =>
  fetch(`${BASE}/map`).then(r => r.json());

export const bookCabana = (data) =>
  fetch(`${BASE}/book`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  }).then(async r => {
    const res = await r.json();
    if (!r.ok) throw new Error(res.error);
    return res;
  });