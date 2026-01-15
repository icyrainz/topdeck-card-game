// Core Game Types for Topdeck

export type Faction = 'fire' | 'water' | 'earth' | 'air' | 'shadow';

export type CardType = 'unit' | 'spell' | 'artifact';

export type Rarity = 'common' | 'uncommon' | 'rare' | 'legendary';

export type TargetType =
  | 'none'
  | 'enemy_unit'
  | 'friendly_unit'
  | 'any_unit'
  | 'player'
  | 'any';

export type Keyword =
  | 'quick'       // Can attack immediately
  | 'ward'        // Blocks first spell/ability targeting it
  | 'lifesteal'   // Heal player for damage dealt
  | 'overwhelm'   // Excess damage hits player when blocked
  | 'deadly'      // Destroys any unit it damages
  | 'stealth'     // Can't be targeted until it attacks
  | 'taunt'       // Must be attacked first
  | 'resonance';  // Triggers bonus if condition met

export interface ResonanceCondition {
  type: 'same_faction' | 'same_type' | 'spell_cast' | 'unit_died' | 'damage_dealt';
  count?: number;
}

export interface CardAbility {
  trigger: 'play' | 'attack' | 'death' | 'start_turn' | 'end_turn' | 'resonance';
  effect: CardEffect;
  resonanceCondition?: ResonanceCondition;
}

export interface CardEffect {
  type: 'damage' | 'heal' | 'draw' | 'buff' | 'debuff' | 'summon' | 'destroy' | 'return_hand' | 'gain_mana';
  value?: number;
  target?: TargetType;
  cardId?: string; // For summon effects
}

export interface CardDefinition {
  id: string;
  name: string;
  faction: Faction;
  type: CardType;
  cost: number;
  rarity: Rarity;

  // Unit stats (only for units)
  attack?: number;
  health?: number;

  // Card text and abilities
  text: string;
  keywords?: Keyword[];
  abilities?: CardAbility[];

  // Art placeholder
  artUrl?: string;
}

export interface CardInstance {
  instanceId: string;
  definitionId: string;

  // Current stats (can differ from base)
  currentAttack?: number;
  currentHealth?: number;
  maxHealth?: number;

  // State
  canAttack: boolean;
  hasAttacked: boolean;
  isExhausted: boolean;
  ward: boolean;
  stealth: boolean;

  // Temporary buffs
  tempAttackBuff: number;
  tempHealthBuff: number;
}

export interface Player {
  id: string;
  name: string;
  health: number;
  maxHealth: number;

  // Mana system
  mana: number;
  maxMana: number;
  spellMana: number; // Banked mana for spells only (max 3)

  // Zones
  deck: CardInstance[];
  hand: CardInstance[];
  board: CardInstance[];
  graveyard: CardInstance[];

  // Stats tracking
  cardsPlayedThisTurn: string[]; // definitionIds
  factionsPlayedThisTurn: Faction[];
}

export type GamePhase =
  | 'mulligan'
  | 'main'
  | 'combat_declare_attackers'
  | 'combat_declare_blockers'
  | 'combat_resolve'
  | 'end'
  | 'game_over';

export interface CombatPair {
  attackerId: string;
  blockerId?: string;
  targetPlayerId?: string;
}

export interface GameState {
  id: string;
  players: [Player, Player];
  activePlayerIndex: 0 | 1;
  turnNumber: number;
  phase: GamePhase;

  // Combat state
  declaredAttackers: string[];
  combatPairs: CombatPair[];

  // Game log
  log: GameLogEntry[];

  // Winner
  winnerId?: string;
}

export interface GameLogEntry {
  timestamp: number;
  playerId: string;
  action: string;
  details?: Record<string, unknown>;
}

export interface GameAction {
  type: 'play_card' | 'attack' | 'declare_attackers' | 'declare_blockers' | 'end_turn' | 'mulligan';
  playerId: string;
  cardInstanceId?: string;
  targetId?: string;
  attackerIds?: string[];
  blockerAssignments?: Record<string, string>; // attackerId -> blockerId
  mulliganIndices?: number[];
}

// Deck building
export interface Deck {
  id: string;
  name: string;
  cards: string[]; // Card definition IDs (can have duplicates)
  format: 'constructed' | 'draft';
}

export const GAME_CONSTANTS = {
  STARTING_HEALTH: 25,
  STARTING_HAND_SIZE: 5,
  MAX_HAND_SIZE: 10,
  MAX_BOARD_SIZE: 6,
  MAX_MANA: 10,
  MAX_SPELL_MANA: 3,
  CONSTRUCTED_DECK_SIZE: 40,
  DRAFT_DECK_SIZE: 30,
  MAX_COPIES_PER_CARD: 3,
  MAX_COPIES_LEGENDARY: 1,
} as const;
