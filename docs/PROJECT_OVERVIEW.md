# Pulse - Project Overview

A WhatsApp-like desktop chat application built with Tauri (Rust backend) + React (TypeScript frontend).

## Tech Stack

- **Frontend**: React 18 + TypeScript + Tailwind CSS
- **Backend**: Tauri 2.0 (Rust)
- **Build Tool**: Vite
- **State Management**: Zustand (split stores)
- **Database**: SQLite (local via rusqlite)
- **Real-time**: WebSocket (tokio-tungstenite)
- **Encryption**: X25519 + AES-256-GCM (E2E)
- **Video Calling**: WebRTC with TURN/STUN (Metered.ca)
- **Icons**: Lucide React
- **Fonts**: Inter (UI), JetBrains Mono (monospace for IDs/IPs)

## Target Features (WhatsApp Parity)

### UI Components

- [x] Three-panel layout (sidebar, chat list, chat window)
- [x] Contact/Chat list with search
- [x] Chat bubbles (sent/received styling with CSS tails)
- [x] Message status (sent, delivered, read - double ticks)
- [x] User avatars with gradient fallbacks
- [x] Message timestamps
- [x] Typing indicators (animated)
- [x] Emoji picker
- [x] File/image attachment UI (buttons ready)
- [ ] Voice message support (mic button UI present; recording/send flow not implemented)
- [x] Dark/Light theme toggle
- [x] Resizable chat list panel (280-500px)
- [x] Smooth animations (fade-in, slide-up, scale-in)
- [x] Splash screen (HTML/CSS splash with fade-out after React mount)
- [x] Message reply (WhatsApp-style hover dropdown menu)

### Core Features

- [x] Phone number onboarding (phone as unique Pulse ID)
- [x] 1-on-1 messaging (UI ready, backend commands ready)
- [x] Group chats (UI ready)
- [x] Message encryption (E2E) - X25519 key exchange + AES-256-GCM
- [ ] Push notifications
- [x] Message search (backend command ready)
- [ ] Media gallery (attachment menu UI present; gallery browser not implemented)
- [x] Contact management (backend commands ready)
- [x] Profile settings modal

### Backend (Tauri/Rust)

- [x] SQLite database initialization
- [x] Database schema (users, chats, chat_participants, messages)
- [x] Seed data for testing
- [x] IPC Commands: get_chats, get_messages, send_message, mark_as_read, create_chat, get_user, get_current_user, update_user, search_messages, get_contacts
- [x] Real-time message delivery (WebSocket on port 9001)
- [x] Typing indicators via WebSocket
- [x] User presence (online/offline/last seen)
- [x] E2E Crypto Commands: generate_keys, get_public_key, init_chat_session, encrypt_message, decrypt_message, has_chat_session
- [x] Persistent key storage: init_identity, store_peer_key, get_peer_key, ensure_chat_session
- [x] TURN server integration: get_turn_credentials (Metered.ca API)
- [ ] File upload/storage (chat media upload/storage pending; profile avatar upload is implemented)

## Design Reference

- Primary green: #00A884 (WhatsApp teal)
- Dark mode background: #111B21
- Dark mode panels: #202C33
- Dark mode hover: #2A3942
- Light mode: #FFFFFF, #F0F2F5
- Fonts: Inter (UI), JetBrains Mono (IDs, IPs, phone numbers)
- Animations: fadeIn, slideUp, scaleIn, typingBounce
- Custom titlebar with native window controls (decorations: false)

## Current Status

- Full UI prototype complete with WhatsApp-like styling
- SQLite backend with seed data
- All major core messaging components implemented
- Theme switching (dark/light) working
- Resizable chat list panel
- **Frontend fully connected to backend** (Tauri IPC)
  - Chats load from SQLite on app start
  - Messages load when selecting a chat
  - Sending messages persists to database
  - Mark as read on chat open
- **WebSocket real-time messaging**
  - Server runs on localhost:9001
  - Typing indicators broadcast
  - User presence (online/offline)
  - Message sync across clients
- **E2E Encryption implemented**
  - X25519 Diffie-Hellman key exchange
  - AES-256-GCM authenticated encryption
  - HKDF key derivation
  - Per-chat session keys
  - **Persistent key storage** (identity keys survive app restarts)
    - Private keys stored in OS Keyring (Windows Credential Manager, macOS Keychain, Linux Secret Service)
    - Public keys stored in SQLite (`public_keys` table)
    - Peer public keys cached and persisted for automatic session re-derivation
    - Uses `keyring` crate for cross-platform secure storage
- **Multi-instance messaging working**
  - All instances connect to the central `pulse-server` (port 9001)
  - Messages sync in real-time between instances via the server
  - Deterministic chat IDs (both parties have same chat ID)
  - Auto-creates sender as contact when receiving message from unknown user
  - Profile modal shows copyable Pulse ID for sharing
  - Correct message alignment (own messages on right, others on left)
  - Typing indicators filtered to not show self
  - Unique default usernames (User + UUID prefix)
