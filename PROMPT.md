# Topdeck - Development Instructions

## Vision

Build a browser-based strategic card game inspired by MTG, Hearthstone, Runeterra, and Eternal. The game balances luck and strategy, rewarding skillful play while maintaining exciting variance.

## Current Priorities

1. **Polish UI/UX** - Make combat feedback clear and satisfying
2. **Deployable to Vercel** - Build must succeed for production deployment
3. **Bot AI improvements** - Make AI feel challenging but fair

## Game Modes

- **Constructed**: Build 40-card decks, play vs bot
- **Draft/Limited**: Pick 1 of 3, 30 times, play with drafted deck
- **Multiplayer**: Future goal (not current priority)

## Monetization

- Donation-based (no subscription)
- Free to play, all content accessible

## Development Guidelines

- Keep build passing at all times
- Test changes before committing
- Reference `specs/` for detailed technical requirements
- Ask questions in `QUESTIONS.md` if anything is unclear

## Reference Documents

- `specs/game-mechanics.md` - Mana, combat, keywords
- `specs/card-system.md` - Factions, card types, balance
- `specs/architecture.md` - Code structure, components
- `CLAUDE.md` - Quick reference for Claude Code
- `@fix_plan.md` - Current prioritized task list
