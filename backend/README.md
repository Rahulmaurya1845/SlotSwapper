# SlotSwapper - Backend

## Setup
1. Copy `.env.example` to `.env` and set the MONGO_URI and JWT_SECRET.
2. `npm install`
3. `npm run dev` (or `npm start`)

The backend provides:
- /api/auth/signup and /api/auth/login
- /api/events (CRUD)
- /api/swaps endpoints:
  - GET /api/swaps/swappable-slots
  - POST /api/swaps/request
  - POST /api/swaps/response/:requestId
  - GET /api/swaps/my-requests

Notes:
- MongoDB transactions require a replica set for full ACID guarantees. If you run a local single-node MongoDB you may need to enable replica set or remove session-based transaction usage.
