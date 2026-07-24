import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import { useChatChannel } from '../../hooks/useEcho';
import type { Message, PaginatedResponse } from '../../types';

export default function ChatPage() {
  const { userId } = useParams<{ userId: string }>();
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useChatChannel(Number(userId), (msg) => {
    setMessages((prev) => [...prev, msg]);
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  });

  useEffect(() => {
    if (!userId) return;
    api.get<PaginatedResponse<Message>>(`/messages/${userId}`).then(({ data }) => {
      setMessages(data.data.reverse());
      setLoading(false);
      setTimeout(() => bottomRef.current?.scrollIntoView(), 100);
    });
  }, [userId]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const { data } = await api.post<{ data: Message }>('/messages', {
      receiver_id: Number(userId),
      content: text,
    });
    setMessages((prev) => [...prev, data.data]);
    setText('');
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (loading) return <div className="text-center py-12">جارٍ التحميل...</div>;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 flex flex-col h-[80vh]">
      <div className="flex-1 overflow-y-auto space-y-3 mb-4">
        {messages.map((msg) => {
          const isMine = msg.sender_id === user?.id;
          return (
            <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xs px-4 py-2 rounded-2xl text-sm ${isMine ? 'bg-blue-600 text-white' : 'bg-gray-100'}`}>
                {msg.content}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
      <form onSubmit={sendMessage} className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="اكتب رسالة..."
          className="flex-1 border rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button type="submit" className="bg-blue-600 text-white px-5 py-2 rounded-full hover:bg-blue-700">
          إرسال
        </button>
      </form>
    </div>
  );
}
