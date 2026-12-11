# LastBite Partner (Merchant App)

React Native (Expo) merchant mobile app for **LastBite** — publish daily surplus food flash drops, manage live inventory, and verify customer pickup passes at the counter.

## Features

- **Publish Flash Drops**: Create new surplus boxes with original price, rescue price, quantity, pickup window, and food category (`POST /api/drops`).
- **Live Inventory Management**: Adjust remaining box quantities in real time (`PATCH /api/drops/:id`) and sync with customer orders every 4 seconds.
- **Counter Verification**: Validate customer `#LB-XXXX` pickup codes and complete handovers.

## Tech Stack

- **Framework**: Expo SDK 54 / React Native 0.81 / React 19
- **API Client**: [`src/services/api.js`](src/services/api.js) (auto-selects Fly.io production URL `https://lastbitebackend.fly.dev/api` with local fallbacks)

## Running Locally

```bash
npm install
npx expo run:android --port 8081
```

## Building Standalone Release APK

```bash
cd android
./gradlew assembleRelease
```
