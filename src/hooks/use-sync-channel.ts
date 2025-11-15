
"use client";

import { useEffect, useRef } from 'react';
import { useStore } from '@/lib/store';
import { set, get } from 'idb-keyval';
import { IDB_KEY, SYNC_CHANNEL } from '@/lib/constants';
import { type AppState, type SyncMessage } from '@/lib/types';

// This function strips non-serializable parts from the state
const getSerializableState = (state: AppState): Omit<AppState, '_timerInterval'> => {
  const { _timerInterval, ...rest } = state;
  return rest;
};

export function useSyncChannel() {
  const channel = useRef<BroadcastChannel | null>(null);
  const isHydrated = useStore((state) => state.isHydrated);

  // Initialize and hydrate from IndexedDB
  useEffect(() => {
    const hydrate = async () => {
      const val = await get<AppState>(IDB_KEY);
      if (val) {
        // Don't overwrite a newer state from another tab
        const currentState = useStore.getState();
        if (
          !currentState.timerStatus.startTime ||
          val.timerStatus.startTime > currentState.timerStatus.startTime
        ) {
          useStore.setState(val);
        }
      }
      useStore.setState({ isHydrated: true });
    };
    hydrate();
  }, []);

  // Setup BroadcastChannel
  useEffect(() => {
    // Ensure this only runs in the browser
    if (typeof window === 'undefined' || !window.BroadcastChannel) {
      return;
    }

    channel.current = new BroadcastChannel(SYNC_CHANNEL);

    const handleMessage = (event: MessageEvent<SyncMessage>) => {
      if (event.data.type === 'state-update') {
        useStore.setState(event.data.payload, false); // `false` prevents this change from being broadcasted back
      }
    };

    channel.current.addEventListener('message', handleMessage);

    return () => {
      channel.current?.close();
    };
  }, []);

  // Subscribe to store changes and broadcast/persist them
  useEffect(() => {
    if (!isHydrated) return;

    const unsubscribe = useStore.subscribe((state) => {
      // Create a shallow copy and remove non-serializable parts
      const stateToBroadcast = { ...state };
      
      // These are functions and should not be serialized
      delete (stateToBroadcast as any).start;
      delete (stateToBroadcast as any).pause;
      delete (stateToBroadcast as any).stop;
      delete (stateToBroadcast as any).next;
      delete (stateToBroadcast as any).previous;
      delete (stateToBroadcast as any).jumpTo;
      delete (stateToBroadcast as any).addTimer;
      delete (stateToBroadcast as any).updateTimer;
      delete (stateToBroadcast as any).removeTimer;
      delete (stateToBroadcast as any).setRundown;
      delete (stateToBroadcast as any).importRundown;
      delete (stateToBroadcast as any).addMessage;
      delete (stateToBroadcast as any).updateMessage;
      delete (stateToBroadcast as any).removeMessage;
      delete (stateToBroadcast as any).sendMessage;
      delete (stateToBroadcast as any).flash;
      delete (stateToBroadcast as any).setBlackout;
      delete (stateToBroadcast as any).setMuted;
      delete (stateToBroadcast as any).setHydrated;
      delete (stateToBroadcast as any)._updateTimer;
      delete (stateToBroadcast as any)._clearTimerInterval;
      delete (stateToBroadcast as any)._setTimerInterval;

      // This is an interval ID which is not serializable
      delete (stateToBroadcast as any)._timerInterval;

      // Persist state to IndexedDB
      set(IDB_KEY, stateToBroadcast);

      // Broadcast state to other tabs
      if (channel.current) {
        const message: SyncMessage = {
          type: 'state-update',
          payload: stateToBroadcast,
        };
        channel.current.postMessage(message);
      }
    });

    return () => unsubscribe();
  }, [isHydrated]);
}
