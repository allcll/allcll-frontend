import type { ReactNode } from 'react';
import { create } from 'zustand';

export interface IToastMessage {
  id: number;
  message: ReactNode;
  tag?: string;
}

interface IUseToastNotification {
  isActivated: boolean;
  messages: IToastMessage[];
  addToast: (message: ReactNode, tag?: string) => void;
  clearToast: (filter: number | string) => void;
}

let toastId = 0;

const useToastNotification = create<IUseToastNotification>((set, get) => ({
  isActivated: false,
  messages: [],
  addToast: (message, tag) => {
    const toast = { id: toastId++, message, tag };

    set(state => ({ messages: [...state.messages, toast] }));
    if (tag) {
      setTimeout(() => {
        get().clearToast(toast.id);
      }, 3000);
    }
  },
  clearToast: filter =>
    set(state => {
      if (typeof filter === 'number') {
        state.messages = state.messages.filter(m => m.id !== filter);
      } else {
        state.messages = state.messages.filter(m => m.tag !== filter);
      }

      return { messages: state.messages };
    }),
}));

export default useToastNotification;
