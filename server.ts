import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { Server } from 'socket.io';

const dev = process.env.NODE_ENV !== 'production';
const app = next({ dev });
const handle = app.getRequestHandler();
const port = process.env.PORT || 3000;

// Store room data
const rooms = new Map<string, Set<string>>();
const userRooms = new Map<string, string>();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true);
    handle(req, res, parsedUrl);
  });

  const io = new Server(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    // Handle join-room event
    socket.on('join-room', (roomId: string) => {
      console.log(`User ${socket.id} joining room ${roomId}`);
      
      // Store room data
      if (!rooms.has(roomId)) {
        rooms.set(roomId, new Set());
      }
      rooms.get(roomId)!.add(socket.id);
      userRooms.set(socket.id, roomId);

      // Join the socket to a room
      socket.join(roomId);

      // Get existing participants in this room
      const existingParticipants = Array.from(rooms.get(roomId) || []).filter(
        (id) => id !== socket.id
      );

      // Send existing participants to the new user and notify them about the new user
      socket.emit('room-participants', existingParticipants);
      socket.to(roomId).emit('user-joined', socket.id);

      console.log(
        `Room ${roomId} now has ${rooms.get(roomId)!.size} participants`
      );
    });

    // Handle offer event
    socket.on('offer', (data: { to: string; offer: unknown }) => {
      console.log(`Offer from ${socket.id} to ${data.to}`);
      io.to(data.to).emit('offer', {
        offer: data.offer,
        from: socket.id,
      });
    });

    // Handle answer event
    socket.on('answer', (data: { to: string; answer: unknown }) => {
      console.log(`Answer from ${socket.id} to ${data.to}`);
      io.to(data.to).emit('answer', {
        answer: data.answer,
        from: socket.id,
      });
    });

    // Handle ICE candidate event
    socket.on('ice-candidate', (data: { to: string; candidate: unknown }) => {
      console.log(`ICE candidate from ${socket.id} to ${data.to}`);
      io.to(data.to).emit('ice-candidate', {
        candidate: data.candidate,
        from: socket.id,
      });
    });

    // Handle chat message event
    socket.on('chat-message', (data: { roomId: string; message: string; senderName: string }) => {
      console.log(`Chat message in room ${data.roomId} from ${socket.id}: ${data.message}`);
      socket.to(data.roomId).emit('chat-message', {
        message: data.message,
        senderName: data.senderName,
        senderId: socket.id,
        timestamp: new Date().toISOString(),
      });
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
      
      const roomId = userRooms.get(socket.id);
      if (roomId) {
        rooms.get(roomId)?.delete(socket.id);
        
        // Notify others in the room
        io.to(roomId).emit('user-left', socket.id);
        
        console.log(
          `User left room ${roomId}. Remaining: ${rooms.get(roomId)?.size || 0}`
        );
        
        // Clean up empty rooms
        if (rooms.get(roomId)?.size === 0) {
          rooms.delete(roomId);
        }
      }
      
      userRooms.delete(socket.id);
    });
  });

  httpServer.listen(port, () => {
    console.log(`> Ready on http://localhost:${port}`);
  });
});
