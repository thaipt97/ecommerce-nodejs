# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```
npm install
npm run dev          # NODE_ENV=dev, loads .env.dev
npm run uat          # NODE_ENV=uat, loads .env.uat
npm run start:prod   # NODE_ENV=prod, loads .env.prod
npm start            # NODE_ENV as set in the shell, falling back to dev
```

There is no build step, linter, test suite (`npm test` is a stub that exits 1) or file watcher; restart the server after changes. Endpoints are exercised by hand with the request files in `src/postman/*.http`; their hardcoded port (3052) must match `PORT` in the active env file.

Each environment needs its own `.env.<NODE_ENV>` file, copied from `.env.example`. The process throws at startup if `MONGODB_URI` is missing.

## Architecture

Express 5 + Mongoose, CommonJS. Requests flow `src/routes` → `src/controllers` → `src/services` → `src/models`. Controllers and services are classes with arrow-function members: controllers export an instance, services export the class and use static methods.

- **Startup order matters.** `server.js` must load dotenv before requiring `src/app.js`, because requiring the app pulls in `src/dbs/init.mongodb.js`, which reads the config and connects as an import side effect (singleton). The server starts listening without waiting for the connection.
- **Routing.** `src/routes/index.js` mounts feature routers under `/v1/api`. Shop signup (`POST /v1/api/shop/signup`) is in `src/routes/access`; `src/routes/shop/index.js` is an empty placeholder.
- **Auth model.** A "user" is a `Shop`. Signup generates an RSA key pair per shop, signs the access (2 days) and refresh (7 days) JWTs with RS256, and stores only the public key in the `Keys` collection (`keytoken.model.js`, `user` refs `Shop`). The private key is not persisted, so new tokens can't be signed with the same pair later. Only signup exists so far: no login, token refresh or auth middleware.

## Gotchas

- Services catch their own errors and return `{ code, message, status }` or `{ code, metadata }` objects. The controller always responds with HTTP 201, so failures (409, 500) show up only in the body's `code`.
- `helmet`, `compression` and `morgan` are listed in `devDependencies` but required at runtime by `src/app.js`, so an install with `--omit=dev` won't start.