- **Codebase refactored for modularity**
  - Backend: models/, commands/, websocket/, crypto/, utils/ modules
  - Frontend: services/ layer, split Zustand stores
- **Custom window titlebar**
  - Native decorations disabled (decorations: false in tauri.conf.json)
  - Custom Titlebar component with minimize/maximize/close buttons
  - Window dragging via startDragging() API
  - Double-click to maximize
  - Tauri 2.0 capabilities/permissions configured in capabilities/default.json
- **UI polish**
  - JetBrains Mono font for IDs, IPs, phone numbers, unread counts
  - Attachment menu closes on outside click
  - Message input vertically centered
- **Splash screen**
  - Startup splash is rendered in `index.html` and removed after app mount in `main.tsx`
- **Contact editing (partial)**
  - Contact alias (`display_name`) can be edited from Contact Info panel
  - Contact phone editing from Contact Info is still pending
- **File/image handling (partial)**
  - Profile avatar upload is implemented (file picker + backend storage/validation)
  - Chat media upload/preview pipeline is still pending
- **Message delivery receipts (double ticks)**
  - Single tick (✓): Message sent from device
  - Double gray tick (✓✓): Message delivered to recipient's device
  - Double blue tick (✓✓): Message read by recipient
  - Real-time status updates via WebSocket (DeliveryReceipt, ReadReceipt)
  - Auto-sends read receipts when window gains focus
  - Optimized store updates using addMessage instead of full reload
- **Message reply feature (WhatsApp-style)**
  - Hover dropdown menu on messages with Reply option
  - Reply preview bar above MessageInput showing quoted message
  - Reply quote displayed inside MessageBubble
  - Click-to-scroll to original message with highlight animation
  - `reply_to_id` field in messages table and WebSocket broadcasts
  - Works in both 1-on-1 and group chats
  - E2E tests for reply context menu interactions
- **Offline message delivery**
  - Messages sent to offline users are queued on the server
  - Queued messages delivered when user reconnects
  - Delivery/read receipts also queued for offline users
  - FIFO ordering preserved (max 1000 messages per user)
  - Typing indicators not queued (ephemeral)
  - Targeted routing via `recipient_id` field
- **Video calling with WebRTC**
  - 1-on-1 video calls with camera and microphone
  - Device selection modal for choosing camera/mic
  - TURN server support via Metered.ca for NAT traversal
  - ICE server credentials fetched securely from backend
  - Fallback to Google STUN servers if TURN unavailable
  - 12-hour TTL caching for TURN credentials
- **Dev scripts for local testing**
  - `scripts/dev-client.ps1` - Launch client with optional fresh DB (`-Fresh`) and multi-instance (`-Instance 2`)
  - `scripts/local-test.ps1` - Full setup: cleanup + server + 2 clients
- **Phone number onboarding**
  - OnboardingModal for first-time users to enter phone number
  - Country selector with 240+ countries, searchable by name or dial code
  - Real-time validation (min 7, max 15 digits including dial code)
  - Phone number stored as unique Pulse ID
  - Country code badges (Windows-friendly, no flag emojis)
  - Test mode (`?test=onboarding`) for e2e testing
  - 29 e2e tests covering onboarding flow
- **Dynamic CSS variable hook**
  - `useCSSVariable` hook for measuring element dimensions
  - Automatically sets CSS variables on document root
  - Used by Titlebar for dynamic `--titlebar-height`
  - Supports height, width, or both dimensions
  - Updates on window resize

## Next Steps

### Security Enhancements

- [x] Implement tracing for robust logging (tracing + tracing-subscriber)
- [ ] Add rate limiting to WebSocket server
- [ ] Implement forward secrecy (Signal protocol ratcheting)
- [ ] Key verification UI (safety numbers/QR codes)
- [ ] Add zeroize for keys in memory

### Features

- [x] **Auto-updater** - Tauri plugin for seamless updates via GitHub Releases
- [ ] Voice message recording
- [ ] File/image upload and preview (chat media pending; profile avatar upload already implemented)
- [x] Store encryption keys persistently
- [ ] Edit contact details (name is implemented via contact alias; phone editing is pending)
- [x] Save profile changes (name, about) in ProfileModal

## Notes

- Offline-first architecture (local SQLite)
- Networking/cloud sync to be added later
- `pulse-server` binary binds to 0.0.0.0:9001 (accessible on LAN for testing)
- Multi-instance works on same machine via separate Tauri configs
- Custom titlebar requires capabilities/default.json for window permissions in Tauri 2.0

## Production Deployment

- **Server**: Hosted on Railway at `wss://pulse-production-5948.up.railway.app`
- **Client**: Distributed via GitHub Releases (https://github.com/ayushdedhia/pulse/releases)
- TLS/WSS support enabled via `native-tls` feature in tokio-tungstenite
