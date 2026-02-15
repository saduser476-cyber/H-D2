
import React from 'react';
import { GameState } from '../types';

interface HUDProps {
  gameState: GameState;
}

const HUD: React.FC<HUDProps> = ({ gameState }) => {
  const me = gameState.players.find(p => p.id === gameState.myId);
  if (!me) return null;

  const hiders = gameState.players.filter(p => p.role === 'hider');
  const aliveHiders = hiders.filter(p => p.isAlive).length;
  const totalHiders = hiders.length;

  return (
    <div className="hud-container">
      {/* Header Info */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div className="hud-panel">
          <p style={{ color: '#6b7280', fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '0.25rem' }}>Status</p>
          <p style={{ fontSize: '1.5rem', fontWeight: 700, color: gameState.phase === 'hunt' ? '#ef4444' : '#3b82f6' }}>
            {(gameState.phase || 'unknown').toUpperCase()}
          </p>
          <div style={{ marginTop: '0.25rem', fontSize: '2.25rem', fontWeight: 900, color: 'white' }}>
            {Math.max(0, Math.floor(gameState.timer))}s
          </div>
        </div>

        <div className="hud-panel" style={{ textAlign: 'right' }}>
          <p style={{ color: '#6b7280', fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '0.25rem' }}>Assigned Role</p>
          <p style={{ fontSize: '1.5rem', fontWeight: 700, color: me.role === 'killer' ? '#dc2626' : '#3b82f6' }}>
            {(me.role || 'hider').toUpperCase()}
          </p>
          <p style={{ fontSize: '0.75rem', marginTop: '0.25rem', fontWeight: 700, color: me.isAlive ? '#22c55e' : '#6b7280' }}>
            {me.isAlive ? '• OPERATIONAL' : '• ELIMINATED'}
          </p>
        </div>
      </div>

      {/* Dynamic Instruction */}
      <div style={{ alignSelf: 'center', transition: 'all 0.5s' }}>
        {gameState.phase === 'hide' && (
          <div style={{ backgroundColor: 'rgba(37, 99, 235, 0.2)', border: '1px solid rgba(59, 130, 246, 0.5)', padding: '1.25rem 2.5rem', borderRadius: '1rem', backdropFilter: 'blur(10px)' }}>
              <p style={{ color: '#60a5fa', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.3em', fontSize: '1.25rem' }}>
                  {me.role === 'hider' ? 'CONCEAL YOURSELF' : 'THEY ARE CONCEALING'}
              </p>
          </div>
        )}
        {!me.isAlive && gameState.phase !== 'result' && (
           <div style={{ backgroundColor: 'rgba(17, 24, 39, 0.8)', border: '1px solid rgba(239, 68, 68, 0.5)', padding: '1.25rem 2.5rem', borderRadius: '1rem', backdropFilter: 'blur(10px)' }}>
              <p style={{ color: '#dc2626', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.3em', fontSize: '1.25rem' }}>
                  SIGNAL LOST
              </p>
           </div>
        )}
      </div>

      {/* Footer Info */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div className="hud-panel">
          <p style={{ color: '#6b7280', fontSize: '0.6rem', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: '0.25rem' }}>Survivors Remaining</p>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
            <span style={{ fontSize: '3rem', fontWeight: 900, color: 'white' }}>{aliveHiders}</span>
            <span style={{ color: '#4b5563', fontWeight: 700, fontSize: '1.25rem' }}>/ {totalHiders}</span>
          </div>
        </div>

        {me.role === 'killer' && gameState.phase === 'hunt' && me.isAlive && (
            <div style={{ backgroundColor: 'rgba(220, 38, 38, 0.2)', border: '1px solid rgba(239, 68, 68, 0.5)', padding: '1.5rem', borderRadius: '1.5rem', backdropFilter: 'blur(4px)' }}>
                <p style={{ color: '#ef4444', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', fontSize: '0.875rem', marginBottom: '0.5rem', textAlign: 'center' }}>Active Scan Range</p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.25rem' }}>
                  {[...Array(5)].map((_, i) => (
                    <div key={i} style={{ width: '0.375rem', height: '1.5rem', backgroundColor: '#dc2626', borderRadius: '9999px' }}></div>
                  ))}
                </div>
                <p style={{ fontSize: '0.6rem', color: '#9ca3af', marginTop: '0.75rem', textAlign: 'center', textTransform: 'uppercase', letterSpacing: '-0.025em' }}>TARGETING ACTIVE</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default HUD;
