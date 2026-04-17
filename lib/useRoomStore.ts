import { create } from 'zustand';

interface PeerInfo {
  peerId: string;
  videoTrack: MediaStreamTrack | null;
  audioTrack: MediaStreamTrack | null;
}

interface RoomState {
  roomId: string;
  peers: Map<string, PeerInfo>;
  localId: string | null;
  connectionStatus: 'waiting' | 'connecting' | 'connected';
  addPeer: (peerId: string) => void;
  removePeer: (peerId: string) => void;
  setPeerTracks: (peerId: string, videoTrack: MediaStreamTrack | null, audioTrack: MediaStreamTrack | null) => void;
  setLocalId: (localId: string) => void;
  setConnectionStatus: (status: 'waiting' | 'connecting' | 'connected') => void;
  setRoomId: (roomId: string) => void;
  reset: () => void;
}

export const useRoomStore = create<RoomState>((set) => ({
  roomId: '',
  peers: new Map(),
  localId: null,
  connectionStatus: 'waiting',

  addPeer: (peerId: string) =>
    set((state) => {
      const newPeers = new Map(state.peers);
      if (!newPeers.has(peerId)) {
        newPeers.set(peerId, { peerId, videoTrack: null, audioTrack: null });
      }
      return { peers: newPeers };
    }),

  removePeer: (peerId: string) =>
    set((state) => {
      const newPeers = new Map(state.peers);
      newPeers.delete(peerId);
      const hasRemotePeers = newPeers.size > 0;
      return {
        peers: newPeers,
        connectionStatus: hasRemotePeers ? state.connectionStatus : 'waiting',
      };
    }),

  setPeerTracks: (peerId: string, videoTrack: MediaStreamTrack | null, audioTrack: MediaStreamTrack | null) =>
    set((state) => {
      const newPeers = new Map(state.peers);
      const peerInfo = newPeers.get(peerId);
      if (peerInfo) {
        peerInfo.videoTrack = videoTrack;
        peerInfo.audioTrack = audioTrack;
      }
      return { peers: newPeers };
    }),

  setLocalId: (localId: string) => set({ localId }),

  setConnectionStatus: (status: 'waiting' | 'connecting' | 'connected') =>
    set({ connectionStatus: status }),

  setRoomId: (roomId: string) => set({ roomId }),

  reset: () =>
    set({
      roomId: '',
      peers: new Map(),
      localId: null,
      connectionStatus: 'waiting',
    }),
}));
