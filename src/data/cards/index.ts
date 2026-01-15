import { CardDefinition } from '../../types/game';
import { fireCards } from './fire';
import { waterCards } from './water';
import { earthCards } from './earth';
import { airCards } from './air';
import { shadowCards } from './shadow';
import { neutralCards } from './neutral';

// All cards combined
export const allCards: CardDefinition[] = [
  ...fireCards,
  ...waterCards,
  ...earthCards,
  ...airCards,
  ...shadowCards,
  ...neutralCards,
];

// Card lookup map for fast access
const cardMap = new Map<string, CardDefinition>();
for (const card of allCards) {
  cardMap.set(card.id, card);
}

export function getCardDefinition(id: string): CardDefinition {
  const card = cardMap.get(id);
  if (!card) {
    throw new Error(`Card not found: ${id}`);
  }
  return card;
}

export function getCardsByFaction(faction: string): CardDefinition[] {
  return allCards.filter(c => c.faction === faction);
}

export function getCardsByRarity(rarity: string): CardDefinition[] {
  return allCards.filter(c => c.rarity === rarity);
}

export function getCardsByType(type: string): CardDefinition[] {
  return allCards.filter(c => c.type === type);
}

// Export individual faction cards
export { fireCards } from './fire';
export { waterCards } from './water';
export { earthCards } from './earth';
export { airCards } from './air';
export { shadowCards } from './shadow';
export { neutralCards } from './neutral';
