import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Toaster } from '@/components/ui/toaster';
import { Toaster as SonnerToaster } from 'sonner';
import { PerformanceMonitor } from '@/components/PerformanceMonitor';
import { NetworkStatusIndicator } from '@/components/NetworkStatusIndicator';

// Import lazily loaded components
const DynamicNav = lazy(() => import('@/components/nav/DynamicNav').then(module => ({ default: module.DynamicNav })));
const Footer = lazy(() => import('@/components/Footer'));
const ScrollToTop = lazy(() => import('@/components/ScrollToTop'));

// Import lazily loaded pages
const Index = lazy(() => import('@/pages/Index'));
const Services = lazy(() => import('@/pages/Services'));
const Contact = lazy(() => import('@/pages/Contact'));
const About = lazy(() => import('@/pages/About'));
const NewsDetail = lazy(() => import('@/pages/NewsDetail'));
const NotFound = lazy(() => import('@/pages/NotFound'));
import { useAuth } from './providers/AuthProvider';
const Profile = lazy(() => import('@/pages/Profile'));
const Appointments = lazy(() => import('@/pages/Appointments'));
const BookAppointment = lazy(() => import('@/pages/BookAppointment'));
const Login = lazy(() => import('@/pages/Login'));
const SignUp = lazy(() => import('@/pages/SignUp'));
const News = lazy(() => import('@/pages/News'));
const FAQ = lazy(() => import('@/pages/FAQ'));
const Devis = lazy(() => import('@/pages/Devis'));
const Training = lazy(() => import('@/pages/Training'));
const TrainingContent = lazy(() => import('@/pages/TrainingContent'));
const PrivacyPolicy = lazy(() => import('@/pages/PrivacyPolicy'));
const Terms = lazy(() => import('@/pages/Terms'));
const Support = lazy(() => import('@/pages/Support'));
const TeamPage = lazy(() => import('@/pages/TeamPage'));
const TestimonialsPage = lazy(() => import('@/pages/TestimonialsPage'));
const PythonServices = lazy(() => import('@/pages/PythonServices'));

// Admin modules - simplified imports
const AdminDashboard = lazy(() => import('@/pages/Dashboard'));
const LegacyInformation = lazy(() => import('@/pages/LegacyInformation'));
const ContactInbox = lazy(() => import('@/pages/admin/ContactInbox'));
const PublicContentAdmin = lazy(() => import('@/pages/admin/PublicContentAdmin'));
const UserManagement = lazy(() => import('@/pages/admin/UserManagement'));
const AdminSettings = lazy(() => import('@/pages/admin/AdminSettings'));

const ExternalIntegrations = lazy(() => import('@/pages/ExternalIntegrations'));

function App() {
  const { isLoggedIn, isRestoring, user } = useAuth();
  const sessionPending = <p role="status">Vérification de la session…</p>;

  return (
    <>
      <Suspense fallback={<div className="flex items-center justify-center h-[100vh]">Chargement...</div>}>
        <DynamicNav />
        
        <main id="main-content" tabIndex={-1}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/services" element={<Services />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/about" element={<About />} />
            <Route path="/news/:id" element={<NewsDetail />} />
            <Route path="/actualites/:id" element={<NewsDetail />} />
            <Route path="/actualites" element={<News />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/devis" element={<Devis />} />
            <Route path="/training" element={<Training />} />
            <Route path="/training/content" element={<TrainingContent />} />
            <Route path="/carrieres" element={<LegacyInformation kind="careers" />} />
            <Route path="/mot-general-manager" element={<LegacyInformation kind="manager" />} />
            <Route path="/valeurs-ajoutees" element={<LegacyInformation kind="values" />} />
            <Route path="/mentions-legales" element={<LegacyInformation kind="legal" />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/support" element={<Support />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="/testimonials" element={<TestimonialsPage />} />
            <Route path="/python-services" element={<PythonServices />} />
            <Route path="/external-integrations" element={<ExternalIntegrations />} />
            <Route path="*" element={<NotFound />} />
            <Route path="/profile" element={isRestoring ? sessionPending : isLoggedIn ? <Profile /> : <Login />} />
            <Route path="/appointments" element={isRestoring ? sessionPending : isLoggedIn ? <Appointments /> : <Login />} />
            <Route path="/book" element={isRestoring ? sessionPending : isLoggedIn ? <BookAppointment /> : <Login />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignUp />} />
            {/* Admin routes */}
            <Route path="/admin/dashboard" element={isRestoring ? sessionPending : user?.role === 'admin' ? <AdminDashboard /> : <Login />} />
            <Route path="/admin/contenus" element={isRestoring ? sessionPending : !isLoggedIn ? <Login /> : user?.role === 'admin' ? <PublicContentAdmin /> : <p role="alert">Accès réservé aux administrateurs.</p>} />
            <Route path="/admin/messages" element={isRestoring ? sessionPending : !isLoggedIn ? <Login /> : user?.role === 'admin' ? <ContactInbox /> : <p role="alert">Accès réservé aux administrateurs.</p>} />
            <Route path="/admin/users" element={isRestoring ? sessionPending : user?.role === 'admin' ? <UserManagement /> : <Login />} />
            <Route path="/admin/settings" element={isRestoring ? sessionPending : user?.role === 'admin' ? <AdminSettings /> : <Login />} />
          </Routes>
        </main>
        
        <Footer />
        <ScrollToTop />
      </Suspense>
      
      {/* PWA components */}
      <NetworkStatusIndicator />
      
      {/* Performance monitoring in development */}
      {process.env.NODE_ENV === 'development' && <PerformanceMonitor />}

      {/* Notification systems */}
      <SonnerToaster position="top-right" />
      <Toaster />
    </>
  );
}

export default App;
