import { useState, useCallback, useRef, useEffect } from 'react';

export interface PeerConnection {
  peerId: string;
  connection: RTCPeerConnection;
  dataChannel: RTCDataChannel | null;
}

const configuredStunServer =
  process.env.NEXT_PUBLIC_STUN_SERVER || 'stun:stun.l.google.com:19302';

const ICE_SERVERS = {
  iceServers: [
    {
      urls: [
        configuredStunServer,
        'stun:stun.l.google.com:19302',
        'stun:stun1.l.google.com:19302',
        'stun:stun2.l.google.com:19302',
        'stun:stun3.l.google.com:19302',
        'stun:stun4.l.google.com:19302',
      ],
    },
  ],
};

export function useWebRTC() {
  const [peerConnections, setPeerConnections] = useState<Map<string, PeerConnection>>(new Map());
  const peerConnectionsRef = useRef<Map<string, PeerConnection>>(new Map());

  const createPeerConnection = useCallback(
    (peerId: string, onRemoteStream?: (stream: MediaStream) => void) => {
      try {
        const peerConnection = new RTCPeerConnection({
          iceServers: ICE_SERVERS.iceServers,
        });

        peerConnection.onicecandidate = (event) => {
          if (event.candidate) {
            console.log('ICE candidate generated:', event.candidate);
          }
        };

        peerConnection.ontrack = (event) => {
          console.log('Remote track received:', event.track.kind);
          onRemoteStream?.(event.streams[0]);
        };

        peerConnection.onconnectionstatechange = () => {
          console.log(`Connection state with ${peerId}:`, peerConnection.connectionState);
        };

        peerConnection.onicecandidateerror = (event) => {
          console.error('ICE candidate error:', event);
        };

        const newPeerConnection: PeerConnection = {
          peerId,
          connection: peerConnection,
          dataChannel: null,
        };

        const updatedConnections = new Map(peerConnectionsRef.current);
        updatedConnections.set(peerId, newPeerConnection);
        peerConnectionsRef.current = updatedConnections;
        setPeerConnections(updatedConnections);

        return peerConnection;
      } catch (error) {
        console.error('Error creating peer connection:', error);
        return null;
      }
    },
    []
  );

  const addLocalTrack = useCallback(
    (peerId: string, track: MediaStreamTrack, stream: MediaStream) => {
      const peerConnection = peerConnectionsRef.current.get(peerId);
      if (peerConnection) {
        try {
          peerConnection.connection.addTrack(track, stream);
          console.log(`Added ${track.kind} track to peer ${peerId}`);
        } catch (error) {
          console.error('Error adding track:', error);
        }
      }
    },
    []
  );

  const createOffer = useCallback(async (peerId: string) => {
    const peerConnection = peerConnectionsRef.current.get(peerId);
    if (!peerConnection) return null;

    try {
      const offer = await peerConnection.connection.createOffer();
      await peerConnection.connection.setLocalDescription(offer);
      console.log('Offer created for peer:', peerId);
      return offer;
    } catch (error) {
      console.error('Error creating offer:', error);
      return null;
    }
  }, []);

  const createAnswer = useCallback(async (peerId: string) => {
    const peerConnection = peerConnectionsRef.current.get(peerId);
    if (!peerConnection) return null;

    try {
      const answer = await peerConnection.connection.createAnswer();
      await peerConnection.connection.setLocalDescription(answer);
      console.log('Answer created for peer:', peerId);
      return answer;
    } catch (error) {
      console.error('Error creating answer:', error);
      return null;
    }
  }, []);

  const setRemoteDescription = useCallback(
    async (peerId: string, description: RTCSessionDescriptionInit) => {
      const peerConnection = peerConnectionsRef.current.get(peerId);
      if (!peerConnection) return false;

      try {
        await peerConnection.connection.setRemoteDescription(
          new RTCSessionDescription(description)
        );
        console.log('Remote description set for peer:', peerId);
        return true;
      } catch (error) {
        console.error('Error setting remote description:', error);
        return false;
      }
    },
    []
  );

  const addIceCandidate = useCallback(async (peerId: string, candidate: RTCIceCandidate) => {
    const peerConnection = peerConnectionsRef.current.get(peerId);
    if (!peerConnection) return false;

    try {
      if (candidate) {
        await peerConnection.connection.addIceCandidate(candidate);
        console.log('ICE candidate added for peer:', peerId);
      }
      return true;
    } catch (error) {
      console.error('Error adding ICE candidate:', error);
      return false;
    }
  }, []);

  const closePeerConnection = useCallback((peerId: string) => {
    const peerConnection = peerConnectionsRef.current.get(peerId);
    if (peerConnection) {
      try {
        peerConnection.connection.close();
        console.log('Peer connection closed for:', peerId);

        const updatedConnections = new Map(peerConnectionsRef.current);
        updatedConnections.delete(peerId);
        peerConnectionsRef.current = updatedConnections;
        setPeerConnections(updatedConnections);
      } catch (error) {
        console.error('Error closing peer connection:', error);
      }
    }
  }, []);

  const closePeerConnections = useCallback(() => {
    peerConnectionsRef.current.forEach((peerConnection) => {
      try {
        peerConnection.connection.close();
      } catch (error) {
        console.error('Error closing peer connection:', error);
      }
    });
    peerConnectionsRef.current.clear();
    setPeerConnections(new Map());
  }, []);

  const getPeerConnection = useCallback((peerId: string) => {
    return peerConnectionsRef.current.get(peerId)?.connection || null;
  }, []);

  const getConnectionState = useCallback((peerId: string) => {
    const peerConnection = peerConnectionsRef.current.get(peerId);
    return peerConnection?.connection.connectionState || null;
  }, []);

  const setupIceCandidateHandler = useCallback(
    (peerId: string, onIceCandidate: (candidate: RTCIceCandidate | null) => void) => {
      const peerConnection = peerConnectionsRef.current.get(peerId);
      if (peerConnection) {
        peerConnection.connection.onicecandidate = (event) => {
          onIceCandidate(event.candidate);
        };
      }
    },
    []
  );

  return {
    peerConnections,
    createPeerConnection,
    addLocalTrack,
    createOffer,
    createAnswer,
    setRemoteDescription,
    addIceCandidate,
    closePeerConnection,
    closePeerConnections,
    getPeerConnection,
    getConnectionState,
    setupIceCandidateHandler,
  };
}
