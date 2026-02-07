# Pulse

A WhatsApp-like desktop chat application with end-to-end encryption, built with Tauri and React.

![Tauri](https://img.shields.io/badge/Tauri-2.0-blue?logo=tauri)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript)
![Rust](https://img.shields.io/badge/Rust-1.70+-orange?logo=rust)

## Features

- **Real-time Messaging** — WebSocket-based communication via Central Server
- **End-to-End Encryption** — X25519 key exchange + AES-256-GCM
- **Offline-First** — Local SQLite database
- **Dark/Light Theme** — WhatsApp-inspired design

## Tech Stack

| Layer      | Technology                               |
| ---------- | ---------------------------------------- |
| Frontend   | React, TypeScript, Tailwind CSS, Zustand |
| Backend    | Tauri 2.0, Rust                          |
| Database   | SQLite (rusqlite)                        |
| Real-time  | WebSocket (tokio-tungstenite)            |
| Encryption | x25519-dalek, aes-gcm                    |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [Rust](https://rustup.rs/) (1.70+)
- [Tauri Prerequisites](https://v2.tauri.app/start/prerequisites/)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/pulse.git
cd pulse

# Install dependencies
npm install

# Run in development mode
npm run tauri dev
```

### Build

```bash
npm run tauri build
```

## Multi-Instance Testing

Test messaging between two local instances connecting to the same server:

```bash
# Terminal 1: Start the Central Server
cd pulse-server
cargo run

# Terminal 2: Main instance
npm run tauri dev

# Terminal 3: Test instance (creates separate data directory)
npm run tauri:test
```

## Project Structure

```
pulse/
├── src/                    # React frontend
│   ├── components/         # UI components
│   ├── services/           # Tauri API abstraction
│   ├── store/              # Zustand state management
│   └── hooks/              # WebSocket & crypto hooks
├── src-tauri/              # Rust backend
│   ├── src/
│   │   ├── commands/       # IPC handlers
│   │   ├── models/         # Data structures
│   │   ├── websocket/      # Real-time client
│   │   └── crypto/         # E2E encryption
│   └── Cargo.toml
└── package.json
```

## How It Works

1. **Central Server**: A stateless WebSocket server (in `pulse-server/`) relays messages.
2. **Clients Connect**: All app instances connect to this server (default: `localhost:9001`).
3. **E2E Encryption**: Messages are encrypted client-side before transmission. The server cannot read them.
4. **Session Keys**: Each chat has unique session keys derived via X25519 + HKDF.

## License

MIT
