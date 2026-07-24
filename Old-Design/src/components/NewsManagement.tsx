import React, { useState } from 'react';
import { 
  Newspaper, 
  Plus, 
  Search, 
  MoreVertical, 
  Edit2, 
  Trash2, 
  Eye,
  Calendar,
  Tag,
  CheckCircle2,
  Clock,
  X,
  Image as ImageIcon,
  Save,
  AlertTriangle,
  Archive,
  Trash
} from 'lucide-react';
import { cn } from '../lib/utils';
import { AnimatePresence } from 'motion/react';

const initialNews = [
  {
    id: 1,
    title: 'تحديثات جديدة في قوانين الإقامة السياحية 2026',
    excerpt: 'أصدرت إدارة الهجرة التركية بياناً جديداً يوضح الشروط المطلوبة لتجديد الإقامة السياحية للمصريين والعرب...',
    category: 'قانوني',
    author: 'فريق التحرير',
    date: '2026-03-08',
    status: 'منشور',
    views: 1240,
    image: 'https://picsum.photos/seed/news1/400/200'
  },
  {
    id: 2,
    title: 'انطلاق معرض الكتاب العربي في إسطنبول السبت القادم',
    excerpt: 'بمشاركة أكثر من 200 دار نشر من مختلف الدول العربية، ينطلق المعرض السنوي في منطقة يني كابي...',
    category: 'فعاليات',
    author: 'أحمد علي',
    date: '2026-03-07',
    status: 'منشور',
    views: 850,
    image: 'https://picsum.photos/seed/news2/400/200'
  },
  {
    id: 3,
    title: 'دليل شامل للدراسة في الجامعات التركية الخاصة',
    excerpt: 'كل ما تريد معرفته عن التخصصات المتاحة، الرسوم الدراسية، وكيفية الحصول على خصومات حصرية للمصريين...',
    category: 'تعليم',
    author: 'سارة محمود',
    date: '2026-03-05',
    status: 'مسودة',
    views: 0,
    image: 'https://picsum.photos/seed/news3/400/200'
  }
];

