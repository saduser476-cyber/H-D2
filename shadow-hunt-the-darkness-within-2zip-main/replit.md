# Shadow Hunt: The Darkness Within

## Overview

Shadow Hunt is a real-time multiplayer hide-and-seek browser game built with React (frontend) and Express + Socket.IO (backend). Players join a lobby, get assigned roles (killer or hider), and play on a tile-based 2D map rendered on HTML5 Canvas. The killer uses a flashlight mechanic to hunt hiders in the dark, while hiders try to survive until the timer runs out. The game features dual joystick controls for mobile, visual effects (tracers, blood), sound effects, and smooth player interpolation.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 19 with TypeScript
- **Bundler**: Vite 6 with `@vitejs/plugin-react`
- **Rendering**: HTML5 Canvas for the game world (not React DOM). The canvas handles map rendering, player drawing, flashlight/shadow effects, and visual effects like tracers and blood particles.
- **UI Overlay**: React components (Lobby, HUD, Game) rendered on top of the canvas using absolute positioning and Tailwind CSS.
- **Styling**: Tailwind CSS via CDN (`cdn.tailwindcss.com`), plus Google Fonts (Orbitron for headers, Inter for body text).
- **State Management**: React `useState` and `useRef` hooks. Game state flows down from `App.tsx`. No external state library.
- **Real-time Communication**: `socket.io-client` connects to the server. Events include `updatePlayers`, `phaseChange`, `gameEnd`, `gameReset`, `joined`, `toggleReady`.
- **Game Loop**: Uses `requestAnimationFrame` with delta-time calculations. Local player position is tracked in refs for performance. Remote player positions are interpolated smoothly.
- **Mobile Support**: Dual virtual joysticks (move + look) with touch event handling.
- **Entry Point**: `index.tsx` mounts `<App />` to `#root`.

### Backend
- **Runtime**: Node.js with ES modules (`"type": "module"` in package.json)
- **Framework**: Express 5 for HTTP serving
- **WebSocket**: Socket.IO 4 for real-time multiplayer communication
- **Server File**: `server.js` — handles game logic, player management, phase transitions (lobby → hide → hunt → result), role assignment, collision detection, and kill mechanics
- **Production Mode**: Serves Vite's `dist/` build output as static files when `NODE_ENV=production`
- **Port**: Defaults to `10000`, configurable via `PORT` env variable

### Game Architecture
- **Phases**: `lobby` → `hide` (15s) → `hunt` (120s) → `result`
- **Roles**: One player is randomly assigned as `killer`, the rest are `hiders`
- **Map**: 25×18 tile grid defined in `constants.ts` (`MAP_DATA.tiles`). `1` = wall, `0` = open space. Tile size is 40px.
- **Mechanics**: Flashlight with configurable range (400px) and angle (~72°), wall-based line-of-sight, collision detection against tile walls
- **Minimum Players**: 3 required to start a game
- **Ready System**: All players must toggle ready before the game starts

### Key Files
| File | Purpose |
|------|---------|
| `App.tsx` | Root component, socket connection, global game state |
| `components/Game.tsx` | Canvas rendering, game loop, input handling, mobile joysticks |
| `components/Lobby.tsx` | Pre-game lobby UI with ready system |
| `components/HUD.tsx` | In-game overlay showing phase, timer, role, alive count |
| `server.js` | Express + Socket.IO server with all game logic |
| `constants.ts` | Shared config (speeds, sizes, angles) and map data |
| `types.ts` | TypeScript interfaces for Player, GameState, MapData, etc. |

### Design Decisions
- **Canvas over DOM for game rendering**: Chosen for performance with real-time 2D rendering, shadow/lighting effects, and smooth animations. React DOM is only used for UI overlays.
- **Socket.IO over raw WebSockets**: Provides automatic reconnection, fallback to polling, and room/event abstractions that simplify multiplayer code.
- **Single server.js for backend**: All game logic lives in one file. This keeps things simple but means the server file will grow. Could be modularized if complexity increases.
- **Shared constants**: `constants.ts` duplicates some values from `server.js` (like `PLAYER_SPEED`). The server has its own `CONFIG` object. Keep these in sync when changing game balance.
- **No database**: All state is in-memory on the server. Games are ephemeral — no persistence, accounts, or matchmaking history.

## External Dependencies

### NPM Packages
- **react / react-dom** (^19.2.4) — UI framework
- **socket.io** (^4.8.3) — Server-side WebSocket library
- **socket.io-client** (^4.8.3) — Client-side WebSocket library
- **express** (^5.2.1) — HTTP server framework
- **cors** (^2.8.6) — CORS middleware for Express
- **vite** (^6.2.0) — Build tool and dev server
- **typescript** (~5.8.2) — Type checking

### External CDN Resources
- **Tailwind CSS** — Loaded via `cdn.tailwindcss.com` in `index.html`
- **Google Fonts** — Orbitron and Inter fonts
- **Audio Assets** — Sound effects and background music loaded from `cdn.freesound.org` and `cdn.pixabay.com`

### Environment Variables
- `PORT` — Server port (default: 10000)
- `NODE_ENV` — Set to `production` to serve static build files
- `GEMINI_API_KEY` — Referenced in Vite config but not currently used in the visible codebase (may be for future AI features)

### Deployment Notes
- The `constants.ts` file references an external server URL on Render (`hide-seek-server-l7u3.onrender.com`), but `App.tsx` uses `window.location.origin` for the socket connection. For Replit deployment, the app should connect to itself (same origin), which is the current behavior in `App.tsx`.
- Both the Vite dev server (port 5000) and the game server (port 10000) need to run. In production, only the Express server runs and serves the built frontend.