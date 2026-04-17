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
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
      isConnectedRef.current = false;
    });

    socket.on('room-participants', (participants: string[]) => {
      console.log('Room participants:', participants);
      events.onRoomParticipants?.(participants);
    });

    socket.on('user-joined', (peerId: string) => {
      console.log('User joined:', peerId);
      events.onUserJoined?.(peerId);
    });

    socket.on('user-left', (peerId: string) => {
      console.log('User left:', peerId);
      events.onUserLeft?.(peerId);
    });

    socket.on('offer', (data: { offer: RTCSessionDescriptionInit; from: string }) => {
      console.log('Received offer from:', data.from);
      events.onOffer?.(data);
    });

    socket.on('answer', (data: { answer: RTCSessionDescriptionInit; from: string }) => {
      console.log('Received answer from:', data.from);
      events.onAnswer?.(data);
    });

    socket.on('ice-candidate', (data: { candidate: RTCIceCandidate; from: string }) => {
      console.log('Received ICE candidate from:', data.from);
      events.onIceCandidate?.(data);
    });

    socket.on('chat-message', (data: {
      message: string;
      senderName: string;
      senderId: string;
      timestamp: string;
    }) => {
      console.log('Received chat message:', data);
      events.onChatMessage?.(data);
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
    };
  }, []);

  const joinRoom = useCallback((roomId: string) => {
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
