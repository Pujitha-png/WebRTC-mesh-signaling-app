# WebRTC Mesh Signaling App

A modern, scalable video chat application built with Next.js and WebRTC. This application enables real-time peer-to-peer video communication using a mesh topology, allowing up to 4 participants to connect directly with each other.

## Overview

This application combines the power of WebRTC for peer-to-peer communication with a custom signaling server built on Socket.IO and Next.js. The architecture supports:

- **Real-time video and audio streaming** between multiple peers
- **Mesh topology** where each participant connects directly to every other participant
- **Interactive Connectivity Establishment (ICE)** for NAT traversal using STUN servers
- **Text chat** for real-time messaging
- **Media controls** for muting audio, toggling video, and ending calls
- **Docker containerization** for easy deployment

## Architecture

### Components

1. **Custom Server (`server.ts`)**
   - HTTP server with integrated WebSocket support via Socket.IO
   - Handles signaling events for WebRTC negotiation
   - Manages room state and peer discovery

2. **Next.js Frontend**
   - App Router with TypeScript
   - Dynamic room pages with UUIDs
   - Real-time state management with Zustand

3. **WebRTC Implementation**
   - Peer-to-peer connections using RTCPeerConnection
   - Offer/answer SDP exchange  
   - ICE candidate trickling for faster connection establishment
   - Mesh topology support for up to 4 participants

4. **Signaling Flow**
   ```
   User A              Signaling Server       User B
   │                        │                  │
   ├─────────────────────────>│                 │
   │   join-room (roomId)     │                 │
   │                        ├─────────────────>│
   │                        │   user-joined    │
   │                        │                  ├──┐
   │                        │                  │  │ Create PeerConnection
   │<────────────────────────┤   offer          │  │ & send offer
   │  offer                 │<─────────────────┤<─┘
   │                        │                  │
   ├──┐                     │                  │
   │  │ Create PeerConnection│                  │
   │  │ Set Remote SDP       │                  │
   │  │ Create Answer       │                  │
   │<─┘                     │                  │
   ├─────────────────────────>│                 │
   │   answer               ├─────────────────>│
   │                        │   answer         │
   │                        │                  ├──┐
   │                        │                  │  │ Set Remote SDP
   │                        │                  │<─┘
   │<────────────────────────┤   ice-candidate  │
   │  ice-candidate         │                  │
   │                        │                  │
   │<──────────────────────────────────────────│
   │   P2P Connection Established              │
   │   (Video/Audio Streaming Begins)          │
   │                        │                  │
   ```

## Project Structure

```
webrtc-mesh-signaling-app/
├── app/
│   ├── api/
│   │   └── health/
│   │       └── route.ts              # Health check endpoint
│   ├── room/
│   │   └── [roomId]/
│   │       └── page.tsx              # Room page component
│   ├── globals.css                   # Global styles
│   ├── layout.tsx                    # Root layout
│   └── page.tsx                      # Home page
├── components/
│   ├── VideoDisplay.tsx              # Video rendering component
│   ├── ControlPanel.tsx              # Control buttons
│   ├── StatusIndicator.tsx           # Connection status
│   └── ChatPanel.tsx                 # Chat functionality
├── lib/
│   ├── useUserMedia.ts               # Media stream hook
│   ├── useSignaling.ts               # Socket.IO signaling hook
│   ├── useWebRTC.ts                  # WebRTC peer connection hook
│   └── useRoomStore.ts               # Zustand store for room state
├── public/                           # Static assets
├── Dockerfile                        # Docker image definition
├── docker-compose.yml                # Docker Compose configuration
├── .env.example                      # Environment variables template
├── server.ts                         # Custom server with Socket.IO
├── package.json                      # Dependencies and scripts
├── tsconfig.json                     # TypeScript configuration
├── tsconfig.server.json              # Server-specific TypeScript config
├── next.config.js                    # Next.js configuration
├── tailwind.config.js                # Tailwind CSS configuration
├── postcss.config.js                 # PostCSS configuration
└── README.md                         # This file
```

## Features

### Video Chat
- Real-time video and audio streaming
- Support for up to 4 concurrent participants
- Automatic peer discovery and connection management
- Direct P2P connections for low latency

### Media Controls
- **Mute/Unmute Microphone** - Toggle audio transmission
- **On/Off Camera** - Toggle video transmission
- **Hang Up** - End the call and disconnect

### Connection Status
- **Waiting** - No other participants in the room
- **Connecting** - Establishing peer connections
- **Connected** - Active peer connections

### Text Chat
- Real-time messaging within the room
- Message history display
- Timestamp and sender information for each message

### Responsive UI
- Clean, modern design using Tailwind CSS
- Works on desktop and mobile devices
- Picture-in-picture local video view
- Grid layout for remote video streams

### Containerization
- Docker image for consistent deployment
- Docker Compose for easy setup and orchestration
- Health checks for container monitoring

## Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn
- Docker and Docker Compose (for containerized deployment)
- Modern browser with WebRTC support (Chrome, Firefox, Safari, Edge)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd webrtc-mesh-signaling-app
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```

### Development

Run the development server with TypeScript compilation:

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Building

Build the production bundle:

```bash
npm run build
```

### Production Deployment

1. **Using Docker Compose (Recommended)**
   ```bash
   docker-compose up --build -d
   ```

   The application will be available at `http://localhost:3000`

2. **Manual build and run**
   ```bash
   npm run build
   npm start
   ```

## Environment Variables

- **PORT** (default: 3000) - Server port
- **NEXT_PUBLIC_STUN_SERVER** (default: stun:stun.l.google.com:19302) - STUN server for NAT traversal

See `.env.example` for all available variables.

