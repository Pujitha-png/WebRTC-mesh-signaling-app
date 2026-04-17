'use client';

import React, { useEffect, useRef } from 'react';

export interface RemoteVideoProps {
  disabled?: boolean;
}

interface VideoDisplayProps {
  remoteVideoContainer?: React.ReactNode;
  localVideoRef?: React.RefObject<HTMLVideoElement>;
  localMediaStream?: MediaStream | null;
  remoteStreams?: Map<string, MediaStream>;
  onRemoteVideoElementCreate?: (peerId: string, element: HTMLVideoElement) => void;
  onRemoteVideoElementRemove?: (peerId: string) => void;
}

export const VideoDisplay: React.FC<VideoDisplayProps> = ({
  localVideoRef,
  localMediaStream,
  remoteStreams = new Map(),
  onRemoteVideoElementCreate,
  onRemoteVideoElementRemove,
}) => {
  const remoteContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (localVideoRef && localMediaStream) {
      localVideoRef.current!.srcObject = localMediaStream;
    }
  }, [localMediaStream, localVideoRef]);

  useEffect(() => {
    const container = remoteContainerRef.current;
    if (!container) return;

    // Get all existing video elements in the container
    const existingVideos = new Set(
      Array.from(container.querySelectorAll('video')).map((el) =>
        el.getAttribute('data-peer-id')
      )
    );

    // Create video elements for new streams
    remoteStreams.forEach((stream, peerId) => {
      if (!existingVideos.has(peerId)) {
        const video = document.createElement('video');
        video.setAttribute('data-peer-id', peerId);
        video.srcObject = stream;
        video.autoplay = true;
        video.playsInline = true;
        video.muted = false;
        video.className = 'h-full w-full object-cover';

        const wrapper = document.createElement('div');
        wrapper.className = 'relative min-h-[160px] overflow-hidden rounded-xl border border-slate-200 bg-slate-950 shadow-md';
        wrapper.setAttribute('data-peer-id', peerId);
        wrapper.appendChild(video);

        container.appendChild(wrapper);
        onRemoteVideoElementCreate?.(peerId, video);
      }
    });

    // Remove video elements for streams that no longer exist
    Array.from(container.querySelectorAll('[data-peer-id]') as NodeListOf<HTMLElement>).forEach(
      (element) => {
        const peerId = element.getAttribute('data-peer-id');
        if (peerId && !remoteStreams.has(peerId)) {
          element.remove();
          onRemoteVideoElementRemove?.(peerId);
        }
      }
    );
  }, [remoteStreams, onRemoteVideoElementCreate, onRemoteVideoElementRemove]);

  const getGridClass = (): string => {
    const count = remoteStreams.size;
    if (count === 1) return 'grid-cols-1';
    if (count === 2) return 'grid-cols-1 md:grid-cols-2';
    if (count === 3) return 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3';
    if (count >= 4) return 'grid-cols-1 md:grid-cols-2';
    return 'grid-cols-1';
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-transparent">
      <div className="absolute inset-0 grid-noise opacity-20" />
      <div className="absolute -left-24 top-8 h-60 w-60 rounded-full bg-sky-300/30 blur-3xl" />
      <div className="absolute -right-16 bottom-10 h-56 w-56 rounded-full bg-emerald-300/25 blur-3xl" />

      <div className="relative flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto flex h-full max-w-7xl flex-col gap-4">
          <div className="glass-panel flex items-center justify-between rounded-2xl px-5 py-4">
            <p className="text-lg font-semibold text-slate-900">🎥 Room</p>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-3 py-1.5 text-xs font-medium text-slate-700">
              👥 {remoteStreams.size + 1}
            </div>
          </div>

          <div className="grid flex-1 gap-4">
            <div className="glass-panel relative overflow-hidden rounded-2xl p-3 sm:p-4">

              <div className="grid h-full gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
                <div className="relative min-h-[320px] overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-xl shadow-slate-300/50">
                  <div className="absolute left-4 top-4 z-10 rounded-full border border-slate-200 bg-white/90 px-3 py-1 text-xs font-medium text-slate-700">
                    You
                  </div>
                  <video
                    ref={localVideoRef}
                    data-test-id="local-video"
                    autoPlay
                    playsInline
                    muted
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3">
                  <div className="flex items-center justify-between px-1 pb-1 text-xs uppercase tracking-[0.3em] text-slate-500">
                    <span>Remote feeds</span>
                    <span>{remoteStreams.size}</span>
                  </div>
                  <div
                    data-test-id="remote-video-container"
                    ref={remoteContainerRef}
                    className={`remote-video-grid grid ${getGridClass()} gap-3 overflow-auto`}
                  >
                    {remoteStreams.size === 0 && (
                      <div className="flex min-h-[220px] items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
                        Waiting...
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
