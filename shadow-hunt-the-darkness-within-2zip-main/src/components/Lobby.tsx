
import React, { useRef, useEffect } from 'react';
import { GameState } from '../types';
import { Socket } from 'socket.io-client';

interface LobbyProps {
  gameState: GameState;
  socket: Socket;
}

const CLICK_SFX_URL = "https://cdn.pixabay.com/download/audio/2021/08/04/audio_06d2036720.mp3";

const Lobby: React.FC<LobbyProps> = ({ gameState, socket }) => {
  const minPlayers = 3;
  const playerCount = gameState.players.length;
  const me = gameState.players.find(p => p.id === gameState.myId);
  const everyoneReady = gameState.players.length >= minPlayers && gameState.players.every(p => p.isReady);
  const clickSfxRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    clickSfxRef.current = new Audio(CLICK_SFX_URL);
    clickSfxRef.current.load();
  }, []);

  const toggleReady = () => {
    clickSfxRef.current?.play().catch(() => {});
    socket.emit('toggleReady');
  };

  return (
    <div className="overlay-container">
      <div className="lobby-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
          <div>
            <h2 style={{ fontSize: '3rem', fontWeight: 900, color: 'white', letterSpacing: '-0.05em' }} className="font-orbitron">
              LOBBY<span style={{ color: '#dc2626' }}>_</span>
            </h2>
            <p style={{ color: '#6b7280', fontWeight: 500, marginTop: '0.25rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.6rem' }}>Waiting for tactical readiness</p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ color: '#6b7280', display: 'block', fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '0.25rem' }}>Squad Strength</span>
            <span style={{ fontSize: '1.875rem', fontWeight: 900, color: 'white' }}>{playerCount}<span style={{ color: '#4b5563', fontSize: '1.25rem' }}>/8</span></span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '0.75rem', maxHeight: '320px', overflowY: 'auto', marginBottom: '2rem' }}>
          {gameState.players.map((player) => (
            <div key={player.id} className="player-item" style={{ border: player.id === gameState.myId ? '1px solid #2563eb' : '1px solid #374151' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ width: '0.5rem', height: '2rem', borderRadius: '9999px', backgroundColor: player.isReady ? '#22c55e' : '#dc2626' }}></div>
                <div>
                  <span style={{ fontSize: '1.125rem', fontWeight: 700, display: 'block', color: player.id === gameState.myId ? '#60a5fa' : '#e5e7eb' }}>
                    {player.name} {player.id === gameState.myId && <span style={{ fontSize: '0.6rem', backgroundColor: 'rgba(37, 99, 235, 0.2)', padding: '0.125rem 0.5rem', borderRadius: '0.25rem', color: '#60a5fa', marginLeft: '0.5rem' }}>YOU</span>}
                  </span>
                  <span style={{ fontSize: '0.6rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '-0.025em', color: player.isReady ? '#22c55e' : '#dc2626' }}>
                    {player.isReady ? 'Ready for deployment' : 'Awaiting confirmation'}
                  </span>
                </div>
              </div>
            </div>
          ))}
          
          {playerCount < minPlayers && (
            <div style={{ padding: '1rem', borderRadius: '1rem', border: '1px dashed #374151', textAlign: 'center' }}>
              <p style={{ color: '#4b5563', fontSize: '0.875rem', fontStyle: 'italic', fontWeight: 500 }}>Need {minPlayers - playerCount} more player(s) to initialize systems...</p>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <button
            onClick={toggleReady}
            style={{
              width: '100%',
              padding: '1.25rem 0',
              borderRadius: '1rem',
              fontWeight: 900,
              fontSize: '1.25rem',
              letterSpacing: '0.1em',
              transition: 'all 0.2s',
              border: 'none',
              borderBottom: '4px solid',
              backgroundColor: me?.isReady ? '#16a34a' : '#dc2626',
              borderColor: me?.isReady ? '#166534' : '#991b1b',
              color: 'white',
              cursor: 'pointer'
            }}
            className="font-orbitron"
          >
            {me?.isReady ? 'SYSTEMS READY' : 'PREPARE FOR HUNT'}
          </button>

          {everyoneReady && (
            <div style={{ textAlign: 'center', backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: '1rem', borderRadius: '1rem', border: '1px solid rgba(255, 255, 255, 0.1)' }}>
               <p style={{ color: 'white', fontWeight: 700, fontSize: '1.125rem', textTransform: 'uppercase', letterSpacing: '0.1em' }} className="font-orbitron">
                Deployment in {gameState.timer}s
               </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Lobby;
