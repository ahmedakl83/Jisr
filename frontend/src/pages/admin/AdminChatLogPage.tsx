import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageSquare, Search, Users, Clock, ChevronLeft } from 'lucide-react';
import api from '../../services/api';

interface Participant {
  id: number;
  name: string;
}

interface Conversation {
  listing_id: number;
  listing_title: string;
  participants: Participant[];
  last_message_at: string;
  messages_count: number;
}

interface Message {
  id: number;
  sender_id: number;
  receiver_id: number;
  listing_id: number;
  content: string;
  is_read: boolean;
  created_at: string;
  sender_name: string;
}

export default function AdminChatLogPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedConv, setSelectedConv] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);

  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = async (searchTerm = '') => {
    setLoading(true);
    try {
      const params: Record<string, string> = {};
      if (searchTerm.trim()) {
        // If numeric, treat as listing_id filter; otherwise search by user name
        if (/^\d+$/.test(searchTerm.trim())) {
          params.listing_id = searchTerm.trim();
        } else {
          params.search = searchTerm.trim();
        }
      }
      const { data } = await api.get<{ data: Conversation[] }>('/admin/chat-logs', { params });
      setConversations(data.data);
    } catch {
      setConversations([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchConversations(search);
  };

  const openConversation = async (conv: Conversation) => {
    if (conv.participants.length < 2) return;
    setSelectedConv(conv);
    setMessagesLoading(true);
    try {
      const [u1, u2] = conv.participants;
      const { data } = await api.get<{ data: Message[] }>(
        `/admin/chat-logs/${conv.listing_id}/${u1.id}/${u2.id}`
      );
      setMessages(data.data);
    } catch {
      setMessages([]);
    } finally {
      setMessagesLoading(false);
    }
  };

  const handleBack = () => {
    setSelectedConv(null);
    setMessages([]);
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleString('ar-SA', { dateStyle: 'short', timeStyle: 'short' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8" dir="rtl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link to="/admin" className="text-slate-500 hover:text-slate-700 transition-colors">
          <ArrowRight size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">سجلات المحادثات</h1>
          <p className="text-slate-500 text-sm mt-0.5">مراقبة المحادثات المرتبطة بالإعلانات</p>
        </div>
      </div>

      {selectedConv ? (
        /* ── Message Thread View ── */
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          {/* Thread Header */}
          <div className="flex items-center gap-3 p-4 border-b border-slate-100 bg-slate-50">
            <button
              onClick={handleBack}
              className="flex items-center gap-1 text-slate-600 hover:text-slate-800 transition-colors text-sm font-medium"
            >
              <ChevronLeft size={18} />
              رجوع
            </button>
            <div className="h-5 w-px bg-slate-300" />
            <MessageSquare size={18} className="text-jisr-orange" />
            <div>
              <p className="font-bold text-slate-800 text-sm">{selectedConv.listing_title}</p>
              <p className="text-xs text-slate-500">
                {selectedConv.participants.map(p => p.name).join(' ↔ ')}
              </p>
            </div>
            <span className="mr-auto text-xs text-slate-400 bg-slate-100 px-2 py-1 rounded-full">
              قراءة فقط
            </span>
          </div>

          {/* Messages */}
          <div className="p-4 min-h-[400px] max-h-[600px] overflow-y-auto space-y-3">
            {messagesLoading ? (
              <div className="flex items-center justify-center h-40 text-slate-400">
                جارٍ تحميل الرسائل...
              </div>
            ) : messages.length === 0 ? (
              <div className="flex items-center justify-center h-40 text-slate-400">
                لا توجد رسائل
              </div>
            ) : (
              messages.map((msg) => {
                const isFirst = msg.sender_id === selectedConv.participants[0]?.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col gap-1 max-w-[70%] ${isFirst ? 'items-start' : 'items-end mr-auto'}`}
                  >
                    <span className="text-xs text-slate-400 px-1">{msg.sender_name}</span>
                    <div
                      className={`px-4 py-2 rounded-2xl text-sm ${
                        isFirst
                          ? 'bg-slate-100 text-slate-800 rounded-tr-sm'
                          : 'bg-jisr-orange text-white rounded-tl-sm'
                      }`}
                    >
                      {msg.content}
                    </div>
                    <span className="text-xs text-slate-400 px-1">{formatDate(msg.created_at)}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        /* ── Conversation List View ── */
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100">
          {/* Search Bar */}
          <div className="p-4 border-b border-slate-100">
            <form onSubmit={handleSearch} className="flex gap-2">
              <div className="relative flex-1">
                <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ابحث برقم الإعلان أو اسم المستخدم..."
                  className="w-full pr-9 pl-4 py-2 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-jisr-orange/30 focus:border-jisr-orange"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-jisr-orange text-white rounded-xl text-sm font-medium hover:bg-orange-600 transition-colors"
              >
                بحث
              </button>
              {search && (
                <button
                  type="button"
                  onClick={() => { setSearch(''); fetchConversations(''); }}
                  className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-sm hover:bg-slate-50 transition-colors"
                >
                  مسح
                </button>
              )}
            </form>
          </div>

          {/* List */}
          {loading ? (
            <div className="flex items-center justify-center h-48 text-slate-400">
              جارٍ التحميل...
            </div>
          ) : conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-slate-400 gap-2">
              <MessageSquare size={32} className="opacity-40" />
              <p>لا توجد محادثات</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-50">
              {conversations.map((conv) => (
                <li key={`${conv.listing_id}-${conv.participants.map(p => p.id).join('-')}`}>
                  <button
                    onClick={() => openConversation(conv)}
                    disabled={conv.participants.length < 2}
                    className="w-full flex items-center gap-4 p-4 hover:bg-slate-50 transition-colors text-right disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center flex-shrink-0">
                      <MessageSquare size={20} className="text-jisr-orange" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-slate-800 text-sm truncate">{conv.listing_title}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <Users size={12} className="text-slate-400 flex-shrink-0" />
                        <p className="text-xs text-slate-500 truncate">
                          {conv.participants.map(p => p.name).join(' ↔ ')}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      <span className="text-xs bg-orange-100 text-orange-700 font-medium px-2 py-0.5 rounded-full">
                        {conv.messages_count} رسالة
                      </span>
                      <div className="flex items-center gap-1 text-xs text-slate-400">
                        <Clock size={11} />
                        <span>{formatDate(conv.last_message_at)}</span>
                      </div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
