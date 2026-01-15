import { useCallback } from 'react';
import { useGameStore } from './store/gameStore';
import { MainMenu } from './components/MainMenu';
import { DeckBuilder } from './components/DeckBuilder';
import { DeckSelect } from './components/DeckSelect';
import { DraftMode } from './components/DraftMode';
import { GameBoard } from './components/GameBoard';
import { DonateScreen } from './components/DonateScreen';
import { createGame, startGame, getActivePlayer } from './game/engine';
import { botTakeTurn, createBotDeck } from './game/bot';
import { Deck, GameState } from './types/game';

const PLAYER_ID = 'player-1';
const BOT_ID = 'bot-1';

function App() {
  const {
    currentScreen,
    setScreen,
    currentGame,
    setCurrentGame,
    addDeck,
    setDraftDeck,
  } = useGameStore();

  // Start a game with the given deck
  const startGameWithDeck = useCallback((playerDeck: Deck) => {
    const botDeck = createBotDeck();

    let game = createGame(
      { id: PLAYER_ID, name: 'You', deckCardIds: playerDeck.cards },
      { id: BOT_ID, name: 'Bot', deckCardIds: botDeck }
    );

    // Skip mulligan for simplicity and start the game
    game = startGame(game);

    setCurrentGame(game);
    setScreen('game');
  }, [setCurrentGame, setScreen]);

  // Handle game state changes and bot turns
  const handleGameStateChange = useCallback((newState: GameState) => {
    setCurrentGame(newState);

    // Check if it's the bot's turn
    if (newState.phase !== 'game_over') {
      const activePlayer = getActivePlayer(newState);
      if (activePlayer.id === BOT_ID) {
        // Add a small delay for better UX
        setTimeout(() => {
          const afterBotTurn = botTakeTurn(newState);
          setCurrentGame(afterBotTurn);
        }, 800);
      }
    }
  }, [setCurrentGame]);

  // Handle deck selection
  const handleDeckSelect = useCallback((deck: Deck) => {
    startGameWithDeck(deck);
  }, [startGameWithDeck]);

  // Handle draft completion
  const handleDraftComplete = useCallback((deck: Deck) => {
    setDraftDeck(deck);
    startGameWithDeck(deck);
  }, [setDraftDeck, startGameWithDeck]);

  // Handle deck save
  const handleDeckSave = useCallback((deck: Deck) => {
    addDeck(deck);
    setScreen('menu');
  }, [addDeck, setScreen]);

  // Exit game
  const handleExitGame = useCallback(() => {
    setCurrentGame(null);
    setDraftDeck(null);
    setScreen('menu');
  }, [setCurrentGame, setDraftDeck, setScreen]);

  // Render current screen
  switch (currentScreen) {
    case 'menu':
      return <MainMenu />;

    case 'deck-builder':
      return (
        <DeckBuilder
          onSaveDeck={handleDeckSave}
          onCancel={() => setScreen('menu')}
        />
      );

    case 'deck-select':
      return (
        <DeckSelect
          onSelectDeck={handleDeckSelect}
          onCancel={() => setScreen('menu')}
        />
      );

    case 'draft':
      return (
        <DraftMode
          onComplete={handleDraftComplete}
          onCancel={() => setScreen('menu')}
        />
      );

    case 'game':
      if (!currentGame) {
        setScreen('menu');
        return null;
      }
      return (
        <GameBoard
          gameState={currentGame}
          playerId={PLAYER_ID}
          onGameStateChange={handleGameStateChange}
          onExit={handleExitGame}
        />
      );

    case 'donate':
      return <DonateScreen onBack={() => setScreen('menu')} />;

    default:
      return <MainMenu />;
  }
}

export default App;
