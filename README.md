# Client

Minimal web client for login/channel/chat flow.

## Run

1. Copy `.env.example` to `.env`.
2. Install dependencies.
3. Start client server.

```bash
npm install
npm run start
```

Default port is `3000`.

## Config

- `API_BASE_URL` (default `http://127.0.0.1:3001`)
- `SOCKET_URL` (default `http://127.0.0.1:3002`)

Server URLs are read from env and injected via `/config.js` (not hardcoded in UI code).

## Structure

- `src/api/chatApi.js`: REST calls
- `src/socket/chatSocket.js`: socket connection/event logic
- `src/main.js`: UI interaction and app state

## Login Flow

1. Click one of provider buttons (`구글`, `애플`, `카카오톡`)
2. Enter email/password
3. API checks existing account by provider + snsSub
4. If account is new, nickname input panel is shown
5. On success, login view is hidden and chat view is shown
