import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

export interface SignalingEvents {
  onUserJoined?: (peerId: string) => void;
  onUserLeft?: (peerId: string) => void;
  onRoomParticipants?: (participants: string[]) => void;
  onOffer?: (data: { offer: RTCSessionDescriptionInit; from: string }) => void;
  onAnswer?: (data: { answer: RTCSessionDescriptionInit; from: string }) => void;
  onIceCandidate?: (data: { candidate: RTCIceCandidate; from: string }) => void;
  onChatMessage?: (data: {
    message: string;
    senderName: string;
    senderId: string;
    timestamp: string;
  }) => void;
}

export function useSignaling(events: SignalingEvents) {
  const socketRef = useRef<Socket | null>(null);
  const isConnectedRef = useRef(false);
  const joinedRoomIdRef = useRef<string | null>(null);
  const eventsRef = useRef(events);

  useEffect(() => {
    eventsRef.current = events;
  }, [events]);

  useEffect(() => {
    // Initialize socket connection
    const socket = io(undefined, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    socket.on('connect', () => {
      console.log('Socket connected:', socket.id);
      isConnectedRef.current = true;

      // Re-join the last room on connect/reconnect to keep signaling/chat working.
      if (joinedRoomIdRef.current) {
        socket.emit('join-room', joinedRoomIdRef.current);
      }
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
      isConnectedRef.current = false;
    });

    socket.on('room-participants', (participants: string[]) => {
      console.log('Room participants:', participants);
      eventsRef.current.onRoomParticipants?.(participants);
    });

    socket.on('user-joined', (peerId: string) => {
      console.log('User joined:', peerId);
      eventsRef.current.onUserJoined?.(peerId);
    });

    socket.on('user-left', (peerId: string) => {
      console.log('User left:', peerId);
      eventsRef.current.onUserLeft?.(peerId);
    });

    socket.on('offer', (data: { offer: RTCSessionDescriptionInit; from: string }) => {
      console.log('Received offer from:', data.from);
      eventsRef.current.onOffer?.(data);
    });

    socket.on('answer', (data: { answer: RTCSessionDescriptionInit; from: string }) => {
      console.log('Received answer from:', data.from);
      eventsRef.current.onAnswer?.(data);
    });

    socket.on('ice-candidate', (data: { candidate: RTCIceCandidate; from: string }) => {
      console.log('Received ICE candidate from:', data.from);
      eventsRef.current.onIceCandidate?.(data);
    });

    socket.on('chat-message', (data: {
      message: string;
      senderName: string;
      senderId: string;
      timestamp: string;
    }) => {
      console.log('Received chat message:', data);
      eventsRef.current.onChatMessage?.(data);
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
    };
  }, []);

  const joinRoom = useCallback((roomId: string) => {
    joinedRoomIdRef.current = roomId;

    if (socketRef.current && isConnectedRef.current) {
      socketRef.current.emit('join-room', roomId);
    }
  }, []);

  const sendOffer = useCallback(
    (to: string, offer: RTCSessionDescriptionInit) => {
      if (socketRef.current && isConnectedRef.current) {
        socketRef.current.emit('offer', { to, offer });
      }
    },
    []
  );

  const sendAnswer = useCallback(
    (to: string, answer: RTCSessionDescriptionInit) => {
      if (socketRef.current && isConnectedRef.current) {
        socketRef.current.emit('answer', { to, answer });
      }
    },
    []
  );

  const sendIceCandidate = useCallback(
    (to: string, candidate: RTCIceCandidate) => {
      if (socketRef.current && isConnectedRef.current) {
        socketRef.current.emit('ice-candidate', { to, candidate });
      }
    },
    []
  );

  const sendChatMessage = useCallback(
    (roomId: string, message: string, senderName: string) => {
      if (socketRef.current && isConnectedRef.current) {
        socketRef.current.emit('chat-message', { roomId, message, senderName });
      }
    },
    []
  );

  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
    }
    joinedRoomIdRef.current = null;
  }, []);

  return {
    joinRoom,
    sendOffer,
    sendAnswer,
    sendIceCandidate,
    sendChatMessage,
    disconnect,
    isConnected: isConnectedRef.current,
  };
}
