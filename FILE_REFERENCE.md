# Project File Reference Guide

## Quick Navigation

This guide helps you understand what each file does and where to find functionality.

---

## 📋 Root Configuration Files

### `package.json`
**Purpose**: Project dependencies and build scripts
**Key Contents**:
- Dependencies: next, react, socket.io, uuid, zustand
- Dev dependencies: TypeScript, Tailwind, ts-node
- Build scripts: dev, build, start, lint

**When to modify**: Adding new dependencies or changing build commands

---

### `tsconfig.json`
**Purpose**: TypeScript configuration for the main application
**Key Settings**:
- Target: ES2020
- Module: ESNext
- Strict mode enabled
- Path aliases (@/*)

**When to modify**: Changing TypeScript compilation options

---

### `tsconfig.server.json`
**Purpose**: Separate TypeScript config for server.ts
**Key Settings**:
- Target: ES2020
- Module: commonjs (required for Node.js)
- Output directory: ./dist

**When to modify**: Changing server compilation settings

---

### `next.config.js`
**Purpose**: Next.js build and runtime configuration
**Current**: Minimal configuration with React Strict Mode

**When to modify**: Adding Next.js plugins or optimization settings

---

### `tailwind.config.js`
**Purpose**: Tailwind CSS configuration
**Includes**: Content paths, theme extensions, plugins

**When to modify**: Adding custom colors, fonts, or breakpoints

---

### `postcss.config.js`
**Purpose**: PostCSS processor configuration
**Includes**: Tailwind CSS and Autoprefixer plugins

**When to modify**: Adding or removing CSS processors

---

## 🐳 Docker Configuration

### `Dockerfile`
**Purpose**: Docker image build instructions
**Key Stages**:
1. Builder stage: Compile Next.js and install dependencies
2. Runtime stage: Minimal image with only production dependencies

**Features**:
- Multi-stage build for optimized image size
- Health check support
- Environment variable injection

**When to modify**: Changing build process or adding resources

---

### `docker-compose.yml`
**Purpose**: Container orchestration and service configuration
**Services**:
- app: Next.js application with port 3000 exposed

**Features**:
- Health check with 30s interval
- Environment variables
- Volume mapping (optional)

**When to modify**: Adding databases, cache, or other services

---

### `.dockerignore`
**Purpose**: Excludes files from Docker build context
**Reduces**: Image build time and size

**When to modify**: Adding temporary files that shouldn't be in image

---

## 🔧 Environment Configuration

### `.env.example`
**Purpose**: Template for environment variables
**Required Variables**:
- `PORT` - Server port (default: 3000)
- `NEXT_PUBLIC_STUN_SERVER` - STUN server URL

**How to use**: Copy to `.env.local` and fill in values

---

### `.gitignore`
**Purpose**: Specifies files/folders to exclude from Git
**Ignores**: node_modules, .next, .env files, IDE settings, OS files

---

## 🖥️ Custom Server

### `server.ts`
**Purpose**: Custom Next.js server with Socket.IO WebSocket support
**Key Functions**:
- HTTP server creation
- Socket.IO initialization
- Room management
- Event handling (join-room, offer, answer, ice-candidate, chat-message)

**Socket Events Handled**:
```
Server receives:
- join-room: User joins a room
- offer: WebRTC offer from peer
- answer: WebRTC answer from peer
- ice-candidate: ICE candidate from peer
- chat-message: Chat message

Server sends:
- room-participants: List of existing peers
- user-joined: New peer joined room
- user-left: Peer left room
- offer: Forward offer to recipient
- answer: Forward answer to recipient
- ice-candidate: Forward ICE candidate
- chat-message: Broadcast chat message
```

**When to modify**: Adding new signaling events or room features

---

## 📱 Frontend Application (`/app`)

### `page.tsx` (Home Page)
**Purpose**: Landing page with room creation/joining UI
**Components**:
- Header with app title
- "Create New Room" button
- Room ID input field
- Join button

**Functionality**:
- Generate UUID for new rooms
- Redirect to room page

**When to modify**: Changing UI, adding features

---

### `layout.tsx` (Root Layout)
**Purpose**: Root layout wrapper for all pages
**Includes**:
- HTML head metadata
- Body styling
- Global content wrapper

**When to modify**: Adding global providers or changing layout

---

### `globals.css` (Global Styles)
**Purpose**: Global CSS and Tailwind imports
**Includes**:
- Tailwind directives
- Reset styles
- Video element defaults

**When to modify**: Adding global CSS rules

---

### `room/[roomId]/page.tsx` (Room Page)
**Purpose**: Main video chat room page with full WebRTC implementation
**Key Features**:
- Initializes media, signaling, and WebRTC hooks
- Manages peer connections
- Handles all signaling events
- Controls UI updates

**Main Functions**:
- `setupPeerConnection()` - Creates and configures peer connection
- `removePeerConnection()` - Cleans up peer connection
- `handleHangup()` - Ends call and navigates home
- `handleSendChatMessage()` - Sends and displays chat message

**When to modify**: Changing room logic or adding room features

---

### `api/health/route.ts` (Health Check)
**Purpose**: Endpoint for Docker health checks
**Returns**: `{"status":"ok","timestamp":"..."}`
**HTTP**: GET /api/health → 200 OK

**When to modify**: Changing health check logic

---

## 🎨 React Components (`/components`)

### `VideoDisplay.tsx`
**Purpose**: Renders video elements for local and remote streams
**Features**:
- Local video in picture-in-picture (TL:dr bottom-right)
- Remote video grid container
- Responsive grid layout based on participant count
- Dynamic video element creation/removal

**Props**:
- `localVideoRef` - Ref to local video element
- `localMediaStream` - Local media stream
- `remoteStreams` - Map of peer ID to remote stream
- `onRemoteVideoElementCreate` - Callback when video created
- `onRemoteVideoElementRemove` - Callback when video removed

**Test IDs**:
- `local-video` - Local video element
- `remote-video-container` - Remote videos container

---

### `ControlPanel.tsx`
**Purpose**: Displays control buttons for media and calling
**Buttons**:
1. Mute Microphone (data-test-id="mute-mic-button")
2. Toggle Camera (data-test-id="toggle-camera-button")
3. Hangup (data-test-id="hangup-button")

**Features**:
- Real-time state tracking
- Visual feedback (icon changes)
- Color indicators (red when disabled)

**Props**:
- `onMicToggle()` - Callback for mute toggle
- `onCameraToggle()` - Callback for camera toggle
- `onHangup()` - Callback for hangup
- `getAudioEnabled()` - Function to check audio state
- `getVideoEnabled()` - Function to check video state

---

### `StatusIndicator.tsx`
**Purpose**: Shows current connection status
**Status Levels**:
1. Waiting (data-test-id="status-waiting") - Alone in room
2. Connecting (data-test-id="status-connecting") - Establishing connections
3. Connected (data-test-id="status-connected") - Active connections

**Features**:
- Participant counter
- Visual indicators (animated dots)
- Real-time updates

**Props**:
- `connectionStatus` - Current status state
- `participantCount` - Number of connected peers

---

### `ChatPanel.tsx`
**Purpose**: Text messaging interface
**UI Elements**:
- Chat toggle button
- Chat panel with input and history
- Message list with sender info

**Test IDs**:
- `chat-input` - Message input field
- `chat-submit` - Send button
- `chat-log` - Message container
- `chat-message` - Individual message element

**Features**:
- Auto-scroll to latest message
- Timestamp display
- Sender identification
- Message history

**Props**:
- `isOpen` - Panel visibility
- `onToggle()` - Toggle panel visibility
- `onSendMessage()` - Send message callback
- `messages` - Chat message history
- `userName` - Current user's display name

---

## 🎣 Custom Hooks (`/lib`)

### `useUserMedia.ts`
**Purpose**: Manage local camera/microphone media stream
**Key Functions**:
- `getMedia()` - Request media from user
- `stopMedia()` - Stop and release media
- `toggleAudio()` - Mute/unmute microphone
- `toggleVideo()` - Turn camera on/off
- `getAudioEnabled()` - Check if microphone is on
- `getVideoEnabled()` - Check if camera is on

**Return Values**:
- `mediaStream` - The local MediaStream object
- `error` - Any error that occurred
- `isLoading` - Loading state while requesting media

**Configuration**:
- Audio: enabled
- Video: 1280x720 resolution ideal

**When to use**: In any component that needs local media

---

### `useSignaling.ts`
**Purpose**: Manage Socket.IO connection for WebRTC signaling
**Key Functions**:
- `joinRoom()` - Join a room
- `sendOffer()` - Send WebRTC offer
- `sendAnswer()` - Send WebRTC answer
- `sendIceCandidate()` - Send ICE candidate
- `sendChatMessage()` - Send chat message
- `disconnect()` - Close WebSocket connection

**Event Listeners**:
- `onUserJoined` - New peer joined
- `onUserLeft` - Peer left
- `onRoomParticipants` - List of current peers
- `onOffer` - Received offer
- `onAnswer` - Received answer
- `onIceCandidate` - Received ICE candidate
- `onChatMessage` - Received chat message

**When to use**: For all WebSocket communication

---

### `useWebRTC.ts`
**Purpose**: Manage WebRTC peer connections
**Key Functions**:
- `createPeerConnection()` - Create RTCPeerConnection
- `addLocalTrack()` - Add local media track
- `createOffer()` - Create WebRTC offer
- `createAnswer()` - Create WebRTC answer
- `setRemoteDescription()` - Set remote SDP
- `addIceCandidate()` - Add ICE candidate
- `closePeerConnection()` - Close single connection
- `closePeerConnections()` - Close all connections

**Configuration**:
- STUN servers: Google's public STUN servers
- RTCConfiguration with ICE servers

**When to use**: For WebRTC peer-to-peer setup

---

### `useRoomStore.ts`
**Purpose**: Zustand store for room state management
**State Properties**:
- `roomId` - Current room ID
- `peers` - Map of peer connections
- `localId` - Local peer/socket ID
- `connectionStatus` - 'waiting' | 'connecting' | 'connected'

**Store Functions**:
- `addPeer()` - Add peer to room
- `removePeer()` - Remove peer from room
- `setPeerTracks()` - Update peer's media tracks
- `setLocalId()` - Set local peer ID
- `setConnectionStatus()` - Update connection status
- `setRoomId()` - Set room ID
- `reset()` - Clear all state

**When to use**: Access room state throughout application

---

## 📚 Documentation Files

### `README.md`
Comprehensive project documentation including:
- Project overview
- Architecture explanation
- Feature list
- Installation instructions
- API reference
- Troubleshooting guide
- Performance considerations

**Read this**: For understanding the entire project

---

### `REQUIREMENTS_CHECKLIST.md`
Detailed verification of all 12 core requirements including:
- Implementation status
- Code locations
- Testing procedures
- Verification steps

**Read this**: To verify all requirements are implemented

---

### `QUICKSTART.md`
Quick start guide with:
- 5-minute setup instructions
- Docker commands
- Testing procedures
- Common issues and solutions

**Read this**: To get started quickly

---

### `SUBMISSION_SUMMARY.md`
Project delivery summary including:
- Artifacts delivered
- Requirements verification
- Architecture highlights
- File structure overview

**Read this**: For project overview and delivery checklist

---

## 🔍 File Search Guide

### Find code for specific feature:

**Video Display** → `components/VideoDisplay.tsx`

**Local Video** → `components/VideoDisplay.tsx`, `app/room/[roomId]/page.tsx`

**Remote Video** → `components/VideoDisplay.tsx`, `app/room/[roomId]/page.tsx`

**Mute Button** → `components/ControlPanel.tsx`, `lib/useUserMedia.ts`

**Camera Toggle** → `components/ControlPanel.tsx`, `lib/useUserMedia.ts`

**Hangup Button** → `components/ControlPanel.tsx`, `app/room/[roomId]/page.tsx`

**Status Display** → `components/StatusIndicator.tsx`, `lib/useRoomStore.ts`

**Chat** → `components/ChatPanel.tsx`, `app/room/[roomId]/page.tsx`

**WebSocket** → `lib/useSignaling.ts`, `server.ts`

**Peer Connections** → `lib/useWebRTC.ts`, `app/room/[roomId]/page.tsx`

**Room Logic** → `app/room/[roomId]/page.tsx`, `lib/useRoomStore.ts`

**Health Check** → `app/api/health/route.ts`

---

## 📊 Dependencies Reference

### Production Dependencies
- **next** - React framework
- **react** - UI library
- **react-dom** - DOM rendering
- **socket.io-client** - WebSocket client
- **socket.io** - WebSocket server
- **uuid** - UUID generation
- **zustand** - State management

### Dev Dependencies
- **typescript** - Type checking
- **@types/\*** - Type definitions
- **tailwindcss** - CSS framework
- **postcss** - CSS processor
- **autoprefixer** - CSS vendor prefixes
- **ts-node** - TypeScript execution

---

## 🎯 Common Tasks

### Add a new component
1. Create file in `/components/ComponentName.tsx`
2. Export as default function component
3. Import and use in room page

### Add a new hook
1. Create file in `/lib/useHookName.ts`
2. Export hook function
3. Import and use in components

### Add a new API endpoint
1. Create file in `/app/api/endpoint/route.ts`
2. Export GET, POST, etc. functions
3. Access via `/api/endpoint` URL

### Deploy to Docker
1. Ensure all changes are saved
2. Run `docker-compose up --build -d`
3. Check health at `curl http://localhost:3000/api/health`

---

**For Questions**: Refer to README.md or code comments

**Last Updated**: April 9, 2026
