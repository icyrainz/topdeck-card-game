# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Topdeck** is a browser-based strategic card game inspired by MTG, Hearthstone, Runeterra, and Eternal. Built with React + TypeScript + Vite.

## Commands

```bash
npm install          # Install dependencies
npm run dev          # Start development server (localhost:5173)
npm run build        # Type-check and build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

## Architecture

### Core Game Engine (`src/game/`)
- **engine.ts**: Pure functions for game state manipulation (turns, mana, combat, card effects). All game logic is deterministic and side-effect free. Key functions:
  - `createGame()` - Initialize a new game
  - `playCard()` - Play a card from hand
  - `declareAttackers()` / `declareBlockers()` - Combat system
  - `endTurn()` - Turn progression with spell mana banking
  - `processAction()` - Generic action dispatcher

- **bot.ts**: AI opponent logic. Uses simple heuristics (play expensive cards first, attack with high-attack units). `botTakeTurn()` handles full AI turn.

### Game Types (`src/types/game.ts`)
Central type definitions. Key types:
- `GameState` - Complete game state (players, board, phase, combat)
- `CardDefinition` - Static card data (cost, stats, abilities)
- `CardInstance` - Runtime card state (current health, buffs)
- `Player` - Player state (health, mana, zones)
- `CardAbility` / `CardEffect` - Ability system with triggers

### Card Data (`src/data/cards/`)
~100 cards across 6 factions:
- **Fire**: Aggressive, direct damage, Quick keyword
- **Water**: Control, card draw, healing, Lifesteal
- **Earth**: Tanky, Taunt, buffs, high health
- **Air**: Evasive, Quick, Stealth, spell synergy
- **Shadow**: Destruction, Deadly, death triggers, self-damage costs
- **Neutral**: Faction-agnostic utility cards

Each faction file exports a `CardDefinition[]`. Cards are looked up via `getCardDefinition(id)`.

### Mana System
- Auto-increment: +1 max mana per turn (cap 10)
- Spell Mana: Unused mana banks for spells (max 3)
- No land cards - consistent resource progression

### Keywords
- `quick` - Can attack immediately when played
- `ward` - Blocks first spell/ability targeting it
- `lifesteal` - Heals player for damage dealt
- `overwhelm` - Excess damage hits opponent when blocked
- `deadly` - Destroys any unit it damages
- `stealth` - Can't be targeted until it attacks
- `taunt` - Must be attacked first
- `resonance` - Triggers bonus effect when condition is met

### Resonance Mechanic
Cards with Resonance get bonus effects when conditions are met (e.g., "If you played another Fire card this turn"). Defined in `CardAbility.resonanceCondition`.

### State Management (`src/store/gameStore.ts`)
Zustand store with persistence. Manages:
- Navigation (screens)
- Saved decks
- Current game state
- Draft deck

### Components (`src/components/`)
- **Card.tsx**: Card rendering with faction colors, stats, keywords
- **GameBoard.tsx**: Main game UI, handles player actions
- **DeckBuilder.tsx**: Constructed deck builder with filters
- **DraftMode.tsx**: Draft mode (pick 1 of 3 cards, 30 times)
- **DeckSelect.tsx**: Deck selection with starter decks
- **MainMenu.tsx** / **DonateScreen.tsx**: UI screens

## Game Constants (`GAME_CONSTANTS`)
- Starting health: 25
- Starting hand: 5 cards
- Max hand: 10, Max board: 6
- Max mana: 10, Max spell mana: 3
- Constructed deck: 40 cards, Draft: 30 cards
- Max copies: 3 (1 for legendary)

## Adding New Cards

1. Add to appropriate faction file in `src/data/cards/`
2. Follow the `CardDefinition` interface
3. Use existing keywords or add new ones to `types/game.ts`
4. For abilities, use trigger types: `play`, `attack`, `death`, `start_turn`, `end_turn`, `resonance`

## Combat Flow
1. `declareAttackers()` - Active player selects attackers
2. `declareBlockers()` - Defender assigns blockers
3. Combat resolves: damage dealt simultaneously, keywords applied
4. Dead units go to graveyard, death triggers fire
