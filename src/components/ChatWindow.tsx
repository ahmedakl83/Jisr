import React, { useState, useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { X, Send, User, MessageCircle, Check, CheckCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

interface Message {
  sender: string;
  message: string;
  timestamp: string;
  isRead?: boolean;
}

interface ChatWindowProps {
  recipient: any; // Can be name or user object
  currentUser: any;
  onClose: () => void;
}

export const ChatWindow = ({ recipient, currentUser, onClose }: ChatWindowProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [socket, setSocket] = useState<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const recipientName = typeof recipient === 'string' ? recipient : recipient.name;
  const currentUserName = currentUser.name;
  const room = [recipientName, currentUserName].sort().join('_');

  const fetchMessages = async () => {
    if (!currentUser.id) return;
    try {
      const response = await fetch(`/api/messages/${currentUser.id}`);
      if (response.ok) {
        const data = await response.json();
        // Filter messages for this specific conversation
        const filtered = data.filter((m: any) => 
          (m.senderId === recipient.id && m.receiverId === currentUser.id) ||
          (m.senderId === currentUser.id && m.receiverId === recipient.id)
        ).map((m: any) => ({
          sender: m.senderName,
          message: m.content,
          timestamp: new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isRead: !!m.isRead
        }));
        setMessages(filtered);
      }
    } catch (error) {
      console.error('Failed to fetch messages:', error);
    }
  };

  useEffect(() => {
    fetchMessages();
    const newSocket = io();
    setSocket(newSocket);

    newSocket.emit('join_room', room);

    newSocket.on('receive_message', (data: Message) => {
      setMessages((prev) => [...prev, data]);
      if (data.sender === recipientName) {
        newSocket.emit('message_read', { room, sender: recipientName });
      }
    });

    newSocket.on('message_read', (data: { sender: string }) => {
      setMessages((prev) => prev.map(msg => 
        msg.sender === currentUserName ? { ...msg, isRead: true } : msg
      ));
    });

    return () => {
      newSocket.disconnect();
    };
  }, [room, currentUser.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !socket) return;

    const messageData = {
      room,
      sender: currentUserName,
      message: input,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isRead: false,
    };

    // Save to database via API
    if (currentUser.id) {
      fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          senderId: currentUser.id,
          receiverId: recipient.id || 1, // Fallback if recipient is just a name
          content: input
        })
      });
    }

    socket.emit('send_message', messageData);
    setInput('');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      className="fixed bottom-24 left-8 z-50 w-80 md:w-96 bg-white rounded-3xl shadow-2xl border border-slate-100 flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="bg-jisr-blue p-4 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">
            <User size={20} />
          </div>
          <div>
            <h3 className="font-bold text-sm">{recipientName}</h3>
            <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
              <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></div>
              متصل الآن
            </span>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="p-2 hover:bg-white/10 rounded-xl transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 h-80 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-2 opacity-40">
            <MessageCircle size={48} className="text-slate-300" />
            <p className="text-xs font-bold text-slate-400">ابدأ المحادثة مع {recipientName}</p>
          </div>
        )}
        {messages.map((msg, idx) => (
          <div 
            key={idx}
            className={cn(
              "flex flex-col max-w-[80%]",
              msg.sender === currentUser ? "mr-auto items-end" : "ml-auto items-start"
            )}
          >
            <div className={cn(
              "px-4 py-2 rounded-2xl text-sm font-medium",
              msg.sender === currentUserName 
                ? "bg-jisr-orange text-white rounded-br-none shadow-md shadow-jisr-orange/10" 
                : "bg-white text-slate-700 border border-slate-100 rounded-bl-none shadow-sm"
            )}>
              {msg.message}
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              {msg.sender === currentUserName && (
                <div className={cn(
                  "flex items-center",
                  msg.isRead ? "text-blue-500" : "text-slate-300"
                )}>
                  {msg.isRead ? <CheckCheck size={12} /> : <Check size={12} />}
                </div>
              )}
              <span className="text-[9px] text-slate-400 font-bold">{msg.timestamp}</span>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-slate-100 flex gap-2">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="اكتب رسالتك هنا..."
          className="flex-1 bg-slate-50 border-none rounded-xl px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-jisr-orange/20"
        />
        <button 
          type="submit"
          className="p-2 bg-jisr-orange text-white rounded-xl hover:bg-orange-600 transition-all shadow-lg shadow-jisr-orange/20"
        >
          <Send size={18} />
        </button>
      </form>
    </motion.div>
  );
};
