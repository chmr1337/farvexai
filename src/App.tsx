import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { AppProvider } from './context/AppContext';
import { Shell } from './site/Shell';
import { HomePage } from './pages/HomePage';
import { SolutionsPage } from './pages/SolutionsPage';
import { ArchitecturePage } from './pages/ArchitecturePage';
import { CaseStudiesPage } from './pages/CaseStudiesPage';
import { SecurityPage } from './pages/SecurityPage';
import { ContactPage } from './pages/ContactPage';
import { BookPage } from './pages/BookPage';
import { ChecklistPage } from './pages/ChecklistPage';
import { CalculatorPage } from './pages/CalculatorPage';
import { GlossaryPage } from './pages/GlossaryPage';
import { CookiesPage, PrivacyPage, TermsPage } from './pages/LegalPages';

// the admin inbox keeps its own look and its Tailwind styles; they load with it, on /dashboard only
const DashboardPage = lazy(() => import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));

// the demo workspace: the Workflows window at full size, with its own styles, on /demo only
const DemoPage = lazy(() => import('./pages/DemoPage').then((m) => ({ default: m.DemoPage })));

function AppRoutes() {
  const { pathname } = useLocation();
  if (pathname.replace(/\/+$/, '') === '/demo') {
    return (
      <Suspense fallback={null}>
        <DemoPage />
      </Suspense>
    );
  }
  if (pathname.replace(/\/+$/, '') === '/dashboard') {
    return (
      <Suspense fallback={null}>
        <DashboardPage />
      </Suspense>
    );
  }
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/solutions" element={<SolutionsPage />} />
        <Route path="/architecture" element={<ArchitecturePage />} />
        <Route path="/case-studies" element={<CaseStudiesPage />} />
        <Route path="/security" element={<SecurityPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/book" element={<BookPage />} />
        <Route path="/pre-deployment-checklist" element={<ChecklistPage />} />
        <Route path="/invoice-cost-calculator" element={<CalculatorPage />} />
        <Route path="/glossary" element={<GlossaryPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/cookies" element={<CookiesPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </Shell>
  );
}

const isProdHost =
  typeof window !== 'undefined' &&
  window.location.protocol === 'https:' &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1';

/** names the page in Vercel's Speed Insights, which otherwise files every visit under "Unknown" */
function PageSpeed() {
  const { pathname } = useLocation();
  return <SpeedInsights route={pathname.replace(/\/+$/, '') || '/'} />;
}

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
        {isProdHost && <Analytics />}
        {isProdHost && <PageSpeed />}
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
