#!/bin/bash

# Ensure next-i18next.config.js is available during build
echo "Checking for next-i18next.config.js..."

if [ ! -f "next-i18next.config.js" ]; then
  echo "ERROR: next-i18next.config.js not found!"
  exit 1
fi

echo "next-i18next.config.js found, proceeding with build..."

# Run the normal build
npm run build
