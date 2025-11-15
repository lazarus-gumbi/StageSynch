import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Monitor, PlayCircle } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen bg-background p-4 sm:p-8">
      <div className="text-center mb-12">
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-primary font-headline">
          StageSync
        </h1>
        <p className="mt-2 text-lg md:text-xl text-muted-foreground">
          Your Local-First Stage Timer & Prompter
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        <Card className="transform hover:scale-105 transition-transform duration-300 ease-in-out shadow-lg hover:shadow-2xl">
          <CardHeader className="text-center">
            <div className="flex justify-center items-center mb-4">
              <PlayCircle className="w-16 h-16 text-primary" />
            </div>
            <CardTitle className="text-2xl font-bold">Controller</CardTitle>
            <CardDescription>
              Manage your rundown, timers, and messages.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button asChild size="lg" className="w-full">
              <Link href="/controller">Open Controller</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="transform hover:scale-105 transition-transform duration-300 ease-in-out shadow-lg hover:shadow-2xl">
          <CardHeader className="text-center">
            <div className="flex justify-center items-center mb-4">
              <Monitor className="w-16 h-16 text-primary" />
            </div>
            <CardTitle className="text-2xl font-bold">Display</CardTitle>
            <CardDescription>
              Fullscreen output for your presenters and audience.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button asChild size="lg" className="w-full" variant="secondary">
              <Link href="/display" target="_blank" rel="noopener noreferrer">
                Open Display
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <footer className="mt-16 text-center text-muted-foreground text-sm">
        <p>Tip: Open the Controller and Display in separate windows or on different monitors.</p>
        <p>&copy; {new Date().getFullYear()} StageSync. Built for performance and reliability.</p>
      </footer>
    </main>
  );
}
