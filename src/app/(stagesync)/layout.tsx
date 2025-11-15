"use client";

import { useSyncChannel } from "@/hooks/use-sync-channel";
import React from "react";

export default function StageSyncLayout({ children }: { children: React.ReactNode }) {
  // This hook initializes persistence and synchronization
  useSyncChannel();

  return <>{children}</>;
}
