import React, { useState, useMemo } from 'react';
import { CardDefinition, Deck, GAME_CONSTANTS } from '../types/game';
import { allCards, getCardDefinition } from '../data/cards';
import { Card } from './Card';
import { v4 as uuidv4 } from 'uuid';

interface DraftModeProps {
  onComplete: (deck: Deck) => void;
  onCancel: () => void;
}

const DRAFT_PICKS = GAME_CONSTANTS.DRAFT_DECK_SIZE; // 30 cards
const CHOICES_PER_PICK = 3;

// Weight cards by rarity for draft
function getRandomCards(count: number): CardDefinition[] {
  const weightedPool: CardDefinition[] = [];

  for (const card of allCards) {
    // Weight by rarity (more commons, fewer legendaries)
    let copies = 1;
    switch (card.rarity) {
      case 'common': copies = 8; break;
      case 'uncommon': copies = 4; break;
      case 'rare': copies = 2; break;
      case 'legendary': copies = 1; break;
    }
    for (let i = 0; i < copies; i++) {
      weightedPool.push(card);
    }
  }

  // Shuffle and pick unique cards
  const shuffled = [...weightedPool].sort(() => Math.random() - 0.5);
  const selected: CardDefinition[] = [];
  const seenIds = new Set<string>();

  for (const card of shuffled) {
    if (!seenIds.has(card.id)) {
      seenIds.add(card.id);
      selected.push(card);
      if (selected.length >= count) break;
    }
  }

  return selected;
}

export const DraftMode: React.FC<DraftModeProps> = ({
  onComplete,
  onCancel,
}) => {
  const [pickedCards, setPickedCards] = useState<string[]>([]);
  const [currentChoices, setCurrentChoices] = useState<CardDefinition[]>(() =>
    getRandomCards(CHOICES_PER_PICK)
  );

  const pickNumber = pickedCards.length + 1;
  const isDone = pickedCards.length >= DRAFT_PICKS;

  // Pick a card
  const handlePick = (card: CardDefinition) => {
    const newPicked = [...pickedCards, card.id];
    setPickedCards(newPicked);

    if (newPicked.length < DRAFT_PICKS) {
      // Generate new choices
      setCurrentChoices(getRandomCards(CHOICES_PER_PICK));
    }
  };

  // Complete draft
  const handleComplete = () => {
    onComplete({
      id: uuidv4(),
      name: `Draft Deck ${new Date().toLocaleDateString()}`,
      cards: pickedCards,
      format: 'draft',
    });
  };

  // Group picked cards for display
  const pickedGroups = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const id of pickedCards) {
      counts[id] = (counts[id] || 0) + 1;
    }

    const groups: { card: CardDefinition; count: number }[] = [];
    const seen = new Set<string>();
    for (const id of pickedCards) {
      if (seen.has(id)) continue;
      seen.add(id);
      groups.push({ card: getCardDefinition(id), count: counts[id] });
    }

    return groups.sort((a, b) => a.card.cost - b.card.cost);
  }, [pickedCards]);

  // Mana curve
  const manaCurve = useMemo(() => {
    const curve: number[] = Array(8).fill(0);
    for (const id of pickedCards) {
      const card = getCardDefinition(id);
      const bucket = Math.min(card.cost, 7);
      curve[bucket]++;
    }
    return curve;
  }, [pickedCards]);

  const maxCurve = Math.max(...manaCurve, 1);

  if (isDone) {
    return (
      <div className="draft-screen">
        <h1>Draft Complete!</h1>
        <p>You drafted {DRAFT_PICKS} cards</p>

        {/* Show mana curve */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end', height: '80px' }}>
          {manaCurve.map((count, cost) => (
            <div key={cost} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
              <span style={{ fontSize: '12px' }}>{count}</span>
              <div
                style={{
                  width: '32px',
                  height: `${(count / maxCurve) * 50}px`,
                  background: 'var(--mana-blue)',
                  borderRadius: '4px',
                  minHeight: count > 0 ? '4px' : '0',
                }}
              />
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                {cost === 7 ? '7+' : cost}
              </span>
            </div>
          ))}
        </div>

        {/* Deck list */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: '4px',
          maxWidth: '600px',
          maxHeight: '300px',
          overflowY: 'auto',
          padding: '16px',
          background: 'var(--bg-card)',
          borderRadius: '8px',
        }}>
          {pickedGroups.map(({ card, count }) => (
            <div key={card.id} className="deck-card-entry">
              <span>
                <span className="cost">{card.cost}</span>
                {card.name}
              </span>
              <span className="count">×{count}</span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '16px' }}>
          <button onClick={onCancel}>Cancel</button>
          <button className="primary" onClick={handleComplete}>
            Start Game with this Deck
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="draft-screen">
      <h1>Draft Mode</h1>

      {/* Progress */}
      <div style={{ textAlign: 'center' }}>
        <span style={{ fontSize: '24px', fontWeight: 'bold' }}>
          Pick {pickNumber} of {DRAFT_PICKS}
        </span>
      </div>

      <div className="draft-progress">
        {Array.from({ length: DRAFT_PICKS }).map((_, i) => (
          <span key={i} className={i < pickedCards.length ? 'filled' : ''} />
        ))}
      </div>

      {/* Current choices */}
      <p style={{ color: 'var(--text-secondary)' }}>Choose one card:</p>

      <div className="draft-choices">
        {currentChoices.map(card => (
          <Card
            key={card.id}
            card={card}
            onClick={() => handlePick(card)}
            playable
          />
        ))}
      </div>

      {/* Mini deck preview */}
      <div style={{
        display: 'flex',
        gap: '8px',
        alignItems: 'center',
        marginTop: '24px',
      }}>
        <span style={{ color: 'var(--text-secondary)' }}>Your deck:</span>
        <div style={{ display: 'flex', gap: '4px', alignItems: 'flex-end' }}>
          {manaCurve.map((count, cost) => (
            <div
              key={cost}
              style={{
                width: '16px',
                height: `${(count / Math.max(maxCurve, 1)) * 30 + 4}px`,
                background: count > 0 ? 'var(--mana-blue)' : 'var(--bg-hover)',
                borderRadius: '2px',
              }}
              title={`${cost} mana: ${count} cards`}
            />
          ))}
        </div>
        <span style={{ marginLeft: '8px' }}>{pickedCards.length} cards</span>
      </div>

      <button onClick={onCancel} style={{ marginTop: '24px' }}>
        Cancel Draft
      </button>
    </div>
  );
};

export default DraftMode;
