# Game Mechanics Specification

## Mana System

- **Auto-increment**: +1 max mana per turn (cap 10)
- **Spell Mana**: Unused mana (up to 3) banks for spells only
- **No land cards**: Consistent resource progression like Hearthstone/Runeterra

## Keywords

| Keyword | Effect |
|---------|--------|
| `quick` | Can attack immediately when played |
| `ward` | Blocks first spell/ability targeting it |
| `lifesteal` | Heals player for damage dealt |
| `overwhelm` | Excess damage hits opponent when blocked |
| `deadly` | Destroys any unit it damages |
| `stealth` | Can't be targeted until it attacks |
| `taunt` | Must be attacked first |
| `resonance` | Triggers bonus effect when condition is met |

## Resonance Mechanic

Cards with Resonance get bonus effects when conditions are met:
- Example: "If you played another Fire card this turn"
- Defined in `CardAbility.resonanceCondition`
- Encourages faction synergy and strategic sequencing

## Combat Flow

1. **Declare Attackers** - Active player selects which units attack
2. **Declare Blockers** - Defender assigns blockers to attackers
3. **Combat Resolution** - Damage dealt simultaneously, keywords applied
4. **Cleanup** - Dead units go to graveyard, death triggers fire

## Game Constants

| Constant | Value |
|----------|-------|
| Starting health | 25 |
| Starting hand | 5 cards |
| Max hand size | 10 |
| Max board size | 6 units |
| Max mana | 10 |
| Max spell mana | 3 |
| Constructed deck | 40 cards |
| Draft deck | 30 cards |
| Max copies per card | 3 (1 for legendary) |

## Game Modes

### Constructed
- Build a 40-card deck from your collection
- Max 3 copies of any card (1 for legendary)
- Starter decks provided for new players

### Draft/Limited
- Pick 1 of 3 cards, 30 times
- Build deck from drafted cards only
- Tests adaptability and card evaluation skills
