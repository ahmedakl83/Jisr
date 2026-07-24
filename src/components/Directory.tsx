import React, { useState } from 'react';
import { MapPin, Phone, Star, Globe, Clock, Filter, Search, Plus, X, MessageSquare, Send, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

import { initialPlaces } from '../data';

const categories = ['الكل', 'حكومي', 'مطاعم', 'صحة', 'تعليم', 'عقارات', 'سياحة'];

export const Directory = ({ 
  onRequireAuth, 
  userStatus, 
  initialCategory = 'الكل',
  places,
  setPlaces
}: { 
  onRequireAuth?: (action: () => void) => void, 
  userStatus?: { isLoggedIn: boolean, isVerified: boolean }, 
  initialCategory?: string,
  places: any[],
  setPlaces: React.Dispatch<React.SetStateAction<any[]>>
}) => {
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [selectedPlace, setSelectedPlace] = useState<any>(null);
  const [userRating, setUserRating] = useState(0);
  const [userComment, setUserComment] = useState('');
  const [hoverRating, setHoverRating] = useState(0);

  const isAuthorized = userStatus?.isLoggedIn && userStatus?.isVerified;

  const filteredPlaces = activeCategory === 'الكل' 
    ? places 
    : places.filter(place => place.category === activeCategory);

  const handleAddPlace = () => {
    if (onRequireAuth) {
      onRequireAuth(() => {
        alert('تم فتح نموذج إضافة مكان جديد!');
      });
    }
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthorized) {
      onRequireAuth?.(() => {
        // This will run after auth, but we might want to just prompt again
      });
      return;
    }

    if (userRating === 0) {
      alert('يرجى اختيار تقييم بالنجوم');
      return;
    }

    const newReview = {
      id: Date.now(),
      user: 'أنت',
      rating: userRating,
      comment: userComment,
      date: 'الآن'
    };

    const updatedPlaces = places.map(p => {
      if (p.id === selectedPlace.id) {
        return {
          ...p,
          reviews: [newReview, ...p.reviews],
          reviewsCount: p.reviewsCount + 1,
          // Simple average update (not perfectly accurate without total sum)
          rating: Number(((p.rating * p.reviewsCount + userRating) / (p.reviewsCount + 1)).toFixed(1))
        };
      }
      return p;
    });

    setPlaces(updatedPlaces);
    setSelectedPlace(updatedPlaces.find(p => p.id === selectedPlace.id));
    setUserRating(0);
    setUserComment('');
    alert('شكراً لتقييمك! تم نشر مراجعتك بنجاح.');
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
      {/* Place Details Modal */}
      <AnimatePresence>
        {selectedPlace && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]"
            >
              <div className="md:w-1/2 h-64 md:h-auto relative">
                <img 
                  src={selectedPlace.image} 
                  alt={selectedPlace.name} 
                  className="w-full h-full object-cover"
                />
                <button 
                  onClick={() => setSelectedPlace(null)}
                  className="absolute top-6 right-6 p-2 bg-white/90 backdrop-blur-md rounded-xl text-slate-400 hover:text-slate-600 shadow-lg transition-all md:hidden"
                >
                  <X size={24} />
                </button>
              </div>
              <div className="md:w-1/2 p-8 md:p-10 overflow-y-auto flex flex-col">
                <div className="flex justify-between items-start mb-6">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 bg-jisr-orange/10 text-jisr-orange rounded-lg text-[10px] font-bold uppercase tracking-wider">
                        {selectedPlace.category}
                      </span>
                      <span className={cn(
                        "text-[10px] font-bold px-2 py-1 rounded-md",
                        selectedPlace.status === 'مفتوح الآن' ? "bg-emerald-50 text-emerald-600" : "bg-slate-50 text-slate-400"
                      )}>
                        {selectedPlace.status}
                      </span>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedPlace(null)}
                    className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all hidden md:block"
                  >
                    <X size={24} />
                  </button>
                </div>

                <h2 className="text-2xl font-extrabold text-slate-800 mb-4 leading-tight">
                  {selectedPlace.name}
                </h2>

                <div className="flex items-center gap-4 mb-6">
                  <div className="flex items-center gap-1 text-amber-500 font-bold">
                    <Star size={18} fill="currentColor" />
                    <span className="text-lg">{selectedPlace.rating}</span>
                  </div>
                  <span className="text-slate-400 text-sm">({selectedPlace.reviewsCount} مراجعة)</span>
                </div>

                <div className="space-y-6 mb-8">
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {selectedPlace.description}
                  </p>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="flex items-start gap-3 text-slate-600">
                      <MapPin size={20} className="text-slate-400 shrink-0" />
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">العنوان</p>
                        <p className="text-sm font-bold">{isAuthorized ? selectedPlace.address : 'سجل دخولك لرؤية العنوان'}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 text-slate-600">
                      <Phone size={20} className="text-slate-400 shrink-0" />
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">الهاتف</p>
                        <p className="text-sm font-bold font-mono">{isAuthorized ? selectedPlace.phone : 'سجل دخولك لرؤية الهاتف'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Reviews Section */}
                <div className="border-t border-slate-100 pt-8 space-y-8">
                  <div className="space-y-4">
                    <h3 className="font-bold text-slate-800 flex items-center gap-2">
                      <MessageSquare size={18} className="text-jisr-orange" />
                      قيم هذا المكان
                    </h3>
                    
                    <form onSubmit={handleSubmitReview} className="space-y-4">
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setUserRating(star)}
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            className="transition-transform hover:scale-110"
                          >
                            <Star 
                              size={24} 
                              className={cn(
                                "transition-colors",
                                (hoverRating || userRating) >= star ? "text-amber-500 fill-amber-500" : "text-slate-200"
                              )} 
                            />
                          </button>
                        ))}
                      </div>
                      <div className="relative">
                        <textarea 
                          value={userComment}
                          onChange={(e) => setUserComment(e.target.value)}
                          placeholder="اكتب تجربتك هنا..."
                          className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-jisr-orange/20 outline-none min-h-[100px] resize-none"
                        />
                        <button 
                          type="submit"
                          className="absolute bottom-4 left-4 p-2 bg-jisr-orange text-white rounded-xl shadow-lg hover:bg-orange-600 transition-all"
                        >
                          <Send size={18} />
                        </button>
                      </div>
                    </form>
                  </div>

                  <div className="space-y-6">
                    <h3 className="font-bold text-slate-800">أحدث المراجعات</h3>
                    {selectedPlace.reviews.length > 0 ? (
                      <div className="space-y-4">
                        {selectedPlace.reviews.map((review: any) => (
                          <div key={review.id} className="p-4 bg-slate-50 rounded-2xl space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-sm text-slate-800">{review.user}</span>
                              <div className="flex items-center gap-1 text-amber-500">
                                <Star size={12} fill="currentColor" />
                                <span className="text-xs font-bold">{review.rating}</span>
                              </div>
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed">{review.comment}</p>
                            <p className="text-[10px] text-slate-400">{review.date}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic">لا توجد مراجعات بعد. كن أول من يقيم هذا المكان!</p>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "px-4 py-2 rounded-xl text-sm font-bold transition-all",
                activeCategory === cat 
                  ? "bg-jisr-orange text-white shadow-lg shadow-jisr-orange/20" 
                  : "bg-white text-slate-500 border border-slate-100 hover:bg-slate-50"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
        <button 
          onClick={handleAddPlace}
          className="flex items-center gap-2 px-6 py-3 bg-jisr-blue text-white rounded-2xl font-bold shadow-lg shadow-jisr-blue/20 hover:bg-slate-800 transition-all"
        >
          <Plus size={20} />
          إضافة مكان جديد
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredPlaces.length > 0 ? (
          filteredPlaces.map((place) => (
            <div key={place.id} className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden group hover:shadow-xl transition-all duration-300">
              <div className="relative h-48 overflow-hidden">
                <img 
                  src={place.image} 
                  alt={place.name} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-4 right-4 px-3 py-1 bg-white/90 backdrop-blur-sm rounded-lg text-[10px] font-bold text-jisr-blue uppercase tracking-wider shadow-sm">
                  {place.category}
                </div>
                <div className="absolute bottom-4 left-4 flex items-center gap-1 px-2 py-1 bg-jisr-orange rounded-lg text-white text-xs font-bold shadow-lg">
                  <Star size={12} fill="currentColor" />
                  {place.rating}
                </div>
              </div>
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-bold text-slate-800 leading-tight">{place.name}</h3>
                  <span className={cn(
                    "text-[10px] font-bold px-2 py-1 rounded-md",
                    place.status === 'مفتوح الآن' ? "bg-emerald-50 text-emerald-600" : "bg-slate-50 text-slate-400"
                  )}>
                    {place.status}
                  </span>
                </div>
                
                <div className="space-y-3 mb-6">
                  <div className="flex items-start gap-2 text-slate-500 text-sm">
                    <MapPin size={16} className="mt-0.5 shrink-0 text-slate-400" />
                    {isAuthorized ? (
                      <span>{place.address}</span>
                    ) : (
                      <span className="text-slate-300 italic">سجل دخولك لرؤية العنوان</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-slate-500 text-sm">
                    <Phone size={16} className="shrink-0 text-slate-400" />
                    {isAuthorized ? (
                      <span className="font-mono">{place.phone}</span>
                    ) : (
                      <span className="text-slate-300 italic">سجل دخولك لرؤية الهاتف</span>
                    )}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={() => setSelectedPlace(place)}
                    className="flex-1 py-3 bg-jisr-blue text-white text-sm font-bold rounded-xl hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                  >
                    عرض التفاصيل والتقييم
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center text-slate-400 bg-white rounded-[2rem] border border-dashed border-slate-200">
            <Search size={48} className="mx-auto mb-4 opacity-20" />
            <p className="text-lg font-bold">لا توجد نتائج في هذا القسم حالياً</p>
          </div>
        )}
      </div>
    </div>
  );
};
