

export interface Timer {
  id: string;
  title: string;
  durationMs: number;
  type: 'countdown' | 'countup' | 'timeOfDay';
  wrapUpMs: number;
  isOverrunAllowed: boolean;
}

export interface Message {
  id: string;
  text: string;
  color: 'green' | 'amber' | 'red';
  isBold: boolean;
  isUppercase: boolean;
}

export interface TimerStatus {
  state: 'idle' | 'running' | 'paused' | 'finished';
  startTime: number; // timestamp
  pauseTime: number; // timestamp
  accumulatedMs: number;
}

export interface AppState {
  rundown: Timer[];
  messages: Message[];
  activeTimerIndex: number;
  timerStatus: TimerStatus;
  isBlackout: boolean;
  isMuted: boolean;
  activeMessageId: string | null;
  flashMessageId: string | null;
  isHydrated: boolean;
  _timerInterval: NodeJS.Timeout | null;
}

export interface AppActions {
  // Timer controls
  start: () => void;
  pause: () => void;
  stop: () => void;
  next: () => void;
  previous: () => void;
  jumpTo: (index: number) => void;

  // Rundown management
  addTimer: (timer: Omit<Timer, 'id'>) => void;
  updateTimer: (timer: Timer) => void;
  removeTimer: (id: string) => void;
  setRundown: (rundown: Timer[]) => void;
  importRundown: (data: string) => boolean;
  
  // Message management
  addMessage: (message: Omit<Message, 'id'>) => void;
  updateMessage: (message: Message) => void;
  removeMessage: (id: string) => void;
  sendMessage: (id: string | null) => void;
  flash: (id: string) => void;

  // Global controls
  setBlackout: (isBlackout: boolean) => void;
  setMuted: (isMuted: boolean) => void;

  // Internal state management
  setHydrated: (hydrated: boolean) => void;
  _updateTimer: () => void;
  _clearTimerInterval: () => void;
  _setTimerInterval: (interval: NodeJS.Timeout) => void;
}

export type StageSyncStore = AppState & AppActions;

// For sync channel
export type SyncMessage = {
  type: 'state-update';
  payload: Omit<AppState, '_timerInterval'>;
};
