# Client Agent Rules

## UI Rules

- Keep UI minimal.
- Do not over-engineer components.
- Prefer readable structure.

---

## Socket Rules

- Socket connection occurs after login.
- JWT is required during socket connect.
- Channel join must happen after socket connect.

---

## API Rules

- API requests are separated in `/src/api`.
- Socket logic is separated in `/src/socket`.

---

## Important

- Do not mix API and socket logic.
- Do not hardcode server URLs.
