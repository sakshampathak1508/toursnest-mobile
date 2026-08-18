# Tours Nest Mobile

Expo (React Native) client for **Tours Nest**.

## Status

Live against the API: auth, My Trips, Explore + join, trip overview, itinerary,
expenses/settle-up, stays, documents (view/open), profile, in-app notifications.

Document *upload* is easiest on web for now. Push notifications / offline cache
need Expo push credentials (see final notes).

## Quick start

```bash
cp .env.example .env
npm install
npx expo start
```

Use Expo Go on a device/simulator. Point `EXPO_PUBLIC_API_URL` at your machine (use your LAN IP for a physical phone, e.g. `http://192.168.1.10:8000/api/v1`).

Demo login: `admin@toursnest.test` / `AdminPass123!`
