'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { VideoDisplay } from '@/components/VideoDisplay';
import { ControlPanel } from '@/components/ControlPanel';
import { StatusIndicator } from '@/components/StatusIndicator';
import { ChatPanel, ChatMessage } from '@/components/ChatPanel';
import { useUserMedia } from '@/lib/useUserMedia';
import { useSignaling } from '@/lib/useSignaling';
import { useWebRTC } from '@/lib/useWebRTC';
import { useRoomStore } from '@/lib/useRoomStore';

export default function RoomPage() {
  const router = useRouter();
  const params = useParams();
  const roomId = params.roomId as string;
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const [remoteStreams, setRemoteStreams] = useState<Map<string, MediaStream>>(new Map());
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [userName] = useState(() => `User-${uuidv4().slice(0, 8)}`);
  
  const remoteStreamsRef = useRef<Map<string, MediaStream>>(new Map());
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const iceCandidateQueuesRef = useRef<Map<string, RTCIceCandidate[]>>(new Map());

  const roomStore = useRoomStore();
  const { mediaStream, getMedia, stopMedia, toggleAudio, toggleVideo, getAudioEnabled, getVideoEnabled } =
    useUserMedia({ audio: true, video: true });

  const {
    createPeerConnection,
    addLocalTrack,
    createOffer,
    createAnswer,
    setRemoteDescription,
    addIceCandidate,
    closePeerConnection,
    closePeerConnections,
  } = useWebRTC();

  const signalingEvents = {
    onUserJoined: async (peerId: string) => {
      console.log('User joined:', peerId);
      roomStore.addPeer(peerId);
      roomStore.setConnectionStatus('connecting');
    },

    onUserLeft: (peerId: string) => {
      console.log('User left:', peerId);
      removePeerConnection(peerId);
    },

    onRoomParticipants: async (participants: string[]) => {
      console.log('Room participants:', participants);

      // Enter explicit connecting state when peers already exist.
      roomStore.setConnectionStatus(participants.length > 0 ? 'connecting' : 'waiting');
      
      // Add all existing participants
      participants.forEach((peerId) => {
        roomStore.addPeer(peerId);
      });

      // Create connections with all existing participants
      for (const peerId of participants) {
        await setupPeerConnection(peerId, true);
      }
    },

    onOffer: async (data: { offer: RTCSessionDescriptionInit; from: string }) => {
      console.log('Received offer from:', data.from);
      const { from, offer } = data;

      // If no peer connection exists, create one
      if (!peerConnectionsRef.current.has(from)) {
        await setupPeerConnection(from, false);
      }

      // Set remote description
      await setRemoteDescription(from, offer);

      // Create and send answer
      const answer = await createAnswer(from);
      if (answer) {
        signaling.sendAnswer(from, answer);
      }

      // Process queued ICE candidates
      const queuedCandidates = iceCandidateQueuesRef.current.get(from) || [];
      for (const candidate of queuedCandidates) {
        await addIceCandidate(from, candidate);
      }
      iceCandidateQueuesRef.current.delete(from);
    },

    onAnswer: async (data: { answer: RTCSessionDescriptionInit; from: string }) => {
      console.log('Received answer from:', data.from);
      const { from, answer } = data;

      await setRemoteDescription(from, answer);

      // Process queued ICE candidates
      const queuedCandidates = iceCandidateQueuesRef.current.get(from) || [];
      for (const candidate of queuedCandidates) {
        await addIceCandidate(from, candidate);
      }
      iceCandidateQueuesRef.current.delete(from);

      roomStore.setConnectionStatus('connected');
    },

    onIceCandidate: async (data: { candidate: RTCIceCandidate; from: string }) => {
      console.log('Received ICE candidate from:', data.from);
      const { from, candidate } = data;

      const peerConnection = peerConnectionsRef.current.get(from);
      if (!peerConnection) {
        // Queue the candidate if peer connection doesn't exist yet
        if (!iceCandidateQueuesRef.current.has(from)) {
          iceCandidateQueuesRef.current.set(from, []);
        }
        iceCandidateQueuesRef.current.get(from)!.push(candidate);
      } else {
        await addIceCandidate(from, candidate);
      }
    },

    onChatMessage: (data: {
      message: string;
      senderName: string;
      senderId: string;
      timestamp: string;
    }) => {
      console.log('Chat message received:', data);
      setChatMessages((prev) => [
        ...prev,
        {
          id: uuidv4(),
          ...data,
        },
      ]);
    },
  };

  const signaling = useSignaling(signalingEvents);

  const setupPeerConnection = async (peerId: string, initiator: boolean) => {
    console.log(`Setting up peer connection with ${peerId} (initiator: ${initiator})`);

    // Check if connection already exists
    if (peerConnectionsRef.current.has(peerId)) {
      console.log(`Peer connection already exists for ${peerId}`);
      return;
    }

    // Create peer connection
    const peerConnection = createPeerConnection(peerId, (stream) => {
      console.log('Remote stream received from:', peerId);
      remoteStreamsRef.current.set(peerId, stream);
      setRemoteStreams(new Map(remoteStreamsRef.current));
      roomStore.setConnectionStatus('connected');
    });

    if (!peerConnection) {
      console.error('Failed to create peer connection');
      return;
    }

    peerConnectionsRef.current.set(peerId, peerConnection);

    // Add local tracks
    if (mediaStream) {
      mediaStream.getTracks().forEach((track) => {
        addLocalTrack(peerId, track, mediaStream);
      });
    }

    // Set up ICE candidate handler
    peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        console.log('Sending ICE candidate to:', peerId);
        signaling.sendIceCandidate(peerId, event.candidate);
      }
    };

    // If initiator, create and send offer
    if (initiator) {
      const offer = await createOffer(peerId);
      if (offer) {
        signaling.sendOffer(peerId, offer);
      }
    }
  };

  const removePeerConnection = (peerId: string) => {
    console.log('Removing peer connection:', peerId);

    // Close the peer connection
    closePeerConnection(peerId);
    peerConnectionsRef.current.delete(peerId);

    // Remove remote stream
    remoteStreamsRef.current.delete(peerId);
    setRemoteStreams(new Map(remoteStreamsRef.current));

    // Remove from store
    roomStore.removePeer(peerId);
  };

  // Initialize room
  useEffect(() => {
    if (!roomId) return;

    console.log('Initializing room:', roomId);
    roomStore.setRoomId(roomId);

    // Get local media
    getMedia();

    return () => {
      console.log('Cleaning up room');
      stopMedia();
      closePeerConnections();
      signaling.disconnect();
      setChatMessages([]);
      remoteStreamsRef.current.clear();
      setRemoteStreams(new Map());
      roomStore.reset();
    };
  }, [roomId]);

  // Join room after media is ready
  useEffect(() => {
    if (mediaStream && roomId) {
      console.log('Joining room with media stream');
      signaling.joinRoom(roomId);
    }
  }, [mediaStream, roomId]);

  const handleHangup = () => {
    console.log('Hanging up');
    stopMedia();
    closePeerConnections();
    signaling.disconnect();
    router.push('/');
  };

  const handleSendChatMessage = (message: string) => {
    signaling.sendChatMessage(roomId, message, userName);

    // Add message to local chat log
    setChatMessages((prev) => [
      ...prev,
      {
        id: uuidv4(),
        message,
        senderName: 'You',
        senderId: 'local',
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  const handleMicToggle = (isMuted: boolean) => {
    if (isMuted) {
      toggleAudio();
    } else {
      toggleAudio();
    }
  };

  const handleCameraToggle = (isOff: boolean) => {
    if (isOff) {
      toggleVideo();
    } else {
      toggleVideo();
    }
  };

  return (
    <div className="h-screen w-full bg-gradient-to-br from-sky-100 via-cyan-50 to-emerald-100">
      <VideoDisplay
        localVideoRef={localVideoRef}
        localMediaStream={mediaStream}
        remoteStreams={remoteStreams}
      />

      <StatusIndicator
        connectionStatus={roomStore.connectionStatus}
        participantCount={roomStore.peers.size}
      />

      <ControlPanel
        onMicToggle={handleMicToggle}
        onCameraToggle={handleCameraToggle}
        onHangup={handleHangup}
        getAudioEnabled={getAudioEnabled}
        getVideoEnabled={getVideoEnabled}
      />

      <ChatPanel
        isOpen={isChatOpen}
        onToggle={() => setIsChatOpen(!isChatOpen)}
        onSendMessage={handleSendChatMessage}
        messages={chatMessages}
        userName={userName}
      />
    </div>
  );
}
