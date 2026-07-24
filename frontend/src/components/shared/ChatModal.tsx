import { useEffect, useRef, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { useChatChannel } from '../../hooks/useEcho';
import type { Message, PaginatedResponse } from '../../types';

interface ChatModalProps {
  listingId: number;
  receiverId: number;
  receiverName: string;
  onClose: () => void;
}

export default function ChatModal({ listingId, receiverId, receiverName, onClose }: ChatModalProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useChatChannel(receiverId, (msg) => {
    setMessages((prev) => [...prev, msg]);
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  });

  useEffect(() => {
    api
      .get<PaginatedResponse<Message>>(`/messages/${receiverId}`, {
        params: { listing_id: listingId },
      })
      .then(({ data }) => {
        // Sort ascending by created_at
        const sorted = [...data.data].sort(
          (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
        setMessages(sorted);
        setLoading(false);
        setTimeout(() => bottomRef.current?.scrollIntoView(), 100);
      })
      .catch(() => setLoading(false));
  }, [receiverId, listingId]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const { data } = await api.post<{ data: Message }>('/messages', {
      receiver_id: receiverId,
      content: text,
      listing_id: listingId,
    });
    setMessages((prev) => [...prev, data.data]);
    setText('');
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

  return (
    /* Overlay */
    <div
      className="fixed inset-0 z-50 flex items-end justify-end p-4 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Semi-transparent backdrop */}
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />

      {/* Modal panel */}
      <div className="relative z-10 flex flex-col w-full max-w-sm h-[480px] bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-blue-600 text-white">
          <span className="font-semibold text-sm truncate">{receiverName}</span>
          <button
            onClick={onClose}
            className="text-white hover:text-blue-200 transition-colors text-xl leading-none"
            aria-label="إغلاق"
          >
            ✕
          </button>
        </div>

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2 bg-gray-50">
          {loading ? (
            <div className="flex items-center justify-center h-full text-gray-400 text-sm">
              جارٍ التحميل...
            </div>
          ) : messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-400 text-sm">
              لا توجد رسائل بعد
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = msg.sender_id === user?.id;
              return (
                <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[75%] px-3 py-2 rounded-2xl text-sm break-words ${
                      isMine
                        ? 'bg-blue-600 text-white rounded-br-sm'
                        : 'bg-white text-gray-800 shadow-sm rounded-bl-sm'
                    }`}
                  >
                    {msg.content}
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input area */}
        <form onSubmit={sendMessage} className="flex gap-2 px-3 py-3 border-t bg-white">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="اكتب رسالة..."
            className="flex-1 border border-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            dir="rtl"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="bg-blue-600 text-white px-4 py-2 rounded-full text-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            إرسال
          </button>
        </form>
      </div>
    </div>
  );
}
