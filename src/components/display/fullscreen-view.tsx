
"use client";

import { useStore } from '@/lib/store';
import { useIsHydrated } from '@/hooks/use-hydrated';
import { cn } from '@/lib/utils';
import { useEffect, useRef, useState } from 'react';
import { Button } from '../ui/button';
import { Expand } from 'lucide-react';
import { type Timer, type Message } from '@/lib/types';

const formatTime = (totalSeconds: number) => {
    const isNegative = totalSeconds < 0;
    if (isNegative) totalSeconds = -totalSeconds;
    
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = Math.floor(totalSeconds % 60);

    const sign = isNegative ? '-' : '';

    if (hours > 0) {
        return `${sign}${String(hours)}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }
    return `${sign}${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

export default function FullscreenView() {
    const isHydrated = useIsHydrated();
    const { 
        rundown, activeTimerIndex, timerStatus, isBlackout, 
        activeMessageId, flashMessageId, messages, isMuted 
    } = useStore();
    const [currentTime, setCurrentTime] = useState<Date | null>(null);
    const [isFlashing, setIsFlashing] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const audioRef = useRef<HTMLAudioElement>(null);

    const messageToDisplay = useStore((state) => {
        if (state.flashMessageId) {
            return state.messages.find((m) => m.id === state.flashMessageId);
        }
        if (state.activeMessageId) {
            return state.messages.find((m) => m.id === state.activeMessageId);
        }
        return null;
    });
    
    useEffect(() => {
        setCurrentTime(new Date());
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        if (flashMessageId) {
            setIsFlashing(true);
            const timer = setTimeout(() => setIsFlashing(false), 3000); // Corresponds to store flash duration
            return () => clearTimeout(timer);
        } else {
            setIsFlashing(false);
        }
    }, [flashMessageId]);

    const getTimerDisplay = () => {
        const activeTimer = rundown[activeTimerIndex] as Timer | undefined;
        if (!activeTimer) return { time: "00:00", colorClass: "text-white" };

        if (activeTimer.type === 'timeOfDay') {
            return { time: currentTime?.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' }) || '00:00:00', colorClass: "text-white" };
        }
        
        let remainingMs = 0;
        let colorClass = "text-white";
        let shouldChime = false;
        
        if(timerStatus.state === 'idle' || timerStatus.state === 'finished'){
            remainingMs = activeTimer.type === 'countdown' ? activeTimer.durationMs : 0;
        } else if (timerStatus.state === 'paused') {
            remainingMs = activeTimer.type === 'countdown' ? activeTimer.durationMs - timerStatus.accumulatedMs : timerStatus.accumulatedMs;
        } else if (timerStatus.state === 'running') {
            const elapsed = Date.now() - timerStatus.startTime;
            remainingMs = activeTimer.type === 'countdown' ? activeTimer.durationMs - elapsed : elapsed;
        }

        if (activeTimer.type === 'countdown') {
            if (remainingMs <= 0) {
                 colorClass = "text-red-500";
                 if(Math.floor(remainingMs / 1000) % 30 === 0) shouldChime = true; // Chime every 30s in overrun
            }
            else if (remainingMs < activeTimer.wrapUpMs) {
                colorClass = "text-amber-400";
                if(Math.floor(remainingMs / 1000) === 0) shouldChime = true; // Chime at zero
            }
        }
        
        if (shouldChime && !isMuted && audioRef.current) {
            audioRef.current.play().catch(e => console.error("Audio play failed", e));
        }

        const time = formatTime(remainingMs / 1000);
        return { time, colorClass };
    };

    const handleFullscreen = () => {
        containerRef.current?.requestFullscreen();
    };

    if (!isHydrated || !currentTime) {
        return <div className="bg-black w-screen h-screen"></div>;
    }

    if (isBlackout) {
        return <div className="bg-black w-screen h-screen"></div>;
    }

    const { time, colorClass } = getTimerDisplay();
    const activeTimer = rundown[activeTimerIndex] as Timer | undefined;
    const isTimeOfDay = activeTimer?.type === 'timeOfDay';

    return (
        <div ref={containerRef} className="bg-black text-white w-screen h-screen flex flex-col items-center justify-center p-8 font-headline relative overflow-hidden">
            <Button onClick={handleFullscreen} variant="ghost" className="absolute top-4 right-4 text-white/20 hover:text-white hover:bg-white/10">
                <Expand />
            </Button>
            <header className="absolute top-8 left-8 right-8 flex justify-between text-4xl font-semibold text-gray-400">
                <h2>{activeTimer?.title}</h2>
                <h2>{currentTime.toLocaleTimeString()}</h2>
            </header>

            <main className={cn(
                "transition-colors duration-300 w-full flex items-center justify-center",
                isFlashing && (messageToDisplay?.color === 'red' ? 'bg-red-500/20' : messageToDisplay?.color === 'amber' ? 'bg-amber-500/20' : 'bg-green-500/20')
            )}>
                 <h1 className={cn("font-black text-[30vh] leading-none font-mono tracking-tighter", colorClass, isTimeOfDay && 'text-[20vh]')}>
                    {time}
                </h1>
            </main>
            
            <footer className="absolute bottom-8 left-8 right-8 text-3xl text-gray-500">
                <p>Next up: {rundown[activeTimerIndex + 1]?.title || "End of Show"}</p>
            </footer>

            {messageToDisplay && (
                <div className={cn(
                    "absolute bottom-[15vh] inset-x-8 p-6 rounded-xl text-center text-6xl shadow-2xl transition-all duration-300", 
                    {
                        'bg-green-600/90': messageToDisplay.color === 'green',
                        'bg-amber-500/90 text-black': messageToDisplay.color === 'amber',
                        'bg-red-600/90': messageToDisplay.color === 'red',
                        'font-extrabold': messageToDisplay.isBold,
                        'uppercase': messageToDisplay.isUppercase,
                    },
                    isFlashing && 'animate-pulse'
                )}>
                    {messageToDisplay.text}
                </div>
            )}
            <audio ref={audioRef} src="/chime.mp3" preload="auto" />
        </div>
    );
}
