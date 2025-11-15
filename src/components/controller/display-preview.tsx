
"use client";

import { useStore } from '@/lib/store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Monitor } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { type Timer } from '@/lib/types';

const formatTime = (totalSeconds: number, showSign: boolean = false) => {
    const isNegative = totalSeconds < 0;
    if (isNegative) totalSeconds = -totalSeconds;
    
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = Math.floor(totalSeconds % 60);

    const sign = showSign ? (isNegative ? '-' : '+') : (isNegative ? '-' : '');

    if (hours > 0) {
        return `${sign}${String(hours)}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }
    return `${sign}${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

export default function DisplayPreview() {
    const { 
        rundown,
        activeTimerIndex,
        timerStatus,
        isBlackout,
        activeMessageId,
        flashMessageId,
        messages,
    } = useStore();
    const [currentTime, setCurrentTime] = useState(new Date());

    const activeTimer = rundown[activeTimerIndex] as Timer | undefined;
    const message = messages.find(m => m.id === activeMessageId) || messages.find(m => m.id === flashMessageId);
    
    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const getTimerDisplay = () => {
        if (!activeTimer) return { time: "00:00", colorClass: "text-foreground" };
        
        if (activeTimer.type === 'timeOfDay') {
            return { time: currentTime.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), colorClass: "text-foreground" };
        }

        let remainingMs = 0;
        let colorClass = "text-foreground";
        
        if(timerStatus.state === 'idle' || timerStatus.state === 'finished'){
            remainingMs = activeTimer.type === 'countdown' ? activeTimer.durationMs : 0;
        } else if (timerStatus.state === 'paused') {
            remainingMs = activeTimer.type === 'countdown' ? activeTimer.durationMs - timerStatus.accumulatedMs : timerStatus.accumulatedMs;
        } else if (timerStatus.state === 'running') {
            const elapsed = Date.now() - timerStatus.startTime;
            remainingMs = activeTimer.type === 'countdown' ? activeTimer.durationMs - elapsed : elapsed;
        }

        if (activeTimer.type === 'countdown') {
            if (remainingMs <= 0) colorClass = "text-destructive";
            else if (remainingMs < activeTimer.wrapUpMs) colorClass = "text-accent";
        }

        const time = formatTime(remainingMs / 1000, activeTimer.type === 'countdown' && remainingMs < 0);
        return { time, colorClass };
    };

    const { time, colorClass } = getTimerDisplay();
    
    if (isBlackout) {
        return (
             <Card className="h-full">
                <CardHeader>
                    <CardTitle className="flex items-center"><Monitor className="mr-2"/>Display Preview</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="aspect-video w-full bg-black rounded-lg flex items-center justify-center">
                        <p className="text-white/50">Blackout</p>
                    </div>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle className="flex items-center"><Monitor className="mr-2"/>Display Preview</CardTitle>
                <CardDescription>A live preview of the public display.</CardDescription>
            </CardHeader>
            <CardContent>
                 <div className={cn("relative aspect-video w-full rounded-lg flex flex-col items-center justify-center p-4 bg-card border", flashMessageId && 'animate-pulse')}>
                    <div className="absolute top-2 left-2 text-left text-xs">
                        <p className="font-bold">{activeTimer?.title || "No Timer"}</p>
                        <p className="text-muted-foreground">{rundown[activeTimerIndex+1]?.title || 'End of show'}</p>
                    </div>
                    <div className="absolute top-2 right-2 text-right text-xs">
                        <p className="font-bold">{currentTime.toLocaleTimeString()}</p>
                    </div>
                    
                    <h1 className={cn("text-5xl font-black font-mono tracking-tighter", colorClass, activeTimer?.type === 'timeOfDay' && 'text-4xl')}>
                        {time}
                    </h1>

                    {message && (
                        <div className={cn("absolute bottom-4 inset-x-4 p-2 rounded text-center text-lg", 
                            {
                                'bg-chart-2 text-primary-foreground': message.color === 'green',
                                'bg-accent text-accent-foreground': message.color === 'amber',
                                'bg-destructive text-destructive-foreground': message.color === 'red',
                                'font-bold': message.isBold,
                                'uppercase': message.isUppercase,
                            }
                        )}>
                            {message.text}
                        </div>
                    )}
                 </div>
            </CardContent>
        </Card>
    );
}
