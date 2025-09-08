#!/bin/bash

# Navigate to the client directory
cd packages/client

# Build the client application
npm run build

# Start the application in kiosk mode using a web browser
# Replace 'your-browser' with the actual browser you want to use (e.g., chromium-browser)
your-browser --kiosk --app=http://localhost:3000 &

# Optional: Add a command to restart the application if it crashes
while true; do
    sleep 5
    if ! pgrep -x "your-browser" > /dev/null; then
        your-browser --kiosk --app=http://localhost:3000 &
    fi
done