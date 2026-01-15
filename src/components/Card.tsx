import React from 'react';
import { CardDefinition, CardInstance, Faction } from '../types/game';
import { getCardDefinition } from '../data/cards';

interface CardProps {
  card: CardInstance | CardDefinition;
  onClick?: () => void;
  selected?: boolean;
  playable?: boolean;
  small?: boolean;
}

// Faction emoji icons
const factionIcons: Record<Faction, string> = {
  fire: '🔥',
  water: '💧',
  earth: '🪨',
  air: '💨',
  shadow: '🌑',
};

export const Card: React.FC<CardProps> = ({
  card,
  onClick,
  selected = false,
  playable = false,
  small = false,
}) => {
  // Get the definition - either from the card itself or from the instance
  const def: CardDefinition = 'definitionId' in card
    ? getCardDefinition(card.definitionId)
    : card;

  const instance = 'definitionId' in card ? card : null;

  // Current stats (may differ from base for instances)
  const attack = instance?.currentAttack ?? def.attack;
  const health = instance?.currentHealth ?? def.health;
  const maxHealth = instance?.maxHealth ?? def.health;

  // Damage indicator
  const isDamaged = health !== undefined && maxHealth !== undefined && health < maxHealth;

  const classNames = [
    'card',
    def.faction,
    def.rarity,
    selected && 'selected',
    playable && 'playable',
    small && 'small',
  ].filter(Boolean).join(' ');

  return (
    <div className={classNames} onClick={onClick}>
      <div className="card-cost">{def.cost}</div>

      <div className="card-art">
        {factionIcons[def.faction]}
      </div>

      <div className="card-name">{def.name}</div>

      <div className="card-text">{def.text}</div>

      {def.type === 'unit' && (
        <div className="card-stats">
          <span className="card-attack">{attack}</span>
          <span className="card-health" style={{ color: isDamaged ? '#ff6b6b' : undefined }}>
            {health}
          </span>
        </div>
      )}

      {/* Keywords badges */}
      {def.keywords && def.keywords.length > 0 && (
        <div style={{
          position: 'absolute',
          bottom: def.type === 'unit' ? '28px' : '4px',
          left: '4px',
          display: 'flex',
          gap: '2px',
          flexWrap: 'wrap',
        }}>
          {def.keywords.slice(0, 3).map(kw => (
            <span
              key={kw}
              style={{
                fontSize: '7px',
                background: 'rgba(255,255,255,0.2)',
                padding: '1px 3px',
                borderRadius: '2px',
              }}
            >
              {kw}
            </span>
          ))}
        </div>
      )}

      {/* Ward indicator */}
      {instance?.ward && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          fontSize: '32px',
          opacity: 0.3,
        }}>
          🛡️
        </div>
      )}

      {/* Stealth indicator */}
      {instance?.stealth && (
        <div style={{
          position: 'absolute',
          top: '4px',
          right: '4px',
          fontSize: '12px',
        }}>
          👁️‍🗨️
        </div>
      )}
    </div>
  );
};

export default Card;
