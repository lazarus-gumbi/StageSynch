
"use client";

import React, { useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useStore } from '@/lib/store';
import RundownEditor from '@/components/controller/rundown-editor';
import MessageEditor from '@/components/controller/message-editor';
import MainControls from '@/components/controller/main-controls';
import DisplayPreview from '@/components/controller/display-preview';
import { useIsHydrated } from '@/hooks/use-hydrated';
import { Skeleton } from '@/components/ui/skeleton';
import { LayoutGrid, MessagesSquare, SlidersHorizontal } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';

export default function ControllerPage() {
  const isHydrated = useIsHydrated();
  const { start, pause, stop, next } = useStore();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Don't interfere with form inputs
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }
      
      switch (event.code) {
        case 'Space':
          event.preventDefault();
          const state = useStore.getState().timerStatus.state;
          if (state === 'running') {
            pause();
          } else {
            start();
          }
          break;
        case 'KeyN':
          event.preventDefault();
          next();
          break;
        case 'KeyB':
          event.preventDefault();
          useStore.setState({ isBlackout: !useStore.getState().isBlackout });
          break;
        case 'Escape':
            event.preventDefault();
            stop();
            break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [start, pause, next, stop]);

  if (!isHydrated) {
    return (
      <div className="flex h-screen w-screen items-center justify-center p-4 lg:p-8">
        <div className="grid w-full h-full grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-[calc(100%-7rem)] w-full" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-[calc(100%-13rem)] w-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-background min-h-screen">
       <header className="p-4 border-b flex justify-between items-center">
        <div className="flex items-center gap-2">
            <LayoutGrid className="text-primary"/>
            <h1 className="text-xl font-bold font-headline">StageSync Controller</h1>
        </div>
        <ThemeToggle/>
       </header>
      <main className="grid grid-cols-1 xl:grid-cols-3 gap-6 p-6">
        <div className="xl:col-span-2 flex flex-col gap-6">
          <MainControls />
          <Tabs defaultValue="rundown" className="flex-grow">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="rundown"><SlidersHorizontal className="mr-2"/>Rundown</TabsTrigger>
              <TabsTrigger value="messages"><MessagesSquare className="mr-2"/>Messages</TabsTrigger>
            </TabsList>
            <TabsContent value="rundown">
              <RundownEditor />
            </TabsContent>
            <TabsContent value="messages">
              <MessageEditor />
            </TabsContent>
          </Tabs>
        </div>
        <div className="xl:col-span-1">
          <DisplayPreview />
        </div>
      </main>
    </div>
  );
}
