import { v4 as uuidv4 } from 'uuid';
import {
  GameState,
  Player,
  CardInstance,
  CardEffect,
  GameAction,
  GAME_CONSTANTS,
} from '../types/game';
import { getCardDefinition } from '../data/cards';

// Create a new card instance from a definition
export function createCardInstance(definitionId: string): CardInstance {
  const def = getCardDefinition(definitionId);
  return {
    instanceId: uuidv4(),
    definitionId,
    currentAttack: def.attack,
    currentHealth: def.health,
    maxHealth: def.health,
    canAttack: false,
    hasAttacked: false,
    isExhausted: false,
    ward: def.keywords?.includes('ward') ?? false,
    stealth: def.keywords?.includes('stealth') ?? false,
    tempAttackBuff: 0,
    tempHealthBuff: 0,
  };
}

// Create a new player
export function createPlayer(id: string, name: string, deckCardIds: string[]): Player {
  const deck = deckCardIds.map(createCardInstance);
  shuffleArray(deck);

  return {
    id,
    name,
    health: GAME_CONSTANTS.STARTING_HEALTH,
    maxHealth: GAME_CONSTANTS.STARTING_HEALTH,
    mana: 0,
    maxMana: 0,
    spellMana: 0,
    deck,
    hand: [],
    board: [],
    graveyard: [],
    cardsPlayedThisTurn: [],
    factionsPlayedThisTurn: [],
  };
}

// Create a new game
export function createGame(
  player1: { id: string; name: string; deckCardIds: string[] },
  player2: { id: string; name: string; deckCardIds: string[] }
): GameState {
  const p1 = createPlayer(player1.id, player1.name, player1.deckCardIds);
  const p2 = createPlayer(player2.id, player2.name, player2.deckCardIds);

  // Draw starting hands
  for (let i = 0; i < GAME_CONSTANTS.STARTING_HAND_SIZE; i++) {
    drawCard(p1);
    drawCard(p2);
  }

  return {
    id: uuidv4(),
    players: [p1, p2],
    activePlayerIndex: 0,
    turnNumber: 1,
    phase: 'mulligan',
    declaredAttackers: [],
    combatPairs: [],
    log: [],
  };
}

