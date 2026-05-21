#!/bin/bash
set -e

MAP_PATH="backend/map.ascii"
BOOKINGS_PATH="backend/bookings.json"

while [ "$#" -gt 0 ]; do
  case "$1" in
    --map)
      MAP_PATH="$2"
      shift 2
      ;;
    --bookings)
      BOOKINGS_PATH="$2"
      shift 2
      ;;
    *)
      echo "Unknown argument: $1"
      echo "Usage: ./run.sh [--map path-to-map] [--bookings path-to-bookings]"
      exit 1
      ;;
  esac
done

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

case "$MAP_PATH" in
  /*) ;;
  *) MAP_PATH="$ROOT_DIR/$MAP_PATH" ;;
esac

case "$BOOKINGS_PATH" in
  /*) ;;
  *) BOOKINGS_PATH="$ROOT_DIR/$BOOKINGS_PATH" ;;
esac

cleanup() {
  if [ -n "$BACKEND_PID" ]; then
    kill "$BACKEND_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT

cd "$ROOT_DIR/backend"
npm install
npm start -- --map "$MAP_PATH" --bookings "$BOOKINGS_PATH" &
BACKEND_PID=$!

cd "$ROOT_DIR/frontend"
npm install
npm run dev
