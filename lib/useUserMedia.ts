import { useState, useCallback, useEffect, useRef } from 'react';

export interface UseUserMediaOptions {
  audio?: boolean;
  video?: boolean;
}

export function useUserMedia(options: UseUserMediaOptions = { audio: true, video: true }) {
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);

  const getMedia = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: options.audio,
        video: options.video ? { width: { ideal: 1280 }, height: { ideal: 720 } } : false,
      });

      streamRef.current = stream;
      setMediaStream(stream);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to get user media');
      setError(error);
      console.error('Error accessing media devices:', error);
    } finally {
      setIsLoading(false);
    }
  }, [options.audio, options.video]);

  const stopMedia = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setMediaStream(null);
    }
  }, []);

  const muteAudio = useCallback(() => {
    if (mediaStream) {
      const audioTracks = mediaStream.getAudioTracks();
      audioTracks.forEach((track) => {
        track.enabled = false;
      });
    }
  }, [mediaStream]);

  const unmuteAudio = useCallback(() => {
    if (mediaStream) {
      const audioTracks = mediaStream.getAudioTracks();
      audioTracks.forEach((track) => {
        track.enabled = true;
      });
    }
  }, [mediaStream]);

  const toggleAudio = useCallback(() => {
    if (mediaStream) {
      const audioTracks = mediaStream.getAudioTracks();
      const isEnabled = audioTracks[0]?.enabled ?? true;
      audioTracks.forEach((track) => {
        track.enabled = !isEnabled;
      });
    }
  }, [mediaStream]);

  const disableVideo = useCallback(() => {
    if (mediaStream) {
      const videoTracks = mediaStream.getVideoTracks();
      videoTracks.forEach((track) => {
        track.enabled = false;
      });
    }
  }, [mediaStream]);

  const enableVideo = useCallback(() => {
    if (mediaStream) {
      const videoTracks = mediaStream.getVideoTracks();
      videoTracks.forEach((track) => {
        track.enabled = true;
      });
    }
  }, [mediaStream]);

  const toggleVideo = useCallback(() => {
    if (mediaStream) {
      const videoTracks = mediaStream.getVideoTracks();
      const isEnabled = videoTracks[0]?.enabled ?? true;
      videoTracks.forEach((track) => {
        track.enabled = !isEnabled;
      });
    }
  }, [mediaStream]);

  const getAudioEnabled = useCallback(() => {
    if (mediaStream) {
      const audioTracks = mediaStream.getAudioTracks();
      return audioTracks[0]?.enabled ?? false;
    }
    return false;
  }, [mediaStream]);

  const getVideoEnabled = useCallback(() => {
    if (mediaStream) {
      const videoTracks = mediaStream.getVideoTracks();
      return videoTracks[0]?.enabled ?? false;
    }
    return false;
  }, [mediaStream]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopMedia();
    };
  }, [stopMedia]);

  return {
    mediaStream,
    error,
    isLoading,
    getMedia,
    stopMedia,
    muteAudio,
    unmuteAudio,
    toggleAudio,
    disableVideo,
    enableVideo,
    toggleVideo,
    getAudioEnabled,
    getVideoEnabled,
  };
}
