import { create } from 'zustand';
import { type AppState, type AppActions, type StageSyncStore, type Timer, type Message } from './types';

const defaultTimer: Timer = {
  id: crypto.randomUUID(),
  title: "Welcome!",
  durationMs: 5 * 60 * 1000,
  type: 'countdown',
  wrapUpMs: 60 * 1000,
  isOverrunAllowed: true,
};

const defaultMessage: Message = {
    id: crypto.randomUUID(),
    text: "Please stand by",
    color: 'amber',
    isBold: true,
    isUppercase: true,
}

const initialState: AppState = {
  rundown: [defaultTimer],
  messages: [defaultMessage],
  activeTimerIndex: 0,
  timerStatus: {
    state: 'idle',
    startTime: 0,
    pauseTime: 0,
    accumulatedMs: 0,
  },
  isBlackout: false,
  isMuted: false,
  activeMessageId: null,
  flashMessageId: null,
  isHydrated: false,
  _timerInterval: null,
};

export const useStore = create<StageSyncStore>((set, get) => ({
  ...initialState,

  start: () => {
    const { timerStatus, _timerInterval, _updateTimer, activeTimerIndex, rundown } = get();
    if (_timerInterval) return;
    if (activeTimerIndex >= rundown.length) return;

    const now = Date.now();
    const newStartTime = timerStatus.state === 'paused' ? now - timerStatus.accumulatedMs : now;

    set({
      timerStatus: {
        ...timerStatus,
        state: 'running',
        startTime: newStartTime,
      },
    });

    const interval = setInterval(_updateTimer, 100);
    get()._setTimerInterval(interval);
  },

  pause: () => {
    const { timerStatus, _clearTimerInterval } = get();
    if (timerStatus.state !== 'running') return;
    _clearTimerInterval();
    set({
      timerStatus: {
        ...timerStatus,
        state: 'paused',
        pauseTime: Date.now(),
        accumulatedMs: Date.now() - timerStatus.startTime,
      },
    });
  },

  stop: () => {
    get()._clearTimerInterval();
    set({
      timerStatus: {
        state: 'idle',
        startTime: 0,
        pauseTime: 0,
        accumulatedMs: 0,
      },
    });
  },

  next: () => {
    const { activeTimerIndex, rundown } = get();
    if (activeTimerIndex < rundown.length - 1) {
      get().jumpTo(activeTimerIndex + 1);
    }
  },

  previous: () => {
    const { activeTimerIndex } = get();
    if (activeTimerIndex > 0) {
      get().jumpTo(activeTimerIndex - 1);
    }
  },

  jumpTo: (index: number) => {
    const { rundown } = get();
    if (index >= 0 && index < rundown.length) {
      get().stop();
      set({ activeTimerIndex: index });
    }
  },

  addTimer: (timer) => set(state => ({ rundown: [...state.rundown, { ...timer, id: crypto.randomUUID() }] })),
  updateTimer: (timer) => set(state => ({ rundown: state.rundown.map(t => t.id === timer.id ? timer : t) })),
  removeTimer: (id) => set(state => ({ rundown: state.rundown.filter(t => t.id !== id) })),
  setRundown: (rundown) => set({ rundown }),

  importRundown: (data: string) => {
      try {
          const parsed = JSON.parse(data);
          if (Array.isArray(parsed)) {
              // Add basic validation here if needed
              get().setRundown(parsed as Timer[]);
              get().jumpTo(0);
              return true;
          }
          return false;
      } catch (e) {
          console.error("Failed to import rundown", e);
          return false;
      }
  },

  addMessage: (message) => set(state => ({ messages: [...state.messages, { ...message, id: crypto.randomUUID() }] })),
  updateMessage: (message) => set(state => ({ messages: state.messages.map(m => m.id === message.id ? message : m) })),
  removeMessage: (id) => set(state => ({ messages: state.messages.filter(m => m.id !== id) })),
  sendMessage: (id) => set({ activeMessageId: id }),
  
  flash: (id) => {
    set({ flashMessageId: id, activeMessageId: null });
    setTimeout(() => set({ flashMessageId: null }), 3000); // Flash for 3 seconds
  },

  setBlackout: (isBlackout) => set({ isBlackout }),
  setMuted: (isMuted) => set({ isMuted }),

  setHydrated: (hydrated) => set({ isHydrated: hydrated }),
  _updateTimer: () => {
    const { timerStatus, rundown, activeTimerIndex } = get();
    if (timerStatus.state !== 'running') return;
    const activeTimer = rundown[activeTimerIndex];
    if (!activeTimer) return;

    if (activeTimer.type === 'countdown') {
        const elapsed = Date.now() - timerStatus.startTime;
        if (elapsed >= activeTimer.durationMs && !activeTimer.isOverrunAllowed) {
            get().stop();
            set({ timerStatus: { ...timerStatus, state: 'finished' }});
        }
    }
    // This empty set call just forces a re-render
    set({});
  },
  _clearTimerInterval: () => {
    const { _timerInterval } = get();
    if (_timerInterval) {
      clearInterval(_timerInterval);
      set({ _timerInterval: null });
    }
  },
  _setTimerInterval: (interval) => set({ _timerInterval: interval }),
}));
