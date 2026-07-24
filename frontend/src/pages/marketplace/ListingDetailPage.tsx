import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../hooks/useAuth';
import ChatModal from '../../components/shared/ChatModal';
import type { Listing } from '../../types';

export default function ListingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [listing, setListing] = useState<Listing | null>(null);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/auth/register');
      return;
    }
    api.get<{ listing: Listing }>(`/listings/${id}`).then(({ data }) => setListing(data.listing));
  }, [id, isAuthenticated, navigate]);

  if (!listing) return <div className="text-center py-12">جارٍ التحميل...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <button
        onClick={() => navigate('/marketplace')}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4"
      >
        <ArrowRight className="w-5 h-5" />
        <span>العودة إلى السوق</span>
      </button>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        {listing.is_featured && (
          <div className="bg-yellow-400 text-center py-2 font-medium">⭐ إعلان مميز</div>
        )}
        {listing.image_url && (
          <img src={listing.image_url} alt={listing.title} className="w-full h-96 object-cover" />
        )}
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <span className="text-sm bg-gray-100 px-3 py-1 rounded-full">{listing.category}</span>
              <h1 className="text-3xl font-bold mt-3">{listing.title}</h1>
            </div>
            {listing.price && (
              <div className="text-left">
                <p className="text-3xl font-bold text-blue-600">{listing.price.toLocaleString('ar')} ₺</p>
              </div>
            )}
          </div>

          <div className="border-t pt-4 mb-4">
            <h2 className="font-semibold mb-2">الوصف</h2>
            <p className="text-gray-700 whitespace-pre-wrap">{listing.description}</p>
          </div>

          <div className="border-t pt-4 mb-4">
            <h2 className="font-semibold mb-2">الموقع</h2>
            {listing.city && (
              <p className="text-gray-700">
                📍 {listing.city}{listing.location ? ` - ${listing.location}` : ''}
              </p>
            )}
          </div>

          {listing.user && listing.user_id !== user?.id && (
            <div className="border-t pt-4">
              <h2 className="font-semibold mb-3">معلومات البائع</h2>
              <div className="flex items-center gap-3 mb-4">
                {listing.user.avatar_url && (
                  <img src={listing.user.avatar_url} alt={listing.user.name} className="w-12 h-12 rounded-full" />
                )}
                <div>
                  <p className="font-medium">{listing.user.name}</p>
                  {listing.user.is_verified && (
                    <span className="text-xs text-green-600">✓ موثق</span>
                  )}
                </div>
              </div>
              <button
                onClick={() => setChatOpen(true)}
                className="flex items-center justify-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
              >
                <MessageCircle className="w-5 h-5" />
                <span>تواصل مع المُعلن</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {chatOpen && listing.user && (
        <ChatModal
          listingId={listing.id}
          receiverId={listing.user_id}
          receiverName={listing.user.name}
          onClose={() => setChatOpen(false)}
        />
      )}
    </div>
  );
}
