#!/bin/bash

# Update and upgrade the system
sudo apt-get update
sudo apt-get upgrade -y

# Install necessary packages
sudo apt-get install -y xserver-xorg x11-xserver-utils x11-xinit openbox chromium-browser

# Set up Openbox as the window manager
echo "exec openbox-session" > ~/.xinitrc

# Create a new autostart file for Openbox
mkdir -p ~/.config/openbox
cat <<EOL > ~/.config/openbox/autostart
# Start Chromium in kiosk mode
chromium-browser --noerrdialogs --kiosk http://localhost:3000 &
EOL

# Enable the kiosk mode service
sudo cp ../scripts/kiosk.service /etc/systemd/system/
sudo systemctl enable kiosk.service

# Reboot the Raspberry Pi
echo "Setup complete. Rebooting now..."
sudo reboot