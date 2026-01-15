import { GameState, CardInstance } from '../types/game';
import { getCardDefinition } from '../data/cards';
import {
  getActivePlayer,
  getOpponent,
  playCard,
  declareAttackers,
  declareBlockers,
  endTurn,
} from './engine';

// Simple bot AI that makes reasonable decisions
export function botTakeTurn(state: GameState): GameState {
  let currentState = { ...state };
  const botPlayer = getActivePlayer(currentState);

  // Keep taking actions until we can't do anything useful
  let actionsThisTurn = 0;
  const maxActions = 20; // Prevent infinite loops

  while (actionsThisTurn < maxActions) {
    actionsThisTurn++;

    // Try to play cards
    const playableCards = getPlayableCards(currentState, botPlayer);

    if (playableCards.length > 0) {
      // Sort by value - prefer units, then by cost (play expensive cards first)
      playableCards.sort((a, b) => {
        const defA = getCardDefinition(a.definitionId);
        const defB = getCardDefinition(b.definitionId);

        // Prefer units over spells early game
        if (defA.type === 'unit' && defB.type !== 'unit') return -1;
        if (defB.type === 'unit' && defA.type !== 'unit') return 1;

        // Then by cost (play more expensive cards)
        return defB.cost - defA.cost;
      });

      const cardToPlay = playableCards[0];
      const def = getCardDefinition(cardToPlay.definitionId);

      // Find target if needed
      let targetId: string | undefined;
      if (def.abilities?.some(a => a.trigger === 'play' && a.effect.target === 'enemy_unit')) {
        const opponent = getOpponent(currentState);
        // Target highest attack enemy
        const targets = [...opponent.board].sort((a, b) =>
          (b.currentAttack ?? 0) - (a.currentAttack ?? 0)
        );
        targetId = targets[0]?.instanceId;
      }

      try {
        currentState = playCard(currentState, cardToPlay.instanceId, targetId);
        continue;
      } catch {
        // Card couldn't be played, try next action
      }
    }

    // Try to attack
    const canAttack = botPlayer.board.filter(u => u.canAttack && !u.hasAttacked);

    if (canAttack.length > 0 && currentState.phase === 'main') {
      const attackerIds = selectAttackers(currentState, canAttack);

      if (attackerIds.length > 0) {
        try {
          currentState = declareAttackers(currentState, attackerIds);
          // Auto-resolve blockers (no blocking for simplicity)
          currentState = declareBlockers(currentState, {});
          continue;
        } catch {
          // Attack failed
        }
      }
    }

    // No more actions possible, end turn
    break;
  }

  // End the turn
  try {
    currentState = endTurn(currentState);
  } catch {
    // Turn couldn't end (game might be over)
  }

  return currentState;
}

// Get cards the bot can play
function getPlayableCards(state: GameState, player: typeof state.players[0]): CardInstance[] {
  return player.hand.filter(card => {
    const def = getCardDefinition(card.definitionId);
    const availableMana = def.type === 'spell'
      ? player.mana + player.spellMana
      : player.mana;

    if (def.cost > availableMana) return false;
    if (def.type === 'unit' && player.board.length >= 6) return false;

    return true;
  });
}

// Select which units should attack
function selectAttackers(state: GameState, canAttack: CardInstance[]): string[] {
  const opponent = getOpponent(state);
  const attackers: string[] = [];

  // Simple heuristic: attack with units that can deal significant damage
  for (const unit of canAttack) {
    const def = getCardDefinition(unit.definitionId);
    const attack = unit.currentAttack ?? 0;

    // Always attack if opponent has no blockers or low health
    if (opponent.board.length === 0 || opponent.health <= attack * 2) {
      attackers.push(unit.instanceId);
      continue;
    }

    // Attack with quick units (they attacked first turn they came down)
    if (def.keywords?.includes('quick')) {
      attackers.push(unit.instanceId);
      continue;
    }

    // Attack with high attack units
    if (attack >= 3) {
      attackers.push(unit.instanceId);
      continue;
    }

    // Attack with deadly units
    if (def.keywords?.includes('deadly')) {
      attackers.push(unit.instanceId);
      continue;
    }

    // Attack if we have overwhelm
    if (def.keywords?.includes('overwhelm')) {
      attackers.push(unit.instanceId);
      continue;
    }

    // Otherwise, be more conservative
    // Attack if we have more units than opponent
    if (state.players[state.activePlayerIndex].board.length > opponent.board.length + 1) {
      attackers.push(unit.instanceId);
    }
  }

  return attackers;
}

// Create a simple bot deck
export function createBotDeck(): string[] {
  // Fire aggro cards
  const fireCards = [
    'fire_ember_sprite', 'fire_ember_sprite', 'fire_ember_sprite',
    'fire_flame_imp', 'fire_flame_imp',
    'fire_cindermage', 'fire_cindermage', 'fire_cindermage',
    'fire_pyroclast', 'fire_pyroclast',
    'fire_blazing_soldier', 'fire_blazing_soldier',
    'fire_rage_elemental', 'fire_rage_elemental',
    'fire_volcano_hound', 'fire_volcano_hound',
    'fire_inferno_dancer', 'fire_inferno_dancer',
    'fire_singe', 'fire_singe', 'fire_singe',
    'fire_flame_burst', 'fire_flame_burst',
    'fire_ignite', 'fire_ignite',
    'fire_burning_berserker',
    'fire_magma_golem',
    'fire_flame_oracle',
    'fire_lava_titan',
    'fire_phoenix_ascendant',
  ];

  // Water control cards
  const waterCards = [
    'water_tide_caller', 'water_tide_caller', 'water_tide_caller',
    'water_coral_guardian', 'water_coral_guardian', 'water_coral_guardian',
    'water_river_spirit', 'water_river_spirit',
    'water_mist_walker', 'water_mist_walker',
    'water_wave_rider', 'water_wave_rider',
    'water_sea_serpent', 'water_sea_serpent',
    'water_ice_elemental', 'water_ice_elemental',
    'water_tidal_shaman', 'water_tidal_shaman',
    'water_frost_giant',
    'water_splash', 'water_splash', 'water_splash',
    'water_healing_rain', 'water_healing_rain',
    'water_freeze', 'water_freeze',
    'water_tidal_surge', 'water_tidal_surge',
    'water_ocean_oracle',
    'water_hydra',
    'water_leviathan',
  ];

  // Earth defensive cards
  const earthCards = [
    'earth_stone_soldier', 'earth_stone_soldier', 'earth_stone_soldier',
    'earth_clay_golem', 'earth_clay_golem', 'earth_clay_golem',
    'earth_rock_elemental', 'earth_rock_elemental',
    'earth_iron_defender', 'earth_iron_defender', 'earth_iron_defender',
    'earth_mountain_troll', 'earth_mountain_troll',
    'earth_granite_guardian', 'earth_granite_guardian',
    'earth_boulder_beast', 'earth_boulder_beast',
    'earth_crystal_protector', 'earth_crystal_protector',
    'earth_gemstone_giant',
    'earth_fortify', 'earth_fortify', 'earth_fortify',
    'earth_stone_skin', 'earth_stone_skin',
    'earth_boulder_toss', 'earth_boulder_toss',
    'earth_mountain_might',
    'earth_stone_king',
    'earth_world_turtle',
  ];

  // Pick a random deck type
  const deckTypes = [fireCards, waterCards, earthCards];
  const selectedDeck = deckTypes[Math.floor(Math.random() * deckTypes.length)];

  return selectedDeck.slice(0, 40);
}
