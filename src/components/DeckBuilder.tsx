import React, { useState, useMemo } from 'react';
import { CardDefinition, Faction, CardType, GAME_CONSTANTS, Deck } from '../types/game';
import { allCards, getCardDefinition } from '../data/cards';
import { Card } from './Card';
import { v4 as uuidv4 } from 'uuid';

interface DeckBuilderProps {
  onSaveDeck: (deck: Deck) => void;
  onCancel: () => void;
  existingDeck?: Deck;
}

export const DeckBuilder: React.FC<DeckBuilderProps> = ({
  onSaveDeck,
  onCancel,
  existingDeck,
}) => {
  const [deckName, setDeckName] = useState(existingDeck?.name ?? 'New Deck');
  const [deckCards, setDeckCards] = useState<string[]>(existingDeck?.cards ?? []);
  const [factionFilter, setFactionFilter] = useState<Faction | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<CardType | 'all'>('all');
  const [costFilter, setCostFilter] = useState<number | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Filter cards
  const filteredCards = useMemo(() => {
    return allCards.filter(card => {
      if (factionFilter !== 'all' && card.faction !== factionFilter) return false;
      if (typeFilter !== 'all' && card.type !== typeFilter) return false;
      if (costFilter !== 'all' && card.cost !== costFilter) return false;
      if (searchTerm && !card.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      return true;
    }).sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name));
  }, [factionFilter, typeFilter, costFilter, searchTerm]);

  // Count cards in deck
  const cardCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const id of deckCards) {
      counts[id] = (counts[id] || 0) + 1;
    }
    return counts;
  }, [deckCards]);

  // Group deck cards by card
  const deckCardGroups = useMemo(() => {
    const groups: { card: CardDefinition; count: number }[] = [];
    const seen = new Set<string>();

    for (const id of deckCards) {
      if (seen.has(id)) continue;
      seen.add(id);
      groups.push({
        card: getCardDefinition(id),
        count: cardCounts[id],
      });
    }

    return groups.sort((a, b) => a.card.cost - b.card.cost);
  }, [deckCards, cardCounts]);

  // Check if can add card
  const canAddCard = (card: CardDefinition): boolean => {
    const currentCount = cardCounts[card.id] || 0;
    const maxCopies = card.rarity === 'legendary'
      ? GAME_CONSTANTS.MAX_COPIES_LEGENDARY
      : GAME_CONSTANTS.MAX_COPIES_PER_CARD;

    return currentCount < maxCopies && deckCards.length < GAME_CONSTANTS.CONSTRUCTED_DECK_SIZE;
  };

  // Add card to deck
  const addCard = (card: CardDefinition) => {
    if (!canAddCard(card)) return;
    setDeckCards([...deckCards, card.id]);
  };

  // Remove card from deck
  const removeCard = (cardId: string) => {
    const index = deckCards.indexOf(cardId);
    if (index !== -1) {
      const newDeck = [...deckCards];
      newDeck.splice(index, 1);
      setDeckCards(newDeck);
    }
  };

  // Save deck
  const handleSave = () => {
    if (deckCards.length < 20) {
      alert('Deck must have at least 20 cards');
      return;
    }

    onSaveDeck({
      id: existingDeck?.id ?? uuidv4(),
      name: deckName,
      cards: deckCards,
      format: 'constructed',
    });
  };

  // Mana curve data
  const manaCurve = useMemo(() => {
    const curve: number[] = Array(8).fill(0);
    for (const id of deckCards) {
      const card = getCardDefinition(id);
      const bucket = Math.min(card.cost, 7);
      curve[bucket]++;
    }
    return curve;
  }, [deckCards]);

  const maxCurve = Math.max(...manaCurve, 1);

  return (
    <div className="deck-builder">
      {/* Card collection */}
      <div className="card-collection">
        <h2>Card Collection</h2>

        {/* Filters */}
        <div className="card-filters">
          <input
            type="text"
            placeholder="Search cards..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: '4px',
              border: 'none',
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
              flex: 1,
              maxWidth: '200px',
            }}
          />

          <select
            value={factionFilter}
            onChange={e => setFactionFilter(e.target.value as Faction | 'all')}
            style={{
              padding: '8px',
              borderRadius: '4px',
              border: 'none',
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
            }}
          >
            <option value="all">All Factions</option>
            <option value="fire">🔥 Fire</option>
            <option value="water">💧 Water</option>
            <option value="earth">🪨 Earth</option>
            <option value="air">💨 Air</option>
            <option value="shadow">🌑 Shadow</option>
          </select>

          <select
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value as CardType | 'all')}
            style={{
              padding: '8px',
              borderRadius: '4px',
              border: 'none',
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
            }}
          >
            <option value="all">All Types</option>
            <option value="unit">Units</option>
            <option value="spell">Spells</option>
            <option value="artifact">Artifacts</option>
          </select>

          <select
            value={costFilter}
            onChange={e => setCostFilter(e.target.value === 'all' ? 'all' : parseInt(e.target.value))}
            style={{
              padding: '8px',
              borderRadius: '4px',
              border: 'none',
              background: 'var(--bg-card)',
              color: 'var(--text-primary)',
            }}
          >
            <option value="all">All Costs</option>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(c => (
              <option key={c} value={c}>{c}+ Mana</option>
            ))}
          </select>
        </div>

        {/* Card grid */}
        <div className="card-grid">
          {filteredCards.map(card => (
            <div key={card.id} style={{ position: 'relative' }}>
              <Card
                card={card}
                onClick={() => addCard(card)}
                playable={canAddCard(card)}
              />
              {cardCounts[card.id] > 0 && (
                <div style={{
                  position: 'absolute',
                  top: '-8px',
                  right: '-8px',
                  background: 'var(--gold)',
                  color: 'black',
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 'bold',
                  fontSize: '12px',
                }}>
                  {cardCounts[card.id]}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Deck list */}
      <div className="deck-list">
        <input
          type="text"
          value={deckName}
          onChange={e => setDeckName(e.target.value)}
          style={{
            padding: '8px',
            borderRadius: '4px',
            border: 'none',
            background: 'var(--bg-hover)',
            color: 'var(--text-primary)',
            textAlign: 'center',
            fontSize: '18px',
            fontWeight: 'bold',
          }}
        />

        <div style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
          {deckCards.length} / {GAME_CONSTANTS.CONSTRUCTED_DECK_SIZE} cards
        </div>

        {/* Mana curve */}
        <div style={{ display: 'flex', gap: '4px', justifyContent: 'center', alignItems: 'flex-end', height: '60px' }}>
          {manaCurve.map((count, cost) => (
            <div key={cost} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px' }}>
              <div
                style={{
                  width: '24px',
                  height: `${(count / maxCurve) * 40}px`,
                  background: 'var(--mana-blue)',
                  borderRadius: '2px',
                  minHeight: count > 0 ? '4px' : '0',
                }}
              />
              <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
                {cost === 7 ? '7+' : cost}
              </span>
            </div>
          ))}
        </div>

        {/* Deck cards */}
        <div className="deck-cards">
          {deckCardGroups.map(({ card, count }) => (
            <div
              key={card.id}
              className="deck-card-entry"
              onClick={() => removeCard(card.id)}
              style={{ cursor: 'pointer' }}
            >
              <span>
                <span className="cost">{card.cost}</span>
                {card.name}
              </span>
              <span className="count">×{count}</span>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={onCancel} style={{ flex: 1 }}>
            Cancel
          </button>
          <button
            className="primary"
            onClick={handleSave}
            style={{ flex: 1 }}
            disabled={deckCards.length < 20}
          >
            Save Deck
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeckBuilder;
