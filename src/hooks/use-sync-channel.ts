"use client";

import { useEffect, useRef } from 'react';
import { useStore } from '@/lib/store';
import { set, get } from 'idb-keyval';
import { IDB_KEY, SYNC_CHANNEL } from '@/lib/constants';
import { type AppState, type SyncMessage } from '@/lib/types';

// This function strips non-serializable parts from the state
const getSerializableState = (state: AppState): AppState => {
  const { _timerInterval, ...rest } = state;
  return rest as AppState;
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

    const unsubscribe = useStore.subscribe((state, prevState) => {
      const serializableState = getSerializableState(state);

      // Persist state to IndexedDB
      set(IDB_KEY, serializableState);

      // Broadcast state to other tabs
      if (channel.current) {
        const message: SyncMessage = {
          type: 'state-update',
          payload: serializableState,
        };
        channel.current.postMessage(message);
      }
    });

    return () => unsubscribe();
  }, [isHydrated]);
}
