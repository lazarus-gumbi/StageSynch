
"use client";

import React, { useState, useRef } from 'react';
import { useStore } from '@/lib/store';
import { type Timer } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FileDown, FileUp, ListOrdered, Play, PlusCircle, Trash2, Edit } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const TimerForm = ({ timer, onSave }: { timer?: Timer | null; onSave: (close: boolean) => void }) => {
  const [title, setTitle] = useState(timer?.title || '');
  const [duration, setDuration] = useState(timer ? timer.durationMs / 1000 / 60 : 5);
  const [type, setType] = useState<Timer['type']>(timer?.type || 'countdown');
  const [wrapUp, setWrapUp] = useState(timer ? timer.wrapUpMs / 1000 : 60);

  const { addTimer, updateTimer } = useStore.getState();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newTimerData = {
      title,
      durationMs: type === 'countdown' ? duration * 60 * 1000 : 0,
      type,
      wrapUpMs: type === 'countdown' ? wrapUp * 1000 : 0,
      isOverrunAllowed: timer?.isOverrunAllowed ?? true,
    };

    if (timer) {
      updateTimer({ ...newTimerData, id: timer.id });
    } else {
      addTimer(newTimerData);
      // Reset form for next entry
      setTitle('');
      setDuration(5);
      setType('countdown');
      setWrapUp(60);
    }
    onSave(!!timer); // Close dialog only if editing
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Keynote Speech" required/>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <Select value={type} onValueChange={(v: Timer['type']) => setType(v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="countdown">Countdown</SelectItem>
                    <SelectItem value="countup">Count Up</SelectItem>
                    <SelectItem value="timeOfDay">Time of Day</SelectItem>
                </SelectContent>
            </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="duration">Duration (minutes)</Label>
          <Input id="duration" type="number" value={duration} onChange={(e) => setDuration(Number(e.target.value))} disabled={type !== 'countdown'} />
        </div>
      </div>
       <div className="space-y-2">
          <Label htmlFor="wrap-up">Wrap-up (seconds)</Label>
          <Input id="wrap-up" type="number" value={wrapUp} onChange={(e) => setWrapUp(Number(e.target.value))} disabled={type !== 'countdown'} />
        </div>
      <DialogFooter>
        <Button type="submit">Save Timer</Button>
      </DialogFooter>
    </form>
  );
};


export default function RundownEditor() {
  const { rundown, jumpTo, removeTimer, activeTimerIndex, importRundown, setRundown } = useStore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTimer, setEditingTimer] = useState<Timer | null>(null);

  const handleEdit = (timer: Timer) => {
    setEditingTimer(timer);
    setIsFormOpen(true);
  };
  
  const handleAddNew = () => {
    setEditingTimer(null);
    setIsFormOpen(true);
  };

  const handleFormSave = (shouldClose: boolean) => {
    if (shouldClose) {
        setIsFormOpen(false);
    }
     toast({ title: "Timer saved!" });
  }

  const handleExport = () => {
    const dataStr = JSON.stringify(rundown, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = 'stagesync_rundown.json';
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result;
        if (typeof text === 'string') {
          if (importRundown(text)) {
            toast({ title: "Success", description: "Rundown imported successfully." });
          } else {
            toast({ variant: "destructive", title: "Error", description: "Failed to parse rundown file." });
          }
        }
      };
      reader.readAsText(file);
    }
     // Reset file input
    if(fileInputRef.current) fileInputRef.current.value = "";
  };


  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center"><ListOrdered className="mr-2"/>Rundown</CardTitle>
        <CardDescription>Manage the sequence of timers for your event.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-2">
            {rundown.map((timer, index) => (
              <div
                key={timer.id}
                className={`flex items-center gap-2 p-2 rounded-lg border transition-colors ${activeTimerIndex === index ? 'bg-primary/10 border-primary' : 'hover:bg-muted'}`}
              >
                <Button variant="ghost" size="sm" onClick={() => jumpTo(index)} className="cursor-pointer flex-shrink-0">
                  <Play className="w-4 h-4" />
                </Button>
                <div className="flex-grow">
                  <p className="font-medium">{timer.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {timer.type === 'countdown'
                      ? `${timer.durationMs / 60000} min`
                      : timer.type === 'countup'
                      ? 'Count up'
                      : 'Time of Day'}
                  </p>
                </div>
                <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(timer)}><Edit className="w-4 h-4" /></Button>
                    </DialogTrigger>
                     <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Edit Timer</DialogTitle>
                        </DialogHeader>
                        <TimerForm timer={timer} onSave={() => setIsFormOpen(false)} />
                    </DialogContent>
                </Dialog>
                <Button variant="ghost" size="icon" onClick={() => removeTimer(timer.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
      <CardFooter className="flex flex-col sm:flex-row gap-2">
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
                <Button onClick={handleAddNew} className="w-full sm:w-auto"><PlusCircle className="mr-2"/>Add Timer</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{editingTimer ? 'Edit Timer' : 'Add New Timer'}</DialogTitle>
                </DialogHeader>
                <TimerForm timer={editingTimer} onSave={handleFormSave} />
            </DialogContent>
        </Dialog>
        <div className="flex-grow" />
        <input type="file" ref={fileInputRef} onChange={handleImport} accept=".json" className="hidden" />
        <Button variant="outline" onClick={() => fileInputRef.current?.click()} className="w-full sm:w-auto"><FileUp className="mr-2"/>Import</Button>
        <Button variant="outline" onClick={handleExport} className="w-full sm:w-auto"><FileDown className="mr-2"/>Export</Button>
      </CardFooter>
    </Card>
  );
}
