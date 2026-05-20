#!/bin/bash

cd backend
npm install
node src/server.js --map map.ascii --bookings bookings.json &

cd ../frontend
npm install
npm run dev