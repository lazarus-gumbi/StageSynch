"use client";

import { useStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Pause, Play, Square, SkipBack, SkipForward, Volume2, VolumeX, Minimize } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { useEffect, useState } from 'react';

export default function MainControls() {
  const { start, pause, stop, next, previous, isMuted: isMutedInitial, setMuted, isBlackout: isBlackoutInitial, setBlackout, timerStatus } = useStore();
  const [isMuted, setIsMuted] = useState(false);
  const [isBlackout, setIsBlackout] = useState(false);

  useEffect(() => {
    setIsMuted(isMutedInitial);
  }, [isMutedInitial]);
  
  useEffect(() => {
    setIsBlackout(isBlackoutInitial);
  }, [isBlackoutInitial]);

  const handleMuteToggle = () => {
    setMuted(!isMuted);
  };

  const handleBlackoutToggle = () => {
    setBlackout(!isBlackout);
  }

  const isRunning = timerStatus.state === 'running';

  return (
    <Card>
      <CardContent className="p-4">
        <TooltipProvider>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Tooltip>
                <TooltipTrigger asChild><Button variant="outline" size="lg" onClick={previous}><SkipBack /></Button></TooltipTrigger>
                <TooltipContent><p>Previous (P)</p></TooltipContent>
            </Tooltip>
            
            {isRunning ? (
              <Tooltip>
                <TooltipTrigger asChild><Button size="lg" onClick={pause} className="bg-amber-500 hover:bg-amber-600 text-white"><Pause /></Button></TooltipTrigger>
                <TooltipContent><p>Pause (Space)</p></TooltipContent>
              </Tooltip>
            ) : (
              <Tooltip>
                <TooltipTrigger asChild><Button size="lg" onClick={start} className="bg-green-500 hover:bg-green-600 text-white"><Play /></Button></TooltipTrigger>
                <TooltipContent><p>Start (Space)</p></TooltipContent>
              </Tooltip>
            )}

            <Tooltip>
                <TooltipTrigger asChild><Button size="lg" onClick={stop} className="bg-red-500 hover:bg-red-600 text-white"><Square /></Button></TooltipTrigger>
                <TooltipContent><p>Stop (Esc)</p></TooltipContent>
            </Tooltip>

            <Tooltip>
                <TooltipTrigger asChild><Button variant="outline" size="lg" onClick={next}><SkipForward /></Button></TooltipTrigger>
                <TooltipContent><p>Next (N)</p></TooltipContent>
            </Tooltip>

            <div className="flex-grow"></div>

            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant={isMuted ? "destructive" : "outline"} size="lg" onClick={handleMuteToggle}>
                        {isMuted ? <VolumeX /> : <Volume2 />}
                    </Button>
                </TooltipTrigger>
                <TooltipContent><p>{isMuted ? "Unmute" : "Mute"}</p></TooltipContent>
            </Tooltip>

            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant={isBlackout ? "primary" : "outline"} size="lg" onClick={handleBlackoutToggle} className={isBlackout ? 'bg-black text-white hover:bg-gray-800' : ''}>
                        <Minimize />
                    </Button>
                </TooltipTrigger>
                <TooltipContent><p>Blackout (B)</p></TooltipContent>
            </Tooltip>

          </div>
        </TooltipProvider>
      </CardContent>
    </Card>
  );
}
