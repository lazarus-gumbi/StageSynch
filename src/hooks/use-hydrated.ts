"use client";

import { useStore } from '@/lib/store';
import { useState, useEffect } from 'react';

export const useIsHydrated = () => {
  const isHydrated = useStore((state) => state.isHydrated);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(isHydrated);
  }, [isHydrated]);

  return hydrated;
};
