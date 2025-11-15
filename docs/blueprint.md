# **App Name**: StageSync

## Core Features:

- Timer Management: Create, edit, and manage multiple timers within a rundown. Each timer supports various configurations like countdown/countup, start mode (manual/linked/scheduled), duration, wrap-up triggers, and chime options.
- Message Management: Create, edit, and manage messages with customizable text, color, bolding, and capitalization. Schedule messages to be displayed instantly or tied to a timer.
- Controller UI: Interface for configuring timers, messages, flash actions, blackout, and operator controls.
- Display Output: Fullscreen output for presenters showing the running timer, messages, flashes, blackouts, and optional chimes.
- Inter-Window Synchronization: Real-time synchronization between the Controller and Display windows using BroadcastChannel for local usage, with fallback to localStorage events for older browsers. Option to enable LAN sync using WebRTC DataChannels for multi-machine synchronization.
- Local Persistence: Save rundowns, timer templates, messages, and application settings using IndexedDB for offline functionality and data persistence. Allows import/export of rundowns via JSON files.
- API & Remote Control: Expose a local HTTP/WebSocket API to allow third-party tools (e.g., Companion) to trigger actions (start/stop/message/blackout).

## Style Guidelines:

- Primary color: A vibrant blue (#29ABE2) evokes reliability and clarity, aligning with the app's function as a timer and information display.
- Background color: A light gray (#F0F0F0) provides a neutral backdrop for the vibrant timer and messages.
- Accent color: An energetic yellow (#FFD700) is used to highlight active elements and important actions, creating contrast and grabbing the user's attention.
- Body and headline font: 'Inter' (sans-serif) provides a modern, readable typeface for both timer displays and textual content.
- Minimalist icons to represent actions such as start, stop, pause, next, and previous.
- Clear separation of controller elements (rundown list, timer editor, message editor) using a left-column layout. Live preview of the display on the right.
- Smooth transition animations for flashing messages and blackout effects to reduce eye strain and provide a professional feel.