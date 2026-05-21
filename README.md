# Resort Map App

Small full-stack exercise for booking resort cabanas from an ASCII map.

## What it does

- Parses `backend/map.ascii` into a grid and available cabanas.
- Loads valid hotel guests from `backend/bookings.json`.
- Shows the resort map in React with available and booked cabanas.
- Allows a cabana booking only when the room number and guest name match a booking.
- Keeps booking state in memory for the running backend process.

## Run Locally

From the project root, run both apps with one command:

```bash
npm start
```

The same command accepts alternate input files:

```bash
npm start -- --map backend/map.ascii --bookings backend/bookings.json
```

The command installs dependencies for both apps if needed, starts the backend on `http://localhost:3001`, and starts the Vite frontend on the URL shown in the terminal. `./run.sh` provides the same flow for Unix-like shells.

You can also run each app manually.

Backend:

```bash
cd backend
npm install
npm start
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

## Configuration

Backend:

- `PORT` sets the API port. Defaults to `3001`.
- `CORS_ORIGIN` controls which frontend origin can call the API. Defaults to `*` for local exercise use.

Frontend:

- `VITE_API_URL` sets the API base URL. Defaults to `http://localhost:3001`.

Example files are included in `backend/.env.example` and `frontend/.env.example`.

## API

- `GET /map` returns the tile grid and cabana statuses.
- `GET /health` returns a simple readiness response.
- `POST /cabanas/:cabanaId/bookings` books one cabana when the request body contains a valid `room` and `name`.

## Tests

Run all test and verification commands:

```bash
cd backend
npm test

cd ../frontend
npm test
npm run build
npm run lint
```

The backend tests cover the main API behavior: map loading, health checks, successful booking, invalid input, invalid guests, and duplicate booking rejection. The frontend tests cover the booking form validation used by the modal.

## Design Decisions

The backend owns all resort state and exposes a small REST API so the frontend relies entirely on API data for the map and booking flow. Cabana bookings are kept in memory because the task explicitly does not require persistence. The frontend is intentionally simple: React components render the API-provided grid and cabana statuses, then use a one-step modal for booking. Validation exists on both sides; the client gives fast feedback, while the backend remains the source of truth.

## Screenshot

![Running resort map](screenshot.png)

## Assumptions

- A cabana is represented by `W` in the ASCII map.
- A booking is valid only when both room number and guest name match `bookings.json`.
- Bookings are not persisted to disk because the task data is file-based and this keeps the exercise simple.
