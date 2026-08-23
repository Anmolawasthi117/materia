import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DimensionUnit } from '../types';

interface SettingsState {
  persistentStorageGranted: boolean;
  preferredUnit: DimensionUnit;
  setPersistentStorageGranted: (value: boolean) => void;
  setPreferredUnit: (value: DimensionUnit) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      persistentStorageGranted: false,
      preferredUnit: 'ft',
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
        };
      },
    },
  ),
);
