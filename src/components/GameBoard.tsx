import React, { useState } from 'react';
import { GameState, CardInstance, GAME_CONSTANTS } from '../types/game';
import { Card } from './Card';
import { getCardDefinition } from '../data/cards';
import {
  playCard,
  declareAttackers,
  declareBlockers,
  endTurn,
} from '../game/engine';

interface GameBoardProps {
  gameState: GameState;
  playerId: string;
  onGameStateChange: (state: GameState) => void;
  onExit: () => void;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  gameState,
  playerId,
  onGameStateChange,
  onExit,
}) => {
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [selectedAttackers, setSelectedAttackers] = useState<string[]>([]);
  const [targetingMode, setTargetingMode] = useState<'none' | 'play' | 'attack' | 'block'>('none');

  const player = gameState.players.find(p => p.id === playerId)!;
  const opponent = gameState.players.find(p => p.id !== playerId)!;
  const isMyTurn = gameState.players[gameState.activePlayerIndex].id === playerId;

  // Check if a card can be played
  const canPlayCard = (card: CardInstance): boolean => {
    if (!isMyTurn || gameState.phase !== 'main') return false;

    const def = getCardDefinition(card.definitionId);
    const availableMana = def.type === 'spell'
      ? player.mana + player.spellMana
      : player.mana;

    if (def.cost > availableMana) return false;
    if (def.type === 'unit' && player.board.length >= GAME_CONSTANTS.MAX_BOARD_SIZE) return false;

    return true;
  };

  // Handle card click in hand
  const handleHandCardClick = (card: CardInstance) => {
    if (!canPlayCard(card)) return;

    if (selectedCard === card.instanceId) {
      // Deselect
      setSelectedCard(null);
      setTargetingMode('none');
    } else {
      setSelectedCard(card.instanceId);

      const def = getCardDefinition(card.definitionId);
      // Check if needs target
      const needsTarget = def.abilities?.some(a =>
        a.trigger === 'play' &&
        a.effect.target &&
        !['none', 'player'].includes(a.effect.target)
      );

      if (needsTarget) {
        setTargetingMode('play');
      } else {
        // Play immediately
        try {
          const newState = playCard({ ...gameState }, card.instanceId);
          onGameStateChange(newState);
          setSelectedCard(null);
        } catch (e) {
          console.error('Failed to play card:', e);
        }
      }
    }
  };

  // Handle board unit click
  const handleBoardUnitClick = (card: CardInstance, isEnemy: boolean) => {
    if (targetingMode === 'play' && selectedCard) {
      // Play card targeting this unit
      try {
        const newState = playCard({ ...gameState }, selectedCard, card.instanceId);
        onGameStateChange(newState);
        setSelectedCard(null);
        setTargetingMode('none');
      } catch (e) {
        console.error('Failed to play card with target:', e);
      }
      return;
    }

    if (targetingMode === 'attack' && !isEnemy) {
      // Toggle attacker selection
      setSelectedAttackers(prev =>
        prev.includes(card.instanceId)
          ? prev.filter(id => id !== card.instanceId)
          : [...prev, card.instanceId]
      );
      return;
    }

    if (gameState.phase === 'combat_declare_blockers' && !isEnemy && !isMyTurn) {
      // This is the opponent's blocking phase, but we're rendering for the player
      // For bot games, blocking is automated
      return;
    }

    // Select own unit for attacking
    if (!isEnemy && isMyTurn && gameState.phase === 'main' && card.canAttack && !card.hasAttacked) {
      setSelectedAttackers(prev =>
        prev.includes(card.instanceId)
          ? prev.filter(id => id !== card.instanceId)
          : [...prev, card.instanceId]
      );
    }
  };

  // Handle attack confirmation
  const handleAttack = () => {
    if (selectedAttackers.length === 0) return;

    try {
      let newState = declareAttackers({ ...gameState }, selectedAttackers);

      // Auto-resolve blockers (for bot) - no blocking for simplicity in MVP
      newState = declareBlockers(newState, {});

      onGameStateChange(newState);
      setSelectedAttackers([]);
      setTargetingMode('none');
    } catch (e) {
      console.error('Failed to attack:', e);
    }
  };

  // Handle end turn
  const handleEndTurn = () => {
    try {
      const newState = endTurn({ ...gameState });
      onGameStateChange(newState);
      setSelectedCard(null);
      setSelectedAttackers([]);
      setTargetingMode('none');
    } catch (e) {
      console.error('Failed to end turn:', e);
    }
  };

  // Render player info bar
  const renderPlayerInfo = (p: typeof player, isOpponent: boolean) => (
    <div className="player-info">
      <span style={{ fontWeight: 'bold' }}>{p.name}</span>
      <span className="player-health">❤️ {p.health}/{p.maxHealth}</span>
      <span className="player-mana">
        💎 {p.mana}/{p.maxMana}
        {p.spellMana > 0 && (
          <span className="spell-mana"> (+{p.spellMana})</span>
        )}
      </span>
      <span className="deck-info">📚 {p.deck.length}</span>
      {!isOpponent && isMyTurn && (
        <span style={{ color: 'var(--gold)', marginLeft: 'auto' }}>Your Turn</span>
      )}
    </div>
  );

  // Render board row
  const renderBoardRow = (units: CardInstance[], isEnemy: boolean) => (
    <div className="board-row">
      {units.map(card => (
        <Card
          key={card.instanceId}
          card={card}
          onClick={() => handleBoardUnitClick(card, isEnemy)}
          selected={selectedAttackers.includes(card.instanceId)}
          playable={!isEnemy && card.canAttack && !card.hasAttacked && isMyTurn}
        />
      ))}
      {units.length === 0 && (
        <div style={{ color: 'var(--text-secondary)', alignSelf: 'center' }}>
          {isEnemy ? 'Enemy board' : 'Your board'}
        </div>
      )}
    </div>
  );

  // Render hand
  const renderHand = () => (
    <div className="hand">
      {player.hand.map(card => (
        <Card
          key={card.instanceId}
          card={card}
          onClick={() => handleHandCardClick(card)}
          selected={selectedCard === card.instanceId}
          playable={canPlayCard(card)}
        />
      ))}
    </div>
  );

  // Game over check
  if (gameState.phase === 'game_over') {
    const won = gameState.winnerId === playerId;
    return (
      <div className={`game-over-overlay ${won ? 'victory' : 'defeat'}`}>
        <h1>{won ? '🏆 Victory!' : '💀 Defeat'}</h1>
        <p>Turn {gameState.turnNumber}</p>
        <button className="primary" onClick={onExit}>
          Return to Menu
        </button>
      </div>
    );
  }

  return (
    <div className="game-board">
      {/* Opponent area */}
      <div className="player-area opponent">
        {renderPlayerInfo(opponent, true)}
        {renderBoardRow(opponent.board, true)}
        <div style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '12px' }}>
          Hand: {opponent.hand.length} cards
        </div>
      </div>

      <div className="battlefield-divider" />

      {/* Player area */}
      <div className="player-area">
        {renderBoardRow(player.board, false)}
        {renderPlayerInfo(player, false)}
        {renderHand()}
      </div>

      {/* Action buttons */}
      <div className="actions-bar">
        {selectedAttackers.length > 0 && (
          <button className="primary" onClick={handleAttack}>
            ⚔️ Attack ({selectedAttackers.length})
          </button>
        )}
        {isMyTurn && gameState.phase === 'main' && (
          <button onClick={handleEndTurn}>
            End Turn →
          </button>
        )}
        <button onClick={onExit} style={{ marginLeft: 'auto' }}>
          Concede
        </button>
      </div>

      {/* Targeting hint */}
      {targetingMode === 'play' && (
        <div style={{
          position: 'fixed',
          bottom: '120px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'var(--bg-card)',
          padding: '12px 24px',
          borderRadius: '8px',
          border: '2px solid var(--mana-blue)',
        }}>
          Select a target for your spell
          <button
            style={{ marginLeft: '16px' }}
            onClick={() => {
              setSelectedCard(null);
              setTargetingMode('none');
            }}
          >
            Cancel
          </button>
        </div>
      )}

      {/* Turn indicator */}
      <div style={{
        position: 'fixed',
        top: '50%',
        left: '20px',
        transform: 'translateY(-50%)',
        writingMode: 'vertical-rl',
        textOrientation: 'mixed',
        background: 'var(--bg-card)',
        padding: '16px 8px',
        borderRadius: '8px',
        fontSize: '14px',
      }}>
        Turn {gameState.turnNumber}
      </div>
    </div>
  );
};

export default GameBoard;
