import { create } from 'zustand';

interface AppState {
  theme: 'light';
  setTheme: (theme: 'light') => void;
}

export const useAppStore = create<AppState>((set) => ({
  theme: 'light',
  setTheme: (theme) => set({ theme }),
}));

