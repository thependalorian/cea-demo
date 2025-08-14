import { create } from 'zustand';

interface UIState {
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  closeSidebar: () => void;
  openSidebar: () => void;
  
  isLoading: boolean;
  setLoading: (isLoading: boolean) => void;
  
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  
  activePage: string;
  setActivePage: (page: string) => void;
}

export const useUIStore = create<UIState>((set) => ({
  isSidebarOpen: true,
  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  closeSidebar: () => set({ isSidebarOpen: false }),
  openSidebar: () => set({ isSidebarOpen: true }),
  
  isLoading: false,
  setLoading: (isLoading) => set({ isLoading }),
  
  isDarkMode: false,
  toggleDarkMode: () => set((_state) => ({ isDarkMode: false })),
  
  activePage: 'dashboard',
  setActivePage: (page) => set({ activePage: page }),
}));