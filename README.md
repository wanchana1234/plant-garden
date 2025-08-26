# PlantGarden

Node.js/Express app for soil moisture monitoring + email alerts + optional Google Login.

## Quick Start
```bash
cp .env.example .env
npm install
node server.js
# open http://localhost:3006
```

## Deploy (Render/ Railway/ VPS)
- Build: `npm install`
- Start: `node server.js`
- Set env vars from `.env.example`
- Update Google OAuth redirect to your domain: `https://<your-app>/auth/google/callback`