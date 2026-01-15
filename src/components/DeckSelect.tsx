import React from 'react';
import { useGameStore } from '../store/gameStore';
import { Deck } from '../types/game';
import { getCardDefinition } from '../data/cards';

interface DeckSelectProps {
  onSelectDeck: (deck: Deck) => void;
  onCancel: () => void;
}

// Starter decks for players who haven't built their own
const starterDecks: Deck[] = [
  {
    id: 'starter-fire',
    name: '🔥 Fire Aggro',
    format: 'constructed',
    cards: [
      'fire_ember_sprite', 'fire_ember_sprite', 'fire_ember_sprite',
      'fire_flame_imp', 'fire_flame_imp', 'fire_flame_imp',
      'fire_cindermage', 'fire_cindermage', 'fire_cindermage',
      'fire_pyroclast', 'fire_pyroclast',
      'fire_blazing_soldier', 'fire_blazing_soldier', 'fire_blazing_soldier',
      'fire_rage_elemental', 'fire_rage_elemental',
      'fire_volcano_hound', 'fire_volcano_hound',
      'fire_inferno_dancer', 'fire_inferno_dancer',
      'fire_burning_berserker', 'fire_burning_berserker',
      'fire_singe', 'fire_singe', 'fire_singe',
      'fire_flame_burst', 'fire_flame_burst', 'fire_flame_burst',
      'fire_ignite', 'fire_ignite',
      'fire_infernal_rage', 'fire_infernal_rage',
      'fire_magma_golem',
      'fire_flame_oracle',
      'fire_pyroblast', 'fire_pyroblast',
      'fire_lava_titan',
      'fire_phoenix_ascendant',
    ],
  },
  {
    id: 'starter-water',
    name: '💧 Water Control',
    format: 'constructed',
    cards: [
      'water_tide_caller', 'water_tide_caller', 'water_tide_caller',
      'water_coral_guardian', 'water_coral_guardian', 'water_coral_guardian',
      'water_river_spirit', 'water_river_spirit',
      'water_mist_walker', 'water_mist_walker', 'water_mist_walker',
      'water_wave_rider', 'water_wave_rider',
      'water_sea_serpent', 'water_sea_serpent',
      'water_ice_elemental', 'water_ice_elemental',
      'water_tidal_shaman', 'water_tidal_shaman',
      'water_frost_giant', 'water_frost_giant',
      'water_splash', 'water_splash', 'water_splash',
      'water_healing_rain', 'water_healing_rain',
      'water_freeze', 'water_freeze', 'water_freeze',
      'water_tidal_surge', 'water_tidal_surge',
      'water_ice_barrier',
      'water_ocean_oracle',
      'water_whirlpool', 'water_whirlpool',
      'water_hydra',
      'water_leviathan',
    ],
  },
  {
    id: 'starter-earth',
    name: '🪨 Earth Defense',
    format: 'constructed',
    cards: [
      'earth_stone_soldier', 'earth_stone_soldier', 'earth_stone_soldier',
      'earth_clay_golem', 'earth_clay_golem', 'earth_clay_golem',
      'earth_rock_elemental', 'earth_rock_elemental',
      'earth_iron_defender', 'earth_iron_defender', 'earth_iron_defender',
      'earth_mountain_troll', 'earth_mountain_troll',
      'earth_granite_guardian', 'earth_granite_guardian',
      'earth_boulder_beast', 'earth_boulder_beast',
      'earth_crystal_protector', 'earth_crystal_protector',
      'earth_gemstone_giant', 'earth_gemstone_giant',
      'earth_fortify', 'earth_fortify', 'earth_fortify',
      'earth_stone_skin', 'earth_stone_skin',
      'earth_boulder_toss', 'earth_boulder_toss', 'earth_boulder_toss',
      'earth_mountain_might', 'earth_mountain_might',
      'earth_living_mountain',
      'earth_stone_king',
      'earth_ancient_golem',
      'earth_tectonic_shift',
      'earth_world_turtle',
    ],
  },
];

export const DeckSelect: React.FC<DeckSelectProps> = ({ onSelectDeck, onCancel }) => {
  const { decks } = useGameStore();

  const allDecks = [...starterDecks, ...decks];

  // Get deck stats
  const getDeckStats = (deck: Deck) => {
    let totalCost = 0;
    const factions = new Set<string>();

    for (const cardId of deck.cards) {
      try {
        const def = getCardDefinition(cardId);
        totalCost += def.cost;
        factions.add(def.faction);
      } catch {
        // Skip invalid cards
      }
    }

    return {
      avgCost: (totalCost / deck.cards.length).toFixed(1),
      factionCount: factions.size,
    };
  };

  return (
    <div className="menu-screen">
      <h1>Select Your Deck</h1>
      <p style={{ color: 'var(--text-secondary)' }}>
        Choose a deck to battle with
      </p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
        gap: '16px',
        maxWidth: '800px',
        padding: '20px',
      }}>
        {allDecks.map(deck => {
          const stats = getDeckStats(deck);
          const isStarter = starterDecks.some(s => s.id === deck.id);

          return (
            <button
              key={deck.id}
              onClick={() => onSelectDeck(deck)}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                padding: '16px',
                background: 'var(--bg-card)',
                border: isStarter ? '2px solid var(--text-secondary)' : '2px solid transparent',
                borderRadius: '12px',
                textAlign: 'left',
              }}
            >
              <span style={{ fontSize: '18px', fontWeight: 'bold' }}>
                {deck.name}
              </span>

              <span style={{ color: 'var(--text-secondary)', fontSize: '12px', marginTop: '4px' }}>
                {deck.cards.length} cards • Avg cost: {stats.avgCost}
              </span>

              {isStarter && (
                <span style={{
                  marginTop: '8px',
                  padding: '2px 8px',
                  background: 'var(--bg-hover)',
                  borderRadius: '4px',
                  fontSize: '10px',
                  color: 'var(--text-secondary)',
                }}>
                  STARTER DECK
                </span>
              )}

              {!isStarter && (
                <span style={{
                  marginTop: '8px',
                  padding: '2px 8px',
                  background: 'var(--gold)',
                  color: 'black',
                  borderRadius: '4px',
                  fontSize: '10px',
                }}>
                  CUSTOM
                </span>
              )}
            </button>
          );
        })}
      </div>

      <button onClick={onCancel} style={{ marginTop: '20px' }}>
        ← Back to Menu
      </button>
    </div>
  );
};

export default DeckSelect;
