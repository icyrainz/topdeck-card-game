import React from 'react';

interface DonateScreenProps {
  onBack: () => void;
}

export const DonateScreen: React.FC<DonateScreenProps> = ({ onBack }) => {
  return (
    <div className="menu-screen">
      <h1>❤️ Support Topdeck</h1>

      <p style={{
        color: 'var(--text-secondary)',
        textAlign: 'center',
        maxWidth: '500px',
        marginBottom: '24px',
      }}>
        Topdeck is free to play with no pay-to-win mechanics. All cards are available to everyone!
        <br /><br />
        If you enjoy the game, consider supporting development through a donation.
        Your support helps us create new cards, features, and keep the servers running.
      </p>

      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        maxWidth: '400px',
        width: '100%',
      }}>
        {/* Ko-fi style button */}
        <a
          href="https://ko-fi.com/topdeck"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            padding: '16px 24px',
            background: '#FF5E5B',
            color: 'white',
            borderRadius: '8px',
            textDecoration: 'none',
            fontWeight: 'bold',
            fontSize: '18px',
          }}
        >
          ☕ Buy me a coffee
        </a>

        {/* GitHub Sponsors style */}
        <a
          href="https://github.com/sponsors/topdeck"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            padding: '16px 24px',
            background: '#21262d',
            color: 'white',
            borderRadius: '8px',
            textDecoration: 'none',
            fontWeight: 'bold',
            fontSize: '18px',
            border: '1px solid #30363d',
          }}
        >
          💜 Sponsor on GitHub
        </a>

        {/* PayPal style */}
        <a
          href="https://paypal.me/topdeck"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            padding: '16px 24px',
            background: '#003087',
            color: 'white',
            borderRadius: '8px',
            textDecoration: 'none',
            fontWeight: 'bold',
            fontSize: '18px',
          }}
        >
          💳 Donate via PayPal
        </a>
      </div>

      <div style={{
        marginTop: '40px',
        padding: '20px',
        background: 'var(--bg-card)',
        borderRadius: '12px',
        maxWidth: '500px',
      }}>
        <h3 style={{ marginBottom: '12px' }}>🎁 Supporter Perks</h3>
        <ul style={{
          color: 'var(--text-secondary)',
          paddingLeft: '20px',
          lineHeight: '1.8',
        }}>
          <li>Exclusive "Supporter" badge (coming soon)</li>
          <li>Early access to new card previews</li>
          <li>Vote on future card designs</li>
          <li>Special card back designs (coming soon)</li>
          <li>Our eternal gratitude! 💖</li>
        </ul>
      </div>

      <div style={{
        marginTop: '24px',
        padding: '16px',
        background: 'rgba(255, 215, 0, 0.1)',
        border: '1px solid var(--gold)',
        borderRadius: '8px',
        maxWidth: '500px',
        textAlign: 'center',
      }}>
        <p style={{ color: 'var(--gold)', marginBottom: '8px' }}>
          🌟 No donation? No problem!
        </p>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
          You can also support us by sharing the game with friends,
          reporting bugs, or giving feedback!
        </p>
      </div>

      <button onClick={onBack} style={{ marginTop: '24px' }}>
        ← Back to Menu
      </button>
    </div>
  );
};

export default DonateScreen;