export const NewsManagement = () => {
  const [news, setNews] = useState(initialNews);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('الكل');
  const [showModal, setShowModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<any>(null);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: '',
    excerpt: '',
    category: 'قانوني',
    status: 'منشور',
    image: ''
  });

  const filteredNews = news.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'الكل' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleOpenModal = (item: any = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        title: item.title,
        excerpt: item.excerpt,
        category: item.category,
        status: item.status,
        image: item.image
      });
    } else {
      setEditingItem(null);
      setFormData({
        title: '',
        excerpt: '',
        category: 'قانوني',
        status: 'منشور',
        image: `https://picsum.photos/seed/news${news.length + 1}/400/200`
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingItem(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingItem) {
      setNews(news.map(item => item.id === editingItem.id ? { ...item, ...formData } : item));
    } else {
      const newId = Math.max(...news.map(n => n.id), 0) + 1;
      setNews([{
        id: newId,
        ...formData,
        author: 'المدير',
        date: new Date().toISOString().split('T')[0],
        views: 0
      }, ...news]);
    }
    handleCloseModal();
  };

  const handleDelete = (item: any) => {
    setItemToDelete(item);
    setShowDeleteModal(true);
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      setNews(news.filter(item => item.id !== itemToDelete.id));
      setShowDeleteModal(false);
      setItemToDelete(null);
    }
  };

  const confirmArchive = () => {
    if (itemToDelete) {
      setNews(news.map(item => 
        item.id === itemToDelete.id ? { ...item, status: 'مؤرشف' } : item
      ));
      setShowDeleteModal(false);
      setItemToDelete(null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
      {/* Modal for Delete/Archive Confirmation */}
      <AnimatePresence>
        {showDeleteModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
              <div className="p-8 text-center space-y-6">
                <div className="w-20 h-20 bg-rose-50 text-rose-500 rounded-3xl flex items-center justify-center mx-auto">
                  <AlertTriangle size={40} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold text-slate-800">تأكيد الحذف أو الأرشفة</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    هل أنت متأكد من رغبتك في حذف الخبر <span className="font-bold text-slate-700">"{itemToDelete?.title}"</span>؟ يمكنك حذفه نهائياً أو نقله إلى الأرشيف.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  <button 
                    onClick={confirmDelete}
                    className="w-full py-4 bg-rose-500 text-white rounded-2xl font-bold shadow-lg shadow-rose-500/20 hover:bg-rose-600 transition-all flex items-center justify-center gap-2"
                  >
                    <Trash size={18} />
                    حذف نهائي
                  </button>
                  <button 
                    onClick={confirmArchive}
                    className="w-full py-4 bg-slate-800 text-white rounded-2xl font-bold shadow-lg shadow-slate-800/20 hover:bg-slate-900 transition-all flex items-center justify-center gap-2"
                  >
                    <Archive size={18} />
                    نقل إلى الأرشيف
                  </button>
                  <button 
                    onClick={() => setShowDeleteModal(false)}
                    className="w-full py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                  >
                    إلغاء
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal for Add/Edit */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300">
              <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                <h2 className="text-2xl font-extrabold text-slate-800 flex items-center gap-3">
                  <div className="p-2 bg-jisr-orange/10 rounded-xl">
                    <Newspaper className="text-jisr-orange" size={24} />
                  </div>
                  {editingItem ? 'تعديل الخبر' : 'إضافة خبر جديد'}
                </h2>
                <button onClick={handleCloseModal} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all">
                  <X size={24} />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="p-8 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-bold text-slate-700">عنوان الخبر</label>
                    <input 
                      required
                      type="text" 
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                      placeholder="أدخل عنواناً جذاباً للخبر..." 
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-5 focus:ring-2 focus:ring-jisr-orange/20 outline-none font-medium"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">التصنيف</label>
                    <select 
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-5 focus:ring-2 focus:ring-jisr-orange/20 outline-none font-bold text-slate-700"
                    >
                      <option value="قانوني">قانوني</option>
                      <option value="فعاليات">فعاليات</option>
                      <option value="تعليم">تعليم</option>
                      <option value="استثمار">استثمار</option>
                    </select>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700">الحالة</label>
                    <select 
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-5 focus:ring-2 focus:ring-jisr-orange/20 outline-none font-bold text-slate-700"
                    >
                      <option value="منشور">منشور</option>
                      <option value="مسودة">مسودة</option>
                      <option value="مؤرشف">مؤرشف</option>
                    </select>
                  </div>
                  
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-bold text-slate-700">مقتطف من الخبر</label>
                    <textarea 
                      required
                      value={formData.excerpt}
                      onChange={(e) => setFormData({...formData, excerpt: e.target.value})}
                      placeholder="اكتب ملخصاً قصيراً للخبر..." 
                      className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 px-5 focus:ring-2 focus:ring-jisr-orange/20 outline-none font-medium min-h-[100px]"
                    />
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <label className="text-sm font-bold text-slate-700">رابط الصورة</label>
                    <div className="flex gap-3">
                      <div className="flex-1 relative">
                        <ImageIcon className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                          type="url" 
                          value={formData.image}
                          onChange={(e) => setFormData({...formData, image: e.target.value})}
                          placeholder="https://example.com/image.jpg" 
                          className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-3 pr-12 pl-4 focus:ring-2 focus:ring-jisr-orange/20 outline-none font-medium"
                        />
                      </div>
                      <div className="w-12 h-12 rounded-xl border border-slate-100 overflow-hidden bg-slate-50 shrink-0">
                        <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="pt-6 flex gap-4">
                  <button 
                    type="submit"
                    className="flex-1 flex items-center justify-center gap-2 py-4 bg-jisr-orange text-white rounded-2xl font-bold shadow-lg shadow-jisr-orange/20 hover:bg-orange-600 transition-all"
                  >
                    <Save size={20} />
                    {editingItem ? 'حفظ التعديلات' : 'نشر الخبر الآن'}
                  </button>
                  <button 
                    type="button"
                    onClick={handleCloseModal}
                    className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-all"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex flex-col md:flex-row gap-4 flex-1 w-full">
          <div className="flex-1 max-w-md relative">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="البحث في الأخبار والمقالات..." 
              className="w-full bg-white border border-slate-100 rounded-2xl py-3 pr-11 pl-4 shadow-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none"
            />
          </div>
          <div className="flex gap-2 bg-white p-1 rounded-xl border border-slate-100 shadow-sm">
            {['الكل', 'منشور', 'مسودة', 'مؤرشف'].map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={cn(
                  "px-4 py-2 rounded-lg text-xs font-bold transition-all",
                  statusFilter === status 
                    ? "bg-jisr-blue text-white shadow-md" 
                    : "text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                )}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-6 py-3 bg-jisr-orange text-white rounded-2xl font-bold shadow-lg shadow-jisr-orange/20 hover:bg-orange-600 transition-all shrink-0"
        >
          <Plus size={20} />
          إضافة خبر جديد
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {filteredNews.length > 0 ? (
          filteredNews.map((item) => (
            <div key={item.id} className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-all group">
              <div className="flex flex-col md:flex-row">
                <div className="md:w-64 h-48 md:h-auto overflow-hidden shrink-0">
                  <img 
                    src={item.image} 
                    alt={item.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider",
                        item.category === 'قانوني' ? "bg-blue-50 text-blue-600" : 
                        item.category === 'فعاليات' ? "bg-purple-50 text-purple-600" : 
                        item.category === 'تعليم' ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
                      )}>
                        {item.category}
                      </span>
                      <span className={cn(
                        "flex items-center gap-1 px-3 py-1 rounded-lg text-[10px] font-bold",
                        item.status === 'منشور' ? "bg-emerald-50 text-emerald-600" : 
                        item.status === 'مؤرشف' ? "bg-amber-50 text-amber-600" : "bg-slate-100 text-slate-400"
                      )}>
                        {item.status === 'منشور' ? <CheckCircle2 size={12} /> : 
                         item.status === 'مؤرشف' ? <Archive size={12} /> : <Clock size={12} />}
                        {item.status}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleOpenModal(item)}
                        className="p-2 text-slate-400 hover:text-jisr-blue hover:bg-slate-50 rounded-xl transition-colors"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(item)}
                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-jisr-orange transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-slate-500 text-sm mb-6 line-clamp-2 leading-relaxed">
                    {item.excerpt}
                  </p>

                  <div className="mt-auto pt-4 border-t border-slate-50 flex flex-wrap items-center gap-6 text-xs text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <Calendar size={14} />
                      <span>{item.date}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Tag size={14} />
                      <span>بواسطة: {item.author}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Eye size={14} />
                      <span>{item.views.toLocaleString()} مشاهدة</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="py-20 text-center bg-white rounded-3xl border border-dashed border-slate-200">
            <Newspaper size={48} className="mx-auto text-slate-200 mb-4" />
            <p className="text-slate-400 font-bold">لا توجد أخبار تطابق بحثك</p>
          </div>
        )}
      </div>
    </div>
  );
};
