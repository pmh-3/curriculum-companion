#!/bin/bash

# Check if .env exists
if [ ! -f .env ]; then
  echo "Error: .env file not found. Please copy env.example to .env and set your GOOGLE_API_KEY."
  exit 1
fi

echo "Starting Backend..."
cd backend
if [ ! -d "node_modules" ]; then
    echo "Installing backend dependencies..."
    npm install
fi
# Wait a bit for backend to initialize
npm run dev &
BACKEND_PID=$!
echo "Backend running on PID $BACKEND_PID"

# Wait for backend to be ready (optional, but good)
sleep 5

echo "Starting Frontend..."
cd ../frontend
if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
fi
npm start &
FRONTEND_PID=$!
echo "Frontend running on PID $FRONTEND_PID"

# Trap SIGINT to kill both processes
trap "kill $BACKEND_PID $FRONTEND_PID; exit" SIGINT

wait

