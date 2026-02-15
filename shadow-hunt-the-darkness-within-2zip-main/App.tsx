
import React, { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import Lobby from './components/Lobby';
import Game from './components/Game';
import { GameState, Player, GamePhase } from './types';

const SERVER_URL = "https://hide-seek-server-l7u3.onrender.com";

const App: React.FC = () => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [gameState, setGameState] = useState<GameState>({
    players: [],
    phase: 'lobby',
    timer: 0,
    myId: null,
  });
  const [isJoined, setIsJoined] = useState(false);
  const [playerName, setPlayerName] = useState('');

  useEffect(() => {
    const newSocket = io(SERVER_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
    });

    newSocket.on('connect', () => {
      setGameState(prev => ({ ...prev, myId: newSocket.id || null }));
    });

    newSocket.on('updatePlayers', (players: Player[]) => {
      setGameState(prev => ({ ...prev, players }));
    });

    newSocket.on('phaseChange', ({ phase, duration }: { phase: GamePhase; duration: number }) => {
      setGameState(prev => ({ ...prev, phase, timer: duration }));
    });

    newSocket.on('gameEnd', ({ winner }: { winner: string }) => {
      setGameState(prev => ({ ...prev, phase: 'result', winner }));
    });

    newSocket.on('gameReset', () => {
      setGameState(prev => ({ ...prev, phase: 'lobby', winner: undefined }));
    });

    newSocket.on('joined', (data: { id: string; name: string; players: Player[] }) => {
      setGameState(prev => ({ ...prev, myId: data.id, players: data.players }));
      setIsJoined(true);
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  const handleJoin = (name: string) => {
    if (socket) {
      socket.emit('joinRoom', { name });
      setPlayerName(name);
    }
  };

  if (!isJoined) {
    return (
      <div className="landing-container">
        <div style={{ textAlign: 'center', width: '100%', maxWidth: '28rem' }}>
          <h1 className="landing-title">SHADOW HUNT</h1>
          <p className="landing-subtitle">Multiplayer Horror Simulation</p>
          
          <div className="landing-card">
            <input
              type="text"
              placeholder="ENTER SURVIVOR NAME"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              maxLength={15}
              className="input-field"
            />
            <button
              onClick={() => handleJoin(playerName)}
              disabled={!playerName.trim()}
              className="btn-primary"
            >
              INITIALIZE JOIN
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', width: '100vw', height: '100vh', overflow: 'hidden', backgroundColor: 'black', color: 'white' }}>
      <Game socket={socket!} gameState={gameState} />
      
      {gameState.phase === 'lobby' && (
        <Lobby gameState={gameState} socket={socket!} />
      )}

      {gameState.phase === 'result' && (
        <div className="result-overlay">
          <div style={{ textAlign: 'center' }}>
            <h2 className={`wins-title ${gameState.winner === 'killer' ? 'killer-color' : 'hider-color'}`}>
              {(gameState.winner || 'NONE').toUpperCase()} WINS
            </h2>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '2rem' }}>
               {gameState.players.slice(0, 4).map(p => (
                 <div key={p.id} style={{ backgroundColor: '#111', padding: '1.5rem', borderRadius: '1.5rem', border: '1px solid #1f2937', width: '10rem' }}>
                   <p style={{ fontWeight: 900, fontSize: '1.25rem', marginBottom: '0.25rem' }}>{p.name}</p>
                   <p style={{ fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: p.role === 'killer' ? '#dc2626' : '#2563eb' }}>
                    {p.role}
                   </p>
                 </div>
               ))}
            </div>
            <p style={{ marginTop: '2rem', color: '#6b7280', fontFamily: 'Orbitron', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Rebooting in 5s...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
