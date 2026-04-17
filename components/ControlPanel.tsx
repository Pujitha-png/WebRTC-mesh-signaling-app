'use client';

import React, { useState, useEffect } from 'react';

interface ControlPanelProps {
  onMicToggle?: (enabled: boolean) => void;
  onCameraToggle?: (enabled: boolean) => void;
  onHangup?: () => void;
  getAudioEnabled?: () => boolean;
  getVideoEnabled?: () => boolean;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  onMicToggle,
  onCameraToggle,
  onHangup,
  getAudioEnabled,
  getVideoEnabled,
}) => {
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      const audioEnabled = getAudioEnabled?.() ?? true;
      const videoEnabled = getVideoEnabled?.() ?? true;
      setIsMuted(!audioEnabled);
      setIsCameraOff(!videoEnabled);
    }, 100);

    return () => clearInterval(interval);
  }, [getAudioEnabled, getVideoEnabled]);

  const handleMicClick = () => {
    const newState = !isMuted;
    setIsMuted(newState);
    onMicToggle?.(newState);
  };

  const handleCameraClick = () => {
    const newState = !isCameraOff;
    setIsCameraOff(newState);
    onCameraToggle?.(newState);
  };

  return (
    <div className="fixed bottom-5 left-1/2 z-20 flex -translate-x-1/2 gap-2 rounded-2xl border border-white/70 bg-white/90 p-2 shadow-xl shadow-sky-200/50 backdrop-blur">
      {/* Mute Button */}
      <button
        data-test-id="mute-mic-button"
        onClick={handleMicClick}
        className={`rounded-xl px-4 py-3 text-sm font-semibold transition ${
          isMuted
            ? 'bg-rose-600 text-white hover:bg-rose-700'
            : 'bg-sky-100 text-sky-800 hover:bg-sky-200'
        }`}
        title={isMuted ? 'Unmute' : 'Mute'}
      >
        {isMuted ? '🎤 Unmute' : '🎤 Mute'}
      </button>

      {/* Camera Toggle Button */}
      <button
        data-test-id="toggle-camera-button"
        onClick={handleCameraClick}
        className={`rounded-xl px-4 py-3 text-sm font-semibold transition ${
          isCameraOff
            ? 'bg-amber-600 text-white hover:bg-amber-700'
            : 'bg-cyan-100 text-cyan-800 hover:bg-cyan-200'
        }`}
        title={isCameraOff ? 'Turn On Camera' : 'Turn Off Camera'}
      >
        {isCameraOff ? '📷 Camera On' : '📷 Camera Off'}
      </button>

      {/* Hangup Button */}
      <button
        data-test-id="hangup-button"
        onClick={onHangup}
        className="rounded-xl bg-rose-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-800"
        title="End Call"
      >
        ❌ Leave
      </button>
    </div>
  );
};
