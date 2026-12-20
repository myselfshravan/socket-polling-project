# Launch post drafts

## X / Twitter

I built a Kahoot-style live polling app from scratch.

A teacher hits "launch" and every student's screen lights up in the same instant. Votes stream back live over WebSockets, one per student, enforced server-side.

React + Socket.IO + Express + MongoDB, TypeScript end to end. Open source, MIT.

Demo: socket-polling.vercel.app
Code: github.com/myselfshravan/socket-polling-project

## LinkedIn

**Real-time is a feature you feel. So I built a live classroom polling system from the socket up.**

Live Polling lets a teacher launch a question and pushes it to every student's screen instantly. Results update as each vote lands. No refresh, no polling loop, just WebSockets.

What's under the hood:
- Socket.IO event bus with role-based rooms: teachers get a richer live telemetry stream than students
- A poll state machine (draft → live → ended) that guarantees exactly one live poll at a time, at the database layer
- Server-enforced fair voting: one vote per student, valid options only
- JWT handshake auth with auto-refresh, keep-alive pings, and a graceful shutdown that closes live polls
- TypeScript end to end, a test suite on the vote rules, and CI on every push

Try it: socket-polling.vercel.app
Code (MIT): github.com/myselfshravan/socket-polling-project

#WebSockets #SocketIO #React #TypeScript #NodeJS #MongoDB #EdTech #OpenSource
