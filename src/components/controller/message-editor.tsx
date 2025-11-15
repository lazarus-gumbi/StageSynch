
"use client";

import React, { useState } from 'react';
import { useStore } from '@/lib/store';
import { type Message } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Edit, MessageSquare, PlusCircle, Send, Trash2, Zap, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const MessageForm = ({ message, onSave }: { message?: Message | null; onSave: () => void }) => {
  const [text, setText] = useState(message?.text || '');
  const [color, setColor] = useState<Message['color']>(message?.color || 'amber');
  const [isBold, setIsBold] = useState(message?.isBold || false);
  const [isUppercase, setIsUppercase] = useState(message?.isUppercase || false);

  const { addMessage, updateMessage } = useStore.getState();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newMsgData = { text, color, isBold, isUppercase };

    if (message) {
      updateMessage({ ...newMsgData, id: message.id });
    } else {
      addMessage(newMsgData);
    }
    onSave();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="text">Message Text</Label>
        <Input id="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. 5 minutes remaining" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="color">Color</Label>
        <Select value={color} onValueChange={(v: Message['color']) => setColor(v)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="green">Green</SelectItem>
            <SelectItem value="amber">Amber</SelectItem>
            <SelectItem value="red">Red</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center justify-between">
        <Label htmlFor="isBold">Bold</Label>
        <Switch id="isBold" checked={isBold} onCheckedChange={setIsBold} />
      </div>
      <div className="flex items-center justify-between">
        <Label htmlFor="isUppercase">Uppercase</Label>
        <Switch id="isUppercase" checked={isUppercase} onCheckedChange={setIsUppercase} />
      </div>
      <DialogFooter>
        <Button type="submit">Save Message</Button>
      </DialogFooter>
    </form>
  );
};

export default function MessageEditor() {
  const { messages, sendMessage, flash, removeMessage, activeMessageId } = useStore();
  const flashMessageId = useStore((state) => state.flashMessageId);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMessage, setEditingMessage] = useState<Message | null>(null);
  
  const handleEdit = (msg: Message) => {
    setEditingMessage(msg);
    setIsFormOpen(true);
  };

  const handleAddNew = () => {
    setEditingMessage(null);
    setIsFormOpen(true);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center"><MessageSquare className="mr-2"/>Messages</CardTitle>
        <CardDescription>Create and manage messages for your presenters.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[400px] pr-4">
          <div className="space-y-2">
            {messages.map((msg) => (
              <div key={msg.id} className={cn("flex items-center gap-2 p-2 rounded-lg border transition-colors", activeMessageId === msg.id ? 'bg-primary/10 border-primary' : 'hover:bg-muted', flashMessageId === msg.id ? 'animate-pulse' : '')}>
                <div className="flex-grow">
                  <p className={`
                    ${msg.isBold ? 'font-bold' : ''} 
                    ${msg.isUppercase ? 'uppercase' : ''}
                    ${msg.color === 'red' ? 'text-red-500' : ''}
                    ${msg.color === 'amber' ? 'text-amber-500' : ''}
                    ${msg.color === 'green' ? 'text-green-500' : ''}
                  `}>{msg.text}</p>
                </div>

                {activeMessageId === msg.id ? (
                  <Button variant="destructive" size="icon" onClick={() => sendMessage(null)}><XCircle className="w-4 h-4" /></Button>
                ) : (
                  <Button variant="ghost" size="icon" onClick={() => sendMessage(msg.id)}><Send className="w-4 h-4" /></Button>
                )}

                <Button variant="ghost" size="icon" onClick={() => flash(msg.id)}><Zap className="w-4 h-4" /></Button>
                
                <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(msg)}><Edit className="w-4 h-4" /></Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Edit Message</DialogTitle>
                        </DialogHeader>
                        <MessageForm message={msg} onSave={() => {}} />
                    </DialogContent>
                </Dialog>

                <Button variant="ghost" size="icon" onClick={() => removeMessage(msg.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
      <CardFooter className="flex gap-2">
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
                 <Button onClick={handleAddNew} className="w-full"><PlusCircle className="mr-2"/>Add New Message</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{editingMessage ? "Edit Message" : "Add New Message"}</DialogTitle>
                </DialogHeader>
                <MessageForm message={editingMessage} onSave={() => setIsFormOpen(false)} />
            </DialogContent>
        </Dialog>
        <Button variant="destructive" className="w-full" onClick={() => sendMessage(null)} disabled={!activeMessageId}>
          <XCircle className="mr-2"/>Clear Message
        </Button>
      </CardFooter>
    </Card>
  );
}