// Shuffle array in place
function shuffleArray<T>(array: T[]): void {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

// Draw a card for a player
export function drawCard(player: Player): CardInstance | null {
  if (player.deck.length === 0) return null;
  if (player.hand.length >= GAME_CONSTANTS.MAX_HAND_SIZE) return null;

  const card = player.deck.shift()!;
  player.hand.push(card);
  return card;
}

// Get the active player
export function getActivePlayer(state: GameState): Player {
  return state.players[state.activePlayerIndex];
}

// Get the opponent player
export function getOpponent(state: GameState): Player {
  return state.players[state.activePlayerIndex === 0 ? 1 : 0];
}

// Add log entry
function addLog(state: GameState, playerId: string, action: string, details?: Record<string, unknown>): void {
  state.log.push({
    timestamp: Date.now(),
    playerId,
    action,
    details,
  });
}

// Start a new turn
export function startTurn(state: GameState): GameState {
  const player = getActivePlayer(state);

  // Increase max mana (cap at 10)
  if (player.maxMana < GAME_CONSTANTS.MAX_MANA) {
    player.maxMana++;
  }

  // Refill mana
  player.mana = player.maxMana;

  // Reset turn tracking
  player.cardsPlayedThisTurn = [];
  player.factionsPlayedThisTurn = [];

  // Draw a card (except turn 1 for first player)
  if (!(state.turnNumber === 1 && state.activePlayerIndex === 0)) {
    drawCard(player);
  }

  // Ready all units
  for (const unit of player.board) {
    unit.canAttack = !unit.isExhausted;
    unit.hasAttacked = false;
    unit.isExhausted = false;

    // Reset temp buffs
    unit.tempAttackBuff = 0;
    unit.tempHealthBuff = 0;
  }

  // Trigger start of turn abilities
  triggerAbilities(state, player, 'start_turn');

  state.phase = 'main';
  addLog(state, player.id, 'start_turn', { turnNumber: state.turnNumber });

  return state;
}

// End the current turn
export function endTurn(state: GameState): GameState {
  const player = getActivePlayer(state);

  // Bank unused mana as spell mana (max 3)
  const unusedMana = player.mana;
  const spellManaToAdd = Math.min(unusedMana, GAME_CONSTANTS.MAX_SPELL_MANA - player.spellMana);
  player.spellMana += spellManaToAdd;
  player.mana = 0;

  // Trigger end of turn abilities
  triggerAbilities(state, player, 'end_turn');

  addLog(state, player.id, 'end_turn', { bankedSpellMana: spellManaToAdd });

  // Switch active player
  state.activePlayerIndex = state.activePlayerIndex === 0 ? 1 : 0;

  // Increment turn number when back to player 1
  if (state.activePlayerIndex === 0) {
    state.turnNumber++;
  }

  // Start next player's turn
  return startTurn(state);
}

// Play a card from hand
export function playCard(
  state: GameState,
  cardInstanceId: string,
  targetId?: string
): GameState {
  const player = getActivePlayer(state);
  const cardIndex = player.hand.findIndex(c => c.instanceId === cardInstanceId);

  if (cardIndex === -1) {
    throw new Error('Card not in hand');
  }

  const card = player.hand[cardIndex];
  const def = getCardDefinition(card.definitionId);

  // Calculate cost (spells can use spell mana)
  const totalAvailableMana = def.type === 'spell'
    ? player.mana + player.spellMana
    : player.mana;

  if (def.cost > totalAvailableMana) {
    throw new Error('Not enough mana');
  }

  // Check board space for units
  if (def.type === 'unit' && player.board.length >= GAME_CONSTANTS.MAX_BOARD_SIZE) {
    throw new Error('Board is full');
  }

  // Pay mana cost (spell mana first for spells)
  if (def.type === 'spell') {
    const spellManaUsed = Math.min(def.cost, player.spellMana);
    player.spellMana -= spellManaUsed;
    player.mana -= (def.cost - spellManaUsed);
  } else {
    player.mana -= def.cost;
  }

  // Remove from hand
  player.hand.splice(cardIndex, 1);

  // Track played card for resonance
  player.cardsPlayedThisTurn.push(def.id);
  if (!player.factionsPlayedThisTurn.includes(def.faction)) {
    player.factionsPlayedThisTurn.push(def.faction);
  }

  // Place card based on type
  if (def.type === 'unit') {
    card.canAttack = def.keywords?.includes('quick') ?? false;
    player.board.push(card);
    addLog(state, player.id, 'play_unit', { cardName: def.name });
  } else if (def.type === 'spell') {
    // Resolve spell effect
    resolveCardAbilities(state, player, card, 'play', targetId);
    player.graveyard.push(card);
    addLog(state, player.id, 'cast_spell', { cardName: def.name, targetId });
  } else if (def.type === 'artifact') {
    // Artifacts go to board and have ongoing effects
    player.board.push(card);
    addLog(state, player.id, 'play_artifact', { cardName: def.name });
  }

  // Trigger play abilities
  if (def.type === 'unit') {
    resolveCardAbilities(state, player, card, 'play', targetId);
  }

  // Check for resonance
  checkResonance(state, player, card);

  // Check win condition
  checkWinCondition(state);

  return state;
}

// Check and trigger resonance effects
function checkResonance(state: GameState, player: Player, card: CardInstance): void {
  const def = getCardDefinition(card.definitionId);
  if (!def.abilities) return;

  for (const ability of def.abilities) {
    if (ability.trigger !== 'resonance' || !ability.resonanceCondition) continue;

    let triggered = false;
    const cond = ability.resonanceCondition;

    switch (cond.type) {
      case 'same_faction':
        // Check if another card of same faction was played this turn
        triggered = player.cardsPlayedThisTurn.filter(id => {
          const d = getCardDefinition(id);
          return d.faction === def.faction && id !== def.id;
        }).length >= (cond.count ?? 1);
        break;

      case 'same_type':
        triggered = player.cardsPlayedThisTurn.filter(id => {
          const d = getCardDefinition(id);
          return d.type === def.type && id !== def.id;
        }).length >= (cond.count ?? 1);
        break;

      case 'spell_cast':
        triggered = player.cardsPlayedThisTurn.filter(id => {
          const d = getCardDefinition(id);
          return d.type === 'spell';
        }).length >= (cond.count ?? 1);
        break;
    }

    if (triggered) {
      resolveEffect(state, player, card, ability.effect);
      addLog(state, player.id, 'resonance_triggered', { cardName: def.name });
    }
  }
}

// Trigger abilities of a specific type for all units
function triggerAbilities(
  state: GameState,
  player: Player,
  trigger: 'start_turn' | 'end_turn' | 'attack' | 'death'
): void {
  for (const card of player.board) {
    resolveCardAbilities(state, player, card, trigger);
  }
}

// Resolve all abilities of a card with a specific trigger
function resolveCardAbilities(
  state: GameState,
  player: Player,
  card: CardInstance,
  trigger: string,
  targetId?: string
): void {
  const def = getCardDefinition(card.definitionId);
  if (!def.abilities) return;

  for (const ability of def.abilities) {
    if (ability.trigger === trigger) {
      resolveEffect(state, player, card, ability.effect, targetId);
    }
  }
}

// Resolve a single effect
function resolveEffect(
  state: GameState,
  player: Player,
  sourceCard: CardInstance,
  effect: CardEffect,
  targetId?: string
): void {
  switch (effect.type) {
    case 'damage': {
      const target = findTarget(state, effect.target, targetId);
      if (target) {
        dealDamage(state, sourceCard, target, effect.value ?? 0);
      }
      break;
    }

    case 'heal': {
      const target = findTarget(state, effect.target, targetId);
      if (target) {
        if ('currentHealth' in target) {
          // It's a unit (CardInstance)
          const unit = target as CardInstance;
          unit.currentHealth = Math.min(
            (unit.currentHealth ?? 0) + (effect.value ?? 0),
            unit.maxHealth ?? 0
          );
        } else if ('health' in target) {
          // It's a player
          const player = target as Player;
          player.health = Math.min(
            player.health + (effect.value ?? 0),
            player.maxHealth
          );
        }
      }
      break;
    }

    case 'draw': {
      for (let i = 0; i < (effect.value ?? 1); i++) {
        drawCard(player);
      }
      break;
    }

    case 'buff': {
      const target = findTarget(state, effect.target, targetId) as CardInstance | null;
      if (target && target.currentAttack !== undefined) {
        target.tempAttackBuff += effect.value ?? 0;
        target.tempHealthBuff += effect.value ?? 0;
        target.currentAttack += effect.value ?? 0;
        target.currentHealth = (target.currentHealth ?? 0) + (effect.value ?? 0);
        target.maxHealth = (target.maxHealth ?? 0) + (effect.value ?? 0);
      }
      break;
    }

    case 'destroy': {
      const target = findTarget(state, effect.target, targetId) as CardInstance | null;
      if (target) {
        destroyUnit(state, target);
      }
      break;
    }

    case 'summon': {
      if (effect.cardId && player.board.length < GAME_CONSTANTS.MAX_BOARD_SIZE) {
        const token = createCardInstance(effect.cardId);
        token.canAttack = false;
        player.board.push(token);
      }
      break;
    }

    case 'gain_mana': {
      player.mana = Math.min(player.mana + (effect.value ?? 0), player.maxMana);
      break;
    }
  }
}

// Find a target for an effect
function findTarget(
  state: GameState,
  targetType: string | undefined,
  targetId?: string
): Player | CardInstance | null {
  if (!targetType || targetType === 'none') return null;

  const player = getActivePlayer(state);
  const opponent = getOpponent(state);

  if (targetId) {
    // Find specific target
    for (const p of state.players) {
      if (p.id === targetId) return p;
      const unit = p.board.find(c => c.instanceId === targetId);
      if (unit) return unit;
    }
  }

  // Auto-target based on type
  switch (targetType) {
    case 'player':
      return opponent;
    case 'enemy_unit':
      return opponent.board[0] ?? null;
    case 'friendly_unit':
      return player.board[0] ?? null;
    default:
      return null;
  }
}

// Deal damage to a target
function dealDamage(
  state: GameState,
  source: CardInstance,
  target: Player | CardInstance,
  amount: number
): void {
  const sourceDef = getCardDefinition(source.definitionId);

  if ('currentHealth' in target) {
    // Target is a unit
    if (target.ward) {
      target.ward = false; // Ward absorbed the damage
      return;
    }

    target.currentHealth = (target.currentHealth ?? 0) - amount;

    // Check for deadly
    if (sourceDef.keywords?.includes('deadly') && amount > 0) {
      target.currentHealth = 0;
    }

    // Check for lifesteal
    if (sourceDef.keywords?.includes('lifesteal')) {
      const player = getActivePlayer(state);
      player.health = Math.min(player.health + amount, player.maxHealth);
    }

    // Check if unit dies
    if ((target.currentHealth ?? 0) <= 0) {
      destroyUnit(state, target);
    }
  } else {
    // Target is a player
    (target as Player).health -= amount;

    // Check for lifesteal
    if (sourceDef.keywords?.includes('lifesteal')) {
      const player = getActivePlayer(state);
      player.health = Math.min(player.health + amount, player.maxHealth);
    }
  }

  checkWinCondition(state);
}

// Destroy a unit
function destroyUnit(state: GameState, unit: CardInstance): void {
  for (const player of state.players) {
    const index = player.board.findIndex(c => c.instanceId === unit.instanceId);
    if (index !== -1) {
      const [destroyed] = player.board.splice(index, 1);
      player.graveyard.push(destroyed);

      // Trigger death abilities
      resolveCardAbilities(state, player, destroyed, 'death');

      const def = getCardDefinition(destroyed.definitionId);
      addLog(state, player.id, 'unit_destroyed', { cardName: def.name });
      break;
    }
  }
}

// Declare attackers
export function declareAttackers(state: GameState, attackerIds: string[]): GameState {
  const player = getActivePlayer(state);

  // Validate attackers
  for (const id of attackerIds) {
    const unit = player.board.find(c => c.instanceId === id);
    if (!unit) throw new Error('Unit not found');
    if (!unit.canAttack || unit.hasAttacked) throw new Error('Unit cannot attack');
  }

  state.declaredAttackers = attackerIds;
  state.phase = 'combat_declare_blockers';

  // Remove stealth from attacking units
  for (const id of attackerIds) {
    const unit = player.board.find(c => c.instanceId === id);
    if (unit) unit.stealth = false;
  }

  addLog(state, player.id, 'declare_attackers', { count: attackerIds.length });

  return state;
}

// Declare blockers
export function declareBlockers(
  state: GameState,
  blockerAssignments: Record<string, string>
): GameState {
  const opponent = getOpponent(state);
  const player = getActivePlayer(state);

  // Validate blockers
  for (const [attackerId, blockerId] of Object.entries(blockerAssignments)) {
    const blocker = opponent.board.find(c => c.instanceId === blockerId);
    if (!blocker) throw new Error('Blocker not found');

    // Can't block stealth units
    const attacker = player.board.find(c => c.instanceId === attackerId);
    if (attacker?.stealth) throw new Error('Cannot block stealth unit');
  }

  // Build combat pairs
  state.combatPairs = state.declaredAttackers.map(attackerId => ({
    attackerId,
    blockerId: blockerAssignments[attackerId],
    targetPlayerId: blockerAssignments[attackerId] ? undefined : opponent.id,
  }));

  state.phase = 'combat_resolve';

  addLog(state, opponent.id, 'declare_blockers', {
    assignments: Object.keys(blockerAssignments).length,
  });

  return resolveCombat(state);
}

// Resolve combat
function resolveCombat(state: GameState): GameState {
  const player = getActivePlayer(state);
  const opponent = getOpponent(state);

  for (const pair of state.combatPairs) {
    const attacker = player.board.find(c => c.instanceId === pair.attackerId);
    if (!attacker) continue;

    const attackerDef = getCardDefinition(attacker.definitionId);
    const attackPower = (attacker.currentAttack ?? 0) + attacker.tempAttackBuff;

    if (pair.blockerId) {
      // Combat with blocker
      const blocker = opponent.board.find(c => c.instanceId === pair.blockerId);
      if (!blocker) continue;

      const blockerPower = (blocker.currentAttack ?? 0) + blocker.tempAttackBuff;

      // Deal damage to each other
      dealDamage(state, attacker, blocker, attackPower);
      dealDamage(state, blocker, attacker, blockerPower);

      // Overwhelm - excess damage goes to player
      if (attackerDef.keywords?.includes('overwhelm')) {
        const excessDamage = attackPower - (blocker.currentHealth ?? 0);
        if (excessDamage > 0) {
          opponent.health -= excessDamage;
        }
      }
    } else {
      // Direct attack to player
      opponent.health -= attackPower;

      // Lifesteal
      if (attackerDef.keywords?.includes('lifesteal')) {
        player.health = Math.min(player.health + attackPower, player.maxHealth);
      }
    }

    attacker.hasAttacked = true;
    attacker.canAttack = false;

    // Trigger attack abilities
    resolveCardAbilities(state, player, attacker, 'attack');
  }

  // Clear combat state
  state.declaredAttackers = [];
  state.combatPairs = [];
  state.phase = 'main';

  checkWinCondition(state);

  addLog(state, player.id, 'combat_resolved');

  return state;
}

// Check win condition
function checkWinCondition(state: GameState): void {
  for (const player of state.players) {
    if (player.health <= 0) {
      const winner = state.players.find(p => p.id !== player.id)!;
      state.winnerId = winner.id;
      state.phase = 'game_over';
      addLog(state, winner.id, 'game_won');
    }
  }
}

// Handle mulligan
export function mulligan(
  state: GameState,
  playerId: string,
  indicesToReplace: number[]
): GameState {
  const player = state.players.find(p => p.id === playerId);
  if (!player) throw new Error('Player not found');

  // Put selected cards back in deck
  const cardsToReturn: CardInstance[] = [];
  for (const index of indicesToReplace.sort((a, b) => b - a)) {
    cardsToReturn.push(...player.hand.splice(index, 1));
  }

  // Shuffle them into deck
  player.deck.push(...cardsToReturn);
  shuffleArray(player.deck);

  // Draw new cards
  for (let i = 0; i < indicesToReplace.length; i++) {
    drawCard(player);
  }

  addLog(state, playerId, 'mulligan', { cardsReplaced: indicesToReplace.length });

  return state;
}

// Skip to main phase (after both players mulligan)
export function startGame(state: GameState): GameState {
  state.phase = 'main';
  return startTurn(state);
}

// Process a game action
export function processAction(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'play_card':
      return playCard(state, action.cardInstanceId!, action.targetId);

    case 'declare_attackers':
      return declareAttackers(state, action.attackerIds!);

    case 'declare_blockers':
      return declareBlockers(state, action.blockerAssignments!);

    case 'end_turn':
      return endTurn(state);

    case 'mulligan':
      return mulligan(state, action.playerId, action.mulliganIndices!);

    default:
      throw new Error(`Unknown action type: ${action.type}`);
  }
}

