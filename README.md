# YUKTRA

The workspace contains the React frontend, Express API, and Prisma/PostgreSQL database:

- `frontend/` — Vite + React application
- `backend/backend/` — Express API
- `database/` — canonical Prisma schema, migrations, and seed data. Backend database scripts sync the schema into the backend Prisma directory before running.

## Run locally

1. Install root and backend dependencies:

   ```sh
   npm install
   npm --prefix frontend ci
   npm --prefix backend/backend ci
   ```

2. Create `backend/backend/.env` from `.env.example` and set `DATABASE_URL` to a reachable PostgreSQL database. The sample values are placeholders. Set a long random `ACCESS_TOKEN_SECRET`.
3. Ensure PostgreSQL is running, then apply migrations, generate Prisma Client, and seed optional demo data:

   ```sh
   npm run db:migrate
   npm run db:generate
   npm run db:seed
   ```

4. Start both applications from the workspace root:

   ```sh
   npm run dev
   ```

The Vite app is served at `http://localhost:5173`; the API health endpoint is `http://localhost:5000/api/v1/health`.

## Open on a phone

1. Connect the phone and computer to the same Wi-Fi/hotspot.
2. Start the workspace with `npm run dev`. The frontend binds to the local network and automatically targets the API using the hostname in the browser URL.
3. Find the computer's IPv4 address with `ipconfig`, then open `http://<computer-ip>:5173` on the phone.
4. If Windows Firewall prompts, allow Node.js on the private network. The PostgreSQL database stays on the computer; the phone only connects to the frontend and API.
