# Shadow Hunt: The Darkness Within

## Overview

Shadow Hunt is a real-time multiplayer hide-and-seek browser game. Players join a lobby, get assigned roles (one killer, rest are hiders), and play on a tile-based map rendered with HTML5 Canvas. The killer uses a flashlight mechanic to hunt hiders in darkness. The game features dual joystick mobile support, smooth player interpolation, and visual effects like tracers and blood particles. Communication happens over WebSockets via Socket.IO.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 19 with TypeScript
- **Bundler**: Vite 6 with `@vitejs/plugin-react`. Dev server runs on port 5000 with `host: '0.0.0.0'`.
- **Rendering**: HTML5 Canvas for the game world (map, players, flashlight/shadow effects, particles). React components overlay the canvas for UI (Lobby, HUD).
- **Styling**: Tailwind CSS loaded via CDN, plus custom CSS in `index.css`. Google Fonts: Orbitron (headings) and Inter (body).
- **State Management**: Plain React hooks (`useState`, `useRef`). Game state flows down from `App.tsx`. No external state library is used.
- **Real-time Communication**: `socket.io-client` connects to the backend. Key events: `updatePlayers`, `phaseChange`, `gameEnd`, `gameReset`, `joined`, `toggleReady`.
- **Game Loop**: `requestAnimationFrame` with delta-time. Local player position tracked in refs for performance. Remote players use smooth interpolation.
- **Mobile Support**: Dual virtual joysticks (move + look) with touch event handling and on-screen UI indicators.
- **Audio**: External CDN URLs for kill sound effects, background music, start SFX, and click SFX. Audio elements created with `new Audio()`.
- **Entry Point**: `index.tsx` mounts `<App />` to `#root`.

### Backend
- **Runtime**: Node.js with ES modules (`"type": "module"` in package.json)
- **Framework**: Express 5 for HTTP, serves Vite's `dist/` build in production mode
- **WebSocket**: Socket.IO 4 for real-time multiplayer. The server handles all game logic: player management, phase transitions, role assignment, collision detection, kill mechanics.
- **Server File**: `server.js` is the single backend file containing all server logic
- **Deployment**: Currently configured to connect to `https://hide-seek-server-l7u3.onrender.com` (Render hosting). Server defaults to port 10000, configurable via `PORT` env variable.
- **CORS**: Open CORS (`origin: "*"`) for both Express and Socket.IO

### Game Architecture
- **Phases**: `lobby` → `hide` (15s, hiders find spots) → `hunt` (120s, killer searches) → `result`
- **Roles**: One random `killer`, rest are `hiders`. Minimum 3 players required.
- **Ready System**: All players must toggle ready before a game starts. Lobby shows ready status per player.
- **Map**: 25×18 tile grid defined in `constants.ts`. `1` = wall, `0` = open. Tile size 40px. 9 predefined spawn points.
- **Mechanics**: Flashlight with 400px range and ~72° cone angle. Wall-based line-of-sight. Collision detection against tile walls. Player speed is 120px/s client-side, 172px/s server-side.
- **Visual Effects**: Tracers and blood particle effects stored in refs and rendered each frame.

### Key Files
| File | Purpose |
|------|---------|
| `App.tsx` | Root component, socket connection, global game state management |
| `components/Game.tsx` | Canvas rendering, game loop, input handling, mobile joysticks, visual effects |
| `components/Lobby.tsx` | Pre-game lobby UI with player list and ready system |
| `components/HUD.tsx` | In-game overlay showing phase, timer, role, alive count |
| `server.js` | Express + Socket.IO server with all game logic |
| `constants.ts` | Shared config (speeds, sizes, angles) and map tile data |
| `types.ts` | TypeScript interfaces: Player, GameState, GamePhase, Role, MapData, Wall |
| `vite.config.ts` | Vite config with React plugin, path aliases, and Gemini API key injection |
| `index.html` | HTML shell with import map for ESM dependencies and font loading |
| `index.css` | CSS variables, base styles, scrollbar styling |

### Important Notes
- The `SERVER_URL` constant in `App.tsx` and `CONFIG.SERVER_URL` in `constants.ts` both point to the external Render deployment. When running locally, the server (`server.js`) needs to be started separately or the URLs need to point to localhost.
- The `vite.config.ts` injects `GEMINI_API_KEY` into the build, suggesting potential AI integration, but it's not visibly used in the current game code.
- There is no database — all game state is held in memory on the server.
- The `index.html` has an import map for loading React and socket.io-client from ESM CDN, but Vite's bundling likely overrides this during build.

## External Dependencies

### NPM Packages
- **react** / **react-dom** (v19): UI framework
- **socket.io-client** (v4.8): Client-side WebSocket communication
- **socket.io** (v4.8): Server-side WebSocket handling
- **express** (v5): HTTP server framework
- **cors** (v2.8): CORS middleware
- **vite** (v6): Build tool and dev server
- **@vitejs/plugin-react** (v5): React support for Vite
- **typescript** (~5.8): Type checking

### External Services
- **Render** (`hide-seek-server-l7u3.onrender.com`): Hosts the game server in production
- **Google Fonts CDN**: Orbitron and Inter fonts
- **Tailwind CSS CDN**: `cdn.tailwindcss.com` for styling
- **Freesound CDN**: Kill sound effect audio
- **Pixabay CDN**: Background music and UI sound effects
- **esm.sh**: ESM module CDN (referenced in import map, may not be used when Vite bundles)

### Environment Variables
- `PORT`: Server port (default 10000)
- `NODE_ENV`: Set to `production` to serve static build files
- `GEMINI_API_KEY`: Injected by Vite config (purpose unclear in current codebase, possibly for future AI features)