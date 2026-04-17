'use client';

import React from 'react';

interface StatusIndicatorProps {
  connectionStatus: 'waiting' | 'connecting' | 'connected';
  participantCount?: number;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  connectionStatus,
  participantCount = 0,
}) => {
  const baseClass = 'fixed left-4 top-4 z-20 flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium shadow-lg backdrop-blur sm:left-6 sm:top-6';

  return (
    <>
      {connectionStatus === 'waiting' && (
        <div
          data-test-id="status-waiting"
          className={`${baseClass} border-amber-200 bg-amber-50/95 text-amber-800`}
        >
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-amber-500" />
          <span>Waiting...</span>
        </div>
      )}

      {connectionStatus === 'connecting' && (
        <div
          data-test-id="status-connecting"
          className={`${baseClass} border-sky-200 bg-sky-50/95 text-sky-800`}
        >
          <span className="h-2.5 w-2.5 animate-spin rounded-full border-2 border-sky-600 border-t-transparent" />
          <span>Connecting...</span>
        </div>
      )}

      {connectionStatus === 'connected' && (
        <div
          data-test-id="status-connected"
          className={`${baseClass} border-emerald-200 bg-emerald-50/95 text-emerald-800`}
        >
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          <span>Connected · {participantCount}</span>
        </div>
      )}
    </>
  );
};
