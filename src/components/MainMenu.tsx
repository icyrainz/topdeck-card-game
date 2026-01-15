import React from 'react';
import { useGameStore } from '../store/gameStore';

export const MainMenu: React.FC = () => {
  const { setScreen, decks } = useGameStore();

  return (
    <div className="menu-screen">
      <h1 className="menu-title">Topdeck</h1>
      <p style={{ color: 'var(--text-secondary)', textAlign: 'center', maxWidth: '400px' }}>
        A strategic card game where every draw counts.
        <br />
        Build your deck, outsmart your opponents, and climb to victory.
      </p>

      <div className="menu-buttons">
        <button
          className="primary"
          onClick={() => setScreen('deck-select')}
        >
          ⚔️ Play vs Bot
        </button>

        <button onClick={() => setScreen('draft')}>
          🎲 Draft Mode
        </button>

        <button onClick={() => setScreen('deck-builder')}>
          📚 Deck Builder
          {decks.length > 0 && (
            <span style={{ marginLeft: '8px', opacity: 0.7 }}>
              ({decks.length} deck{decks.length !== 1 ? 's' : ''})
            </span>
          )}
        </button>

        <button onClick={() => setScreen('donate')}>
          ❤️ Support the Game
        </button>
      </div>

      <div style={{
        marginTop: '40px',
        padding: '16px',
        background: 'var(--bg-card)',
        borderRadius: '8px',
        textAlign: 'center',
        maxWidth: '400px',
      }}>
        <h3 style={{ marginBottom: '8px' }}>🎮 How to Play</h3>
        <ul style={{
          textAlign: 'left',
          color: 'var(--text-secondary)',
          fontSize: '14px',
          paddingLeft: '20px',
        }}>
          <li>Gain 1 mana each turn (max 10)</li>
          <li>Unused mana banks as Spell Mana (max 3)</li>
          <li>Play units and spells to defeat your opponent</li>
          <li>Reduce enemy health to 0 to win!</li>
        </ul>
      </div>

      <div style={{
        marginTop: '20px',
        display: 'flex',
        gap: '16px',
        justifyContent: 'center',
      }}>
        <FactionBadge faction="fire" emoji="🔥" name="Fire" />
        <FactionBadge faction="water" emoji="💧" name="Water" />
        <FactionBadge faction="earth" emoji="🪨" name="Earth" />
        <FactionBadge faction="air" emoji="💨" name="Air" />
        <FactionBadge faction="shadow" emoji="🌑" name="Shadow" />
      </div>

      <p style={{
        marginTop: '40px',
        color: 'var(--text-secondary)',
        fontSize: '12px',
      }}>
        Version 0.1.0 • Made with ❤️
      </p>
    </div>
  );
};

const FactionBadge: React.FC<{ faction: string; emoji: string; name: string }> = ({
  emoji,
  name,
}) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '4px',
    }}
    title={name}
  >
    <span style={{ fontSize: '24px' }}>{emoji}</span>
    <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>{name}</span>
  </div>
);

export default MainMenu;