// Get valid actions for the active player
export function getValidActions(state: GameState): GameAction[] {
  const actions: GameAction[] = [];
  const player = getActivePlayer(state);

  if (state.phase === 'mulligan') {
    // Can mulligan any combination of cards
    actions.push({
      type: 'mulligan',
      playerId: player.id,
      mulliganIndices: [],
    });
    return actions;
  }

  if (state.phase === 'main') {
    // Can play cards from hand
    for (const card of player.hand) {
      const def = getCardDefinition(card.definitionId);
      const availableMana = def.type === 'spell'
        ? player.mana + player.spellMana
        : player.mana;

      if (def.cost <= availableMana) {
        if (def.type !== 'unit' || player.board.length < GAME_CONSTANTS.MAX_BOARD_SIZE) {
          actions.push({
            type: 'play_card',
            playerId: player.id,
            cardInstanceId: card.instanceId,
          });
        }
      }
    }

    // Can declare attackers
    const canAttack = player.board.filter(u => u.canAttack && !u.hasAttacked);
    if (canAttack.length > 0) {
      actions.push({
        type: 'declare_attackers',
        playerId: player.id,
        attackerIds: canAttack.map(u => u.instanceId),
      });
    }

    // Can end turn
    actions.push({
      type: 'end_turn',
      playerId: player.id,
    });
  }

  if (state.phase === 'combat_declare_blockers') {
    actions.push({
      type: 'declare_blockers',
      playerId: getOpponent(state).id,
      blockerAssignments: {},
    });
  }

  return actions;
}
