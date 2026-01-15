# Card System Specification

## Card Types

- **Unit**: Creatures that attack and block (have attack/health stats)
- **Spell**: One-time effects, can use spell mana

## Factions

### Fire
- **Theme**: Aggressive, fast, burn
- **Strengths**: Direct damage, Quick keyword, high attack
- **Weakness**: Low health, limited card draw
- **Playstyle**: Rush opponent down before they stabilize

### Water
- **Theme**: Control, sustain, wisdom
- **Strengths**: Card draw, healing, Lifesteal
- **Weakness**: Lower tempo, expensive cards
- **Playstyle**: Outlast opponents, grind for value

### Earth
- **Theme**: Defensive, resilient, growth
- **Strengths**: Taunt, high health, buffs
- **Weakness**: Low attack, slow
- **Playstyle**: Build impenetrable board, win through attrition

### Air
- **Theme**: Evasive, tricky, spell-focused
- **Strengths**: Quick, Stealth, spell synergy
- **Weakness**: Fragile units
- **Playstyle**: Evasion and tempo, spell combos

### Shadow
- **Theme**: Death, destruction, sacrifice
- **Strengths**: Deadly, removal, death triggers
- **Weakness**: Self-damage costs, risky plays
- **Playstyle**: Control through destruction, leverage graveyard

### Neutral
- **Theme**: Versatile utility
- **Role**: Faction-agnostic cards that fill gaps in any deck

## Card Definition Structure

```typescript
interface CardDefinition {
  id: string;
  name: string;
  cost: number;
  type: 'unit' | 'spell';
  faction: Faction;
  attack?: number;      // Units only
  health?: number;      // Units only
  keywords?: Keyword[];
  abilities?: CardAbility[];
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary';
  text?: string;        // Card text/flavor
}
```

## Ability Triggers

| Trigger | When it fires |
|---------|---------------|
| `play` | When card is played from hand |
| `attack` | When unit attacks |
| `death` | When unit dies |
| `start_turn` | At start of your turn |
| `end_turn` | At end of your turn |
| `resonance` | When resonance condition is met |

## Adding New Cards

1. Add to appropriate faction file in `src/data/cards/`
2. Follow the `CardDefinition` interface
3. Use existing keywords or add new ones to `types/game.ts`
4. For abilities, specify trigger type and effect

## Balance Guidelines

- 1 mana: ~1/1 or 1/2 stats, simple effect
- 2 mana: ~2/2 or 2/3 stats, minor ability
- 3 mana: ~3/3 stats, meaningful ability
- 4+ mana: Scale stats and abilities accordingly
- Keywords add ~0.5-1 mana worth of value
