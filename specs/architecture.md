# Technical Architecture Specification

## Tech Stack

- **Framework**: React + TypeScript
- **Build Tool**: Vite
- **State Management**: Zustand with persistence
- **Deployment**: Vercel

## Directory Structure

```
src/
├── game/           # Core game engine (pure functions)
│   ├── engine.ts   # Game state manipulation
│   └── bot.ts      # AI opponent logic
├── types/          # TypeScript definitions
│   └── game.ts     # Central type definitions
├── data/           # Static data
│   └── cards/      # Card definitions by faction
├── store/          # Zustand state management
│   └── gameStore.ts
└── components/     # React UI components
    ├── Card.tsx
    ├── GameBoard.tsx
    ├── DeckBuilder.tsx
    ├── DraftMode.tsx
    └── ...
```

## Core Engine (`src/game/engine.ts`)

Pure functions for game state manipulation. All game logic is deterministic and side-effect free.

### Key Functions

| Function | Purpose |
|----------|---------|
| `createGame()` | Initialize a new game state |
| `playCard()` | Play a card from hand to board |
| `declareAttackers()` | Select units to attack |
| `declareBlockers()` | Assign blockers to attackers |
| `endTurn()` | Progress turn, bank spell mana |
| `processAction()` | Generic action dispatcher |

## Bot AI (`src/game/bot.ts`)

Simple heuristic-based AI:
- Plays most expensive affordable cards first
- Attacks with high-attack units
- `botTakeTurn()` handles full AI turn sequence

## State Management (`src/store/gameStore.ts`)

Zustand store manages:
- Current screen/navigation
- Saved decks (persisted)
- Active game state
- Draft deck state

## Key Types (`src/types/game.ts`)

| Type | Description |
|------|-------------|
| `GameState` | Complete game state (players, board, phase, combat) |
| `CardDefinition` | Static card data (cost, stats, abilities) |
| `CardInstance` | Runtime card state (current health, buffs, instance ID) |
| `Player` | Player state (health, mana, hand, board, deck, graveyard) |
| `CardAbility` | Ability definition with trigger and effect |

## Component Responsibilities

| Component | Role |
|-----------|------|
| `Card.tsx` | Card rendering with faction colors, stats, keywords |
| `GameBoard.tsx` | Main game UI, handles all player actions |
| `DeckBuilder.tsx` | Constructed deck builder with filters |
| `DraftMode.tsx` | Draft mode UI (pick 1 of 3) |
| `DeckSelect.tsx` | Deck selection with starter decks |

## Commands

```bash
npm install          # Install dependencies
npm run dev          # Start dev server (localhost:5173)
npm run build        # Type-check and build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint
```
