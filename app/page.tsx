'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';

export default function Home() {
  const [roomId, setRoomId] = useState('');
  const router = useRouter();

  const handleCreateRoom = () => {
    const newRoomId = uuidv4();
    router.push(`/room/${newRoomId}`);
  };

  const handleJoinRoom = () => {
    if (roomId.trim()) {
      router.push(`/room/${roomId}`);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-sky-100 via-cyan-50 to-emerald-100">
      <div className="mx-auto flex min-h-screen max-w-lg items-center px-5 py-12 sm:px-8">
        <section className="w-full rounded-3xl border border-white/70 bg-white/90 p-6 shadow-xl shadow-sky-200/50 backdrop-blur sm:p-8">
          <h1 className="mb-6 text-center text-2xl font-semibold text-slate-800 sm:text-3xl">
            🎥 Video Room
          </h1>

          <button
            onClick={handleCreateRoom}
            className="w-full rounded-xl bg-sky-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-sky-700"
          >
            ✨ Create New Room
          </button>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs uppercase tracking-[0.2em] text-slate-400">or</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <label htmlFor="roomId" className="text-sm font-medium text-slate-700">
            Room ID
          </label>
          <input
            id="roomId"
            type="text"
            placeholder="Paste room ID"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleJoinRoom()}
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
          />

          <button
            onClick={handleJoinRoom}
            disabled={!roomId.trim()}
            className="mt-4 w-full rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            🚪 Join Room
          </button>
        </section>
      </div>
    </main>
  );
}
