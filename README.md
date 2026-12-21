# AgroSpend

An npm workspaces project with a `server` (Fastify) and a `web` (React + Vite) package.

## Getting started

Requires Node.js 24 or newer.

```sh
npm install
npm run dev
```

- web: http://localhost:5173
- server: http://127.0.0.1:3000/api/health

In development Vite proxies `/api` requests to the server, so CORS is not needed.

Server settings are optional: copy `server/.env.example` to `server/.env`.

## Scripts

| Script          | Description                        |
| --------------- | ---------------------------------- |
| `npm run dev`   | server and web in watch mode       |
| `npm run build` | production build of both packages  |
| `npm start`     | run the built server               |
| `npm test`      | tests                              |
| `npm run check` | format, lint, type check and tests |