## How to Use

### Creating a Room

1. Navigate to `http://localhost:3000`
2. Click "Create New Room"
3. Share the room URL with others

### Joining a Room

1. Use the room URL shared by another participant
2. Grant permission for camera and microphone access
3. Wait for other participants to join

### During a Call

- **Mute Microphone**: Click the microphone button to toggle audio
- **Toggle Camera**: Click the camera button to toggle video
- **Send Chat**: Click the chat button and type messages
- **End Call**: Click the red phone button to end the call

### Multi-peer Calls

- Invite up to 3 more participants (4 total)
- Each participant sees video from all others in a grid layout
- Local video appears in picture-in-picture at bottom-right

## Technical Implementation

### WebRTC Signaling Flow

1. **Room Creation**
   - User creates or joins a room using a UUID
   - Socket.IO connection is established

2. **Peer Discovery**
   - Server sends list of existing participants to new user
   - New user receives `room-participants` event
   - Existing users receive `user-joined` event

3. **Connection Setup**
   - Initiating peer creates RTCPeerConnection
   - Creates SDP offer and sends via signaling
   - Other peer receives offer, creates answer
   - Both peers add ICE candidates as they're discovered

4. **Media Exchange**
   - Local media stream is added to peer connection
   - Remote media stream is received via `ontrack` callback
   - Video elements are dynamically created and removed

### State Management

Zustand store manages:
- Room ID and local peer ID
- Connected peer list
- Connection status (waiting/connecting/connected)
- Peer information (ID, tracks)

### Best Practices Implemented

- **Resource Cleanup**: Proper cleanup of media streams and peer connections
- **Error Handling**: Comprehensive error logging and user feedback
- **ICE Trickling**: Candidates sent as discovered for faster connection
- **Connection Pooling**: Reuses existing connections, avoids duplicates
- **Security**: CORS configured, no hardcoded credentials

## Troubleshooting

### Video not appearing
1. Check browser console for errors
2. Verify microphone/camera permissions granted
3. Check `chrome://webrtc-internals` for connection status
4. Ensure STUN server is accessible

### Connection issues
1. Check WebSocket connection status in Network tab
2. Verify firewall allows WebSocket traffic (port 3000)
3. Check server logs for signaling errors
4. Try a different STUN server if Google's is blocked

### Audio/Video not working
1. Verify media device permissions
2. Test devices in browser settings
3. Check that only one tab has media access
4. Restart browser if devices are in use elsewhere

### Docker issues
1. Ensure Docker daemon is running
2. Check health check status: `docker ps`
3. View logs: `docker-compose logs -f`
4. Rebuild image: `docker-compose build --no-cache`

## Scalability Considerations

The mesh topology is simple but has limitations:
- Connection count grows as O(n²) where n = participants
- Each participant manages n-1 peer connections
- 4 participants = 12 total connections (each has 3)
- 8 participants = 56 total connections (each has 7)

For larger calls, consider:
- **SFU (Selective Forwarding Unit)** - Media server routes streams
- **MCU (Multipoint Control Unit)** - Server mixes/transcodes streams
- **Hybrid approach** - Client-managed mesh for small groups, server-based for larger

## API Reference

### Socket.IO Events

**Client → Server**
- `join-room` - Join a room (payload: roomId)
- `offer` - Send WebRTC offer (payload: {to, offer})
- `answer` - Send WebRTC answer (payload: {to, answer})
- `ice-candidate` - Send ICE candidate (payload: {to, candidate})
- `chat-message` - Send chat message (payload: {roomId, message, senderName})

**Server → Client**
- `room-participants` - List of existing participants (payload: [peerId, ...])
- `user-joined` - New participant joined (payload: peerId)
- `user-left` - Participant left (payload: peerId)
- `offer` - Received offer (payload: {offer, from})
- `answer` - Received answer (payload: {answer, from})
- `ice-candidate` - Received ICE candidate (payload: {candidate, from})
- `chat-message` - Received chat message (payload: {message, senderName, senderId, timestamp})

### REST API Endpoints

- `GET /api/health` - Health check (returns 200 OK)

## Testing

Manual testing steps:

1. **Single peer call**
   - Open room in one browser
   - Verify local video appears
   - Verify "Waiting for others" status

2. **Two peer call**
   - Open same room in another browser
   - Verify both see each other's video
   - Test mute/camera toggle
   - Send chat messages

3. **Multi-peer call**
   - Open same room in up to 4 browsers
   - Verify all connections are bidirectional
   - Verify video grid layout
   - Test each control feature

## Performance Tips

- Use hardware acceleration in browser settings
- Close other video applications
- Use wired connection for testing (more stable than WiFi)
- Monitor CPU usage with Chrome DevTools

## Security Notes

### Current Implementation
- CORS: Allows all origins (configure for production)
- No authentication required (add for production)
- STUN server: Google's public servers (publicly available)

### Production Recommendations
- Use HTTPS/WSS for encrypted connections
- Implement authentication/authorization
- Restrict CORS origins
- Consider self-hosted TURN server
- Use VPN for sensitive calls
- Implement audit logging

## License

MIT

## Support

For issues or questions:
1. Check the Troubleshooting section
2. Review browser console for errors
3. Check `/api/health` endpoint for server status
4. Review Socket.IO connection in Network tab

## Future Enhancements

- Screen sharing support
- Recording functionality
- Bandwidth optimization
- Server-based SFU topology option
- User authentication
- Room persistence and history
- Analytics and metrics
- Mobile app (React Native)

---

**Last Updated**: April 2026

**Built with**: Next.js, TypeScript, WebRTC, Socket.IO, Tailwind CSS, Zustand
