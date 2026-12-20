# MONOPOLY UZ — Multiplayer Foundation (Phase 1)

## Selectable boards
- O‘zbekiston xaritasi
- Klassik Monopoly xaritasi

The selected board is stored in the server room and shared with every player.

## Run
Requires Node.js 18+.
```bash
npm install
npm start
```
Open http://localhost:3000 in multiple browser windows. For internet play, deploy to a Node.js host with WebSocket support and share the URL and room code.

## Online beta
- 2–4 player rooms with 6-character join code
- Host-controlled start
- Server-authoritative dice, movement, buying, rent and turns
- Two selectable board/property sets
- Shared activity log and responsive interface
- $1,500 start cash and $200 START pass bonus

## Still to implement
- Unified Local / Online mode selector and integration with the full local HTML demo
- Houses/hotels, auctions, trades, mortgages, doubles and complete jail/card rules
- Secure reconnect tokens and room persistence
- Automated rule tests and anti-cheat hardening
- Full board art, character tokens and 3D assets in online client

Independent fan project; not affiliated with or endorsed by Hasbro.
