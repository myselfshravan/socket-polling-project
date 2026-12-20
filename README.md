# Live Polling: Kahoot-style classroom polls over WebSockets

**A teacher launches a question and every student's screen lights up in the same instant. Votes stream back live, one per student, enforced server-side.**

[![CI](https://github.com/myselfshravan/socket-polling-project/actions/workflows/ci.yml/badge.svg)](https://github.com/myselfshravan/socket-polling-project/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![TypeScript](https://img.shields.io/badge/TypeScript-end--to--end-3178C6)
![Socket.IO](https://img.shields.io/badge/Socket.IO-realtime-010101)

**Live demo:** [socket-polling.vercel.app](https://socket-polling.vercel.app) · **Video:** [youtu.be/V4UdyHtNldE](https://youtu.be/V4UdyHtNldE)

Live Polling is a full-stack, real-time classroom polling system: React + Socket.IO on the front, Express + Socket.IO + MongoDB on the back, TypeScript end to end. Teachers draft, launch and close polls. Students get pushed the live question, vote once, and watch the live result bars move as the class votes.

## Why it's cool

- **Real push, no refresh.** Every state change (`poll-created`, `poll-activated`, `poll-updated`, `poll-ended`) is pushed over a WebSocket the moment it happens.
- **One live poll at a time, guaranteed.** Activating a poll atomically ends whatever was live, at the database layer.
- **Fair voting.** One vote per student, valid options only, live polls only. The server enforces every rule, not the client.
- **Role-aware rooms.** Teachers and students join separate Socket.IO rooms, so teachers get a richer telemetry stream (`poll-status`: voters, totals, active connections).
- **Production habits.** JWT sessions with auto-refresh, keep-alive pings, graceful shutdown that closes live polls, a health endpoint, and CI on every push.

## How it works

```mermaid
sequenceDiagram
    participant T as Teacher (React)
    participant S as Server (Express + Socket.IO)
    participant DB as MongoDB
    participant St as Students (React)
    T->>S: create-poll {question, options}
    S->>DB: save (state: draft)
    S-->>T: poll-created
    T->>S: activate-poll {id}
    S->>DB: end any live poll, set this one live
    S-->>St: poll-activated (broadcast)
    St->>S: submit-vote {pollId, option}
    S->>DB: addVote (one per student, valid option)
    S-->>T: poll-updated + poll-status
    S-->>St: poll-updated (live results)
    T->>S: end-poll {id}
    S-->>St: poll-ended (final results)
```

Authentication happens in the Socket.IO handshake (`socket.handshake.auth.token`). The server verifies the token, attaches the user, and joins them to a `teacher` or `student` room. Teacher-only and student-only events are gated server-side.

## Video Demonstration
[![Watch the video](https://img.youtube.com/vi/V4UdyHtNldE/0.jpg)](https://youtu.be/V4UdyHtNldE)

Or click the link: [https://youtu.be/V4UdyHtNldE](https://youtu.be/V4UdyHtNldE)

## Screenshots
<img width="100%" alt="image" src="https://github.com/user-attachments/assets/b1755e15-11a7-45f9-9f70-5f9ee94f391f" />
<img width="100%" alt="image" src="https://github.com/user-attachments/assets/9d9c698e-b557-4296-902f-039035b3cd21" />
<img width="100%" alt="image" src="https://github.com/user-attachments/assets/446825b1-3c14-41a2-81dd-b52a9cbf471a" />
<img width="100%" alt="image" src="https://github.com/user-attachments/assets/6702b16b-e913-42d5-8621-a88723fc69b0" />
<img width="100%" alt="image" src="https://github.com/user-attachments/assets/c93d1024-7385-4fa1-b864-4b598c3be98b" />
<img width="100%" alt="image" src="https://github.com/user-attachments/assets/d54a67b6-6666-4ccc-8bd5-313750f74556" />
<img width="100%" alt="image" src="https://github.com/user-attachments/assets/0d7b3cf6-eb6c-4d62-8546-00f4aace8cac" />
<img width="100%" alt="image" src="https://github.com/user-attachments/assets/e3395c22-fa01-453e-a447-5f237ef89516" />
<img width="100%" alt="image" src="https://github.com/user-attachments/assets/d2c70327-37ff-4482-84f0-7f7a14a6f3f3" />

## Quickstart

You need Node.js 18+ and a MongoDB (a local `mongod`, Docker `mongo`, or a free Atlas cluster).

```bash
git clone https://github.com/myselfshravan/socket-polling-project.git
cd socket-polling-project

# 1. Backend on :5001
cd server
cp .env.example .env        # set MONGODB_URI and JWT_SECRET
npm install
npm run dev

# 2. Frontend on :8080 (new terminal)
cd client
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:8080 in two windows. Join as a **teacher** in one and as a **student** in the other, then launch a poll.

### Checks

```bash
cd server && npm run build && npm test             # tsc + node:test suite
cd client && npm run lint && npm run typecheck && npm run build
```

## API

| REST | Purpose |
| --- | --- |
| `GET /api/polls` | Teachers get every poll; students get the live one |
| `GET /api/polls/:id` | One poll (students only while it's live) |
| `GET /api/polls/:id/results` | Results (students must vote first while it's live) |
| `GET /health` | Status + live socket connection count |

| Socket event | Direction | Who |
| --- | --- | --- |
| `create-poll`, `activate-poll`, `end-poll` | client → server | teacher |
| `submit-vote` | client → server | student |
| `poll-created`, `poll-status` | server → client | teachers |
| `poll-activated`, `poll-updated`, `poll-ended` | server → client | everyone |
| `token-refresh`, `connection-status`, `error` | server → client | the caller |

More detail: [API.md](API.md), [ARCHITECTURE.md](ARCHITECTURE.md), [DEPLOYMENT.md](DEPLOYMENT.md).

## Project structure

```
client/   React 18 + Vite + shadcn/ui + Tailwind, Socket.IO client
server/   Express + Socket.IO + Mongoose, TypeScript
  src/socket/pollHandlers.ts   realtime event handlers
  src/models/Poll.ts           poll state machine + vote rules
  src/middleware/socketAuth.ts handshake auth, rooms, keep-alive
  test/                        node:test suite (auth + vote rules)
```

## Tech stack

**Frontend:** React 18, TypeScript, Vite, Socket.IO client, React Router, Axios, shadcn/ui (Radix), Tailwind CSS

**Backend:** Node.js, Express, Socket.IO, MongoDB + Mongoose, JSON Web Tokens, TypeScript

**Tooling:** ESLint, node:test + ts-node, GitHub Actions, Vercel

## License

[MIT](LICENSE) © Shravan Revanna
