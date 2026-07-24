import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useEffect } from 'react';
import Layout from './components/shared/Layout';
import ProtectedRoute from './components/shared/ProtectedRoute';
import { useAuthStore } from './store/authStore';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import VerifyOtpPage from './pages/auth/VerifyOtpPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';

// Home
import HomePage from './pages/home/HomePage';

// Main Pages
import MarketplacePage from './pages/marketplace/MarketplacePage';
import CreateListingPage from './pages/marketplace/CreateListingPage';
import ListingDetailPage from './pages/marketplace/ListingDetailPage';
import DirectoryPage from './pages/directory/DirectoryPage';
import PlaceDetailPage from './pages/directory/PlaceDetailPage';
import NewsPage from './pages/news/NewsPage';
import NewsDetailPage from './pages/news/NewsDetailPage';
import ChatPage from './pages/chat/ChatPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UsersManagement from './pages/admin/UsersManagement';
import AdApprovalPage from './pages/admin/AdApprovalPage';
import VerificationRequestsPage from './pages/admin/VerificationRequestsPage';
import RolesManagement from './pages/admin/RolesManagement';
import NewsManagement from './pages/admin/NewsManagement';
import CategoriesManagement from './pages/admin/CategoriesManagement';
import PlacesManagement from './pages/admin/PlacesManagement';
import AdminChatLogPage from './pages/admin/AdminChatLogPage';
import AdminStatsPage from './pages/admin/AdminStatsPage';

export default function App() {
  const setHasHydrated = useAuthStore((s) => s.setHasHydrated);

  // Fallback: إذا لم يُستدعَ onRehydrateStorage، نضمن تعيين _hasHydrated بعد أول render
  useEffect(() => {
    // zustand/persist يُكمل hydration بشكل synchronous في معظم الحالات
    // هذا الـ fallback يضمن تعيين الـ flag حتى في الحالات الاستثنائية
    const unsub = useAuthStore.persist.onFinishHydration(() => {
      setHasHydrated(true);
    });
    // إذا كان hydration قد اكتمل بالفعل
    if (useAuthStore.persist.hasHydrated()) {
      setHasHydrated(true);
    }
    return unsub;
  }, [setHasHydrated]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Auth - بدون Layout */}
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/auth/register" element={<RegisterPage />} />
        <Route path="/auth/verify-otp" element={<VerifyOtpPage />} />
        <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/auth/reset-password" element={<ResetPasswordPage />} />

        {/* Public - مع Layout */}
        <Route path="/" element={<Layout><HomePage /></Layout>} />
        <Route path="/marketplace" element={<Layout><MarketplacePage /></Layout>} />
        <Route path="/directory" element={<Layout><DirectoryPage /></Layout>} />
        <Route path="/directory/:id" element={<Layout><PlaceDetailPage /></Layout>} />
        <Route path="/news" element={<Layout><NewsPage /></Layout>} />
        <Route path="/news/:id" element={<Layout><NewsDetailPage /></Layout>} />
        <Route path="/marketplace/:id" element={<Layout><ListingDetailPage /></Layout>} />

        {/* Protected - مع Layout */}
        <Route path="/marketplace/create" element={
          <Layout>
            <ProtectedRoute><CreateListingPage /></ProtectedRoute>
          </Layout>
        } />
        <Route path="/chat/:userId" element={
          <Layout>
            <ProtectedRoute><ChatPage /></ProtectedRoute>
          </Layout>
        } />

        {/* Admin - مع Layout */}
        <Route path="/admin" element={
          <Layout>
            <ProtectedRoute requireAdmin><AdminDashboard /></ProtectedRoute>
          </Layout>
        } />
        <Route path="/admin/users" element={
          <Layout>
            <ProtectedRoute requireAdmin><UsersManagement /></ProtectedRoute>
          </Layout>
        } />
        <Route path="/admin/ads" element={
          <Layout>
            <ProtectedRoute requireAdmin><AdApprovalPage /></ProtectedRoute>
          </Layout>
        } />
        <Route path="/admin/verifications" element={
          <Layout>
            <ProtectedRoute requireAdmin><VerificationRequestsPage /></ProtectedRoute>
          </Layout>
        } />
        <Route path="/admin/roles" element={
          <Layout>
            <ProtectedRoute requireAdmin><RolesManagement /></ProtectedRoute>
          </Layout>
        } />
        <Route path="/admin/news" element={
          <Layout>
            <ProtectedRoute requireAdmin><NewsManagement /></ProtectedRoute>
          </Layout>
        } />
        <Route path="/admin/categories" element={
          <Layout>
            <ProtectedRoute requireAdmin><CategoriesManagement /></ProtectedRoute>
          </Layout>
        } />
        <Route path="/admin/places" element={
          <Layout>
            <ProtectedRoute requireAdmin><PlacesManagement /></ProtectedRoute>
          </Layout>
        } />
        <Route path="/admin/chat-logs" element={
          <Layout>
            <ProtectedRoute requireAdmin><AdminChatLogPage /></ProtectedRoute>
          </Layout>
        } />
        <Route path="/admin/stats" element={
          <Layout>
            <ProtectedRoute requireAdmin><AdminStatsPage /></ProtectedRoute>
          </Layout>
        } />

        {/* Default */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
