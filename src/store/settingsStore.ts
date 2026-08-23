import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DimensionUnit } from '../types';

interface SettingsState {
  groqApiKey: string;
  persistentStorageGranted: boolean;
  preferredUnit: DimensionUnit;
  setGroqApiKey: (value: string) => void;
  setPersistentStorageGranted: (value: boolean) => void;
  setPreferredUnit: (value: DimensionUnit) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      groqApiKey: import.meta.env.VITE_GROQ_API_KEY ?? '',
      persistentStorageGranted: false,
      preferredUnit: 'ft',
      setGroqApiKey: (groqApiKey) => set({ groqApiKey }),
      setPersistentStorageGranted: (persistentStorageGranted) => set({ persistentStorageGranted }),
      setPreferredUnit: (preferredUnit) => set({ preferredUnit }),
    }),
    {
      name: 'studiocalc-settings',
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<SettingsState>;
        return {
          ...currentState,
          ...persisted,
          groqApiKey: persisted.groqApiKey?.trim() || currentState.groqApiKey,
        };
      },
    },
  ),
);
