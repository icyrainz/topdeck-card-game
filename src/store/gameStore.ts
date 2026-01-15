import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Deck, GameState } from '../types/game';

export type Screen = 'menu' | 'deck-builder' | 'deck-select' | 'draft' | 'game' | 'donate';

interface GameStore {
  // Navigation
  currentScreen: Screen;
  setScreen: (screen: Screen) => void;

  // Decks
  decks: Deck[];
  selectedDeckId: string | null;
  addDeck: (deck: Deck) => void;
  updateDeck: (deck: Deck) => void;
  deleteDeck: (deckId: string) => void;
  selectDeck: (deckId: string | null) => void;

  // Game state
  currentGame: GameState | null;
  setCurrentGame: (game: GameState | null) => void;

  // Draft
  draftDeck: Deck | null;
  setDraftDeck: (deck: Deck | null) => void;
}

export const useGameStore = create<GameStore>()(
  persist(
    (set) => ({
      // Navigation
      currentScreen: 'menu',
      setScreen: (screen) => set({ currentScreen: screen }),

      // Decks
      decks: [],
      selectedDeckId: null,
      addDeck: (deck) => set((state) => ({ decks: [...state.decks, deck] })),
      updateDeck: (deck) => set((state) => ({
        decks: state.decks.map(d => d.id === deck.id ? deck : d),
      })),
      deleteDeck: (deckId) => set((state) => ({
        decks: state.decks.filter(d => d.id !== deckId),
        selectedDeckId: state.selectedDeckId === deckId ? null : state.selectedDeckId,
      })),
      selectDeck: (deckId) => set({ selectedDeckId: deckId }),

      // Game state
      currentGame: null,
      setCurrentGame: (game) => set({ currentGame: game }),

      // Draft
      draftDeck: null,
      setDraftDeck: (deck) => set({ draftDeck: deck }),
    }),
    {
      name: 'topdeck-storage',
      partialize: (state) => ({
        decks: state.decks,
        selectedDeckId: state.selectedDeckId,
      }),
    }
  )
);
