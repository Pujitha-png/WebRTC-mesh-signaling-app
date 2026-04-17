'use client';

import React, { useState, useRef, useEffect } from 'react';

export interface ChatMessage {
  id: string;
  message: string;
  senderName: string;
  senderId: string;
  timestamp: string;
}

interface ChatPanelProps {
  isOpen: boolean;
  onToggle?: () => void;
  onSendMessage?: (message: string) => void;
  messages?: ChatMessage[];
  userName?: string;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({
  isOpen,
  onToggle,
  onSendMessage,
  messages = [],
  userName = 'You',
}) => {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = () => {
    if (inputValue.trim()) {
      onSendMessage?.(inputValue);
      setInputValue('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <>
      {/* Chat Toggle Button */}
      <button
        onClick={onToggle}
        className="fixed bottom-20 right-6 z-20 flex items-center justify-center rounded-full border border-white/70 bg-white/90 p-3 text-slate-700 shadow-lg shadow-sky-200/50 backdrop-blur transition hover:-translate-y-0.5 hover:bg-white"
        title="Toggle Chat"
      >
        <span className="text-sm font-semibold">💬</span>
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div className="fixed bottom-20 right-6 z-30 flex max-h-[32rem] w-[22rem] flex-col overflow-hidden rounded-2xl border border-white/70 bg-white/95 shadow-xl shadow-sky-200/50 backdrop-blur">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-200 p-4">
            <h3 className="font-semibold text-slate-900">💬 Chat</h3>
            <button
              onClick={onToggle}
              className="text-slate-400 transition hover:text-slate-700 text-xl"
            >
              ✕
            </button>
          </div>

          {/* Messages */}
          <div
            data-test-id="chat-log"
            className="flex-1 space-y-3 overflow-y-auto p-4"
          >
            {messages.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No messages
              </p>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  data-test-id="chat-message"
                  className={`rounded-xl border p-3 ${msg.senderId === 'local' ? 'border-sky-200 bg-sky-50' : 'border-slate-200 bg-slate-50'}`}
                >
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {msg.senderName}
                    </span>
                    <span className="text-xs text-slate-500">
                      {new Date(msg.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="mt-1 break-words text-sm text-slate-700">
                    {msg.message}
                  </p>
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="border-t border-slate-200 p-3 space-y-2 bg-white">
            <div className="flex gap-2">
              <input
                data-test-id="chat-input"
                type="text"
                placeholder="Message"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-4 focus:ring-sky-100"
              />
              <button
                data-test-id="chat-submit"
                onClick={handleSendMessage}
                className="rounded-xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-700"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
