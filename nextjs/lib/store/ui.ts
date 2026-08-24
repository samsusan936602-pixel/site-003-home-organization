import { create } from 'zustand';

export interface ToastMessage {
  id: number;
  title: string;
  description?: string;
  tone?: 'success' | 'info' | 'error';
}

interface UIState {
  cartOpen: boolean;
  cookiePanelOpen: boolean;
  toasts: ToastMessage[];
  setCart: (open: boolean) => void;
  setCookiePanelOpen: (open: boolean) => void;
  showToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: number) => void;
}

let toastId = 0;

export const useUI = create<UIState>((set) => ({
  cartOpen: false,
  cookiePanelOpen: false,
  toasts: [],
  setCart: (cartOpen) => set({ cartOpen }),
  setCookiePanelOpen: (cookiePanelOpen) => set({ cookiePanelOpen }),
  showToast: (toast) => set((state) => ({
    toasts: [...state.toasts.slice(-2), { ...toast, id: ++toastId }],
  })),
  dismissToast: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
}));
