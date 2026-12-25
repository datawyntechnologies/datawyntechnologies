import { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AgencyProvider } from './context/AgencyContext';
import { AuthProvider } from './context/AuthContext';
import { Layout } from './components/Layout';
import { SiteLoader } from './components/SiteLoader';
import { lenis } from './lib/lenis';

const HomePage = lazy(() =>
  import('./pages/HomePage').then((m) => ({ default: m.HomePage }))
);

const ServicesPage = lazy(() =>
  import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage }))
);
const ServiceDetailPage = lazy(() =>
  import('./pages/ServiceDetailPage').then((m) => ({ default: m.ServiceDetailPage }))
);
const WorkPage = lazy(() =>
  import('./pages/WorkPage').then((m) => ({ default: m.WorkPage }))
);
const WorkDetailPage = lazy(() =>
  import('./pages/WorkDetailPage').then((m) => ({ default: m.WorkDetailPage }))
);
const ProductsPage = lazy(() =>
  import('./pages/ProductsPage').then((m) => ({ default: m.ProductsPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const BlogPage = lazy(() =>
  import('./pages/BlogPage').then((m) => ({ default: m.BlogPage }))
);
const BlogDetailPage = lazy(() =>
  import('./pages/BlogDetailPage').then((m) => ({ default: m.BlogDetailPage }))
);
const CareersPage = lazy(() =>
  import('./pages/CareersPage').then((m) => ({ default: m.CareersPage }))
);
const CareerDetailPage = lazy(() =>
  import('./pages/CareerDetailPage').then((m) => ({ default: m.CareerDetailPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage }))
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    lenis.scrollTo(0, { immediate: true });
  }, [pathname]);
  return null;
}

function RouteFallback() {
  return (
    <div className="min-h-[100svh] bg-[#F7F7F5] flex items-center justify-center">
      <div className="h-8 w-48 bg-[#EAEAEA] animate-pulse rounded-lg" />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AgencyProvider>
        <AuthProvider>
          <ScrollToTop />
          <SiteLoader />
          <Layout>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/services" element={<ServicesPage />} />
                <Route path="/services/:slug" element={<ServiceDetailPage />} />
                <Route path="/work" element={<WorkPage />} />
                <Route path="/work/:slug" element={<WorkDetailPage />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/blog" element={<BlogPage />} />
                <Route path="/blog/:slug" element={<BlogDetailPage />} />
                <Route path="/careers" element={<CareersPage />} />
                <Route path="/careers/:slug" element={<CareerDetailPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<HomePage />} />
              </Routes>
            </Suspense>
          </Layout>
        </AuthProvider>
      </AgencyProvider>
    </BrowserRouter>
  );
}
