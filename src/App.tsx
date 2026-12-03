import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { AppProvider } from './context/AppContext';
import { Layout } from './components/layout/Layout';
import { HomePage } from './pages/HomePage';
import { SolutionsPage } from './pages/SolutionsPage';
import { ArchitecturePage } from './pages/ArchitecturePage';
import { CaseStudiesPage } from './pages/CaseStudiesPage';
import { SecurityPage } from './pages/SecurityPage';
import { ContactPage } from './pages/ContactPage';
import { BookPage } from './pages/BookPage';
import { ChecklistPage } from './pages/ChecklistPage';
import { DashboardPage } from './pages/DashboardPage';
import { CookiesPage, PrivacyPage, TermsPage } from './pages/LegalPages';

function AppRoutes() {
  const { pathname } = useLocation();
  const isDashboard = pathname === '/dashboard' || pathname === '/dashboard.html';

  return (
    <Layout hideChrome={isDashboard}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/index.html" element={<Navigate to="/" replace />} />

        <Route path="/solutions" element={<SolutionsPage />} />
        <Route path="/solutions.html" element={<Navigate to="/solutions" replace />} />

        <Route path="/architecture" element={<ArchitecturePage />} />
        <Route path="/architecture.html" element={<Navigate to="/architecture" replace />} />

        <Route path="/case-studies" element={<CaseStudiesPage />} />
        <Route path="/case-studies.html" element={<Navigate to="/case-studies" replace />} />

        <Route path="/security" element={<SecurityPage />} />
        <Route path="/security.html" element={<Navigate to="/security" replace />} />

        <Route path="/contact" element={<ContactPage />} />
        <Route path="/contact.html" element={<Navigate to="/contact" replace />} />

        <Route path="/book" element={<BookPage />} />
        <Route path="/book.html" element={<Navigate to="/book" replace />} />

        <Route path="/pre-deployment-checklist" element={<ChecklistPage />} />
        <Route path="/pre-deployment-checklist.html" element={<Navigate to="/pre-deployment-checklist" replace />} />

        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/dashboard.html" element={<DashboardPage />} />

        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/privacy.html" element={<Navigate to="/privacy" replace />} />

        <Route path="/terms" element={<TermsPage />} />
        <Route path="/terms.html" element={<Navigate to="/terms" replace />} />

        <Route path="/cookies" element={<CookiesPage />} />
        <Route path="/cookies.html" element={<Navigate to="/cookies" replace />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppRoutes />
        <Analytics />
        <SpeedInsights />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
