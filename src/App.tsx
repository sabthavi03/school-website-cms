/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { DocumentHeadUpdater } from './components/common/DocumentHeadUpdater';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { PageLayout } from './components/layout/PageLayout';
import { SchoolContentProvider } from './context/SchoolContentContext';
import { SitePreferencesProvider } from './context/SitePreferencesContext';
import { AboutPage } from './pages/AboutPage';
import { AdministrationPage } from './pages/AdministrationPage';
import { AlbumDetailPage } from './pages/AlbumDetailPage';
import { CmsPage } from './pages/CmsPage';
import { ContactPage } from './pages/ContactPage';
import { ExtraCurricularPage } from './pages/ExtraCurricularPage';
import { GalleryPage } from './pages/GalleryPage';
import { HomePage } from './pages/HomePage';
import { NoticeDetailPage } from './pages/NoticeDetailPage';
import { NoticesPage } from './pages/NoticesPage';
import { StudentsPage } from './pages/StudentsPage';

interface RouteLocation {
  pathname: string;
  search: string;
}

function normalizePathname(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

function parseLocation(urlLike: string): RouteLocation {
  const [rawPath, rawSearch = ''] = urlLike.split('?');
  return {
    pathname: normalizePathname(rawPath),
    search: rawSearch ? `?${rawSearch}` : '',
  };
}

export default function App() {
  const [route, setRoute] = useState<RouteLocation>(() => ({
    pathname: normalizePathname(window.location.pathname),
    search: window.location.search || '',
  }));

  useEffect(() => {
    const handlePopState = () => {
      setRoute({
        pathname: normalizePathname(window.location.pathname),
        search: window.location.search || '',
      });
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((pathWithQuery: string) => {
    const target = parseLocation(pathWithQuery);
    const fullTarget = `${target.pathname}${target.search}`;
    const fullCurrent = `${normalizePathname(window.location.pathname)}${window.location.search || ''}`;
    if (fullTarget !== fullCurrent) {
      window.history.pushState({}, '', fullTarget);
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const renderPage = () => {
    const { pathname, search } = route;
    if (pathname === '/') {
      return <HomePage onNavigate={navigate} />;
    }
    if (pathname === '/about') {
      return <AboutPage />;
    }
    if (pathname === '/administration') {
      const params = new URLSearchParams(search);
      return <AdministrationPage initialQuery={params.get('q') || ''} />;
    }
    if (pathname === '/students') {
      return <StudentsPage />;
    }
    if (pathname === '/extra-curricular') {
      return <ExtraCurricularPage />;
    }
    if (pathname === '/gallery') {
      return <GalleryPage onNavigate={navigate} />;
    }
    if (pathname.startsWith('/album/')) {
      const slug = decodeURIComponent(pathname.slice('/album/'.length));
      return <AlbumDetailPage slug={slug} onNavigate={navigate} />;
    }
    if (pathname === '/notices') {
      return <NoticesPage onNavigate={navigate} />;
    }
    if (pathname.startsWith('/notice/')) {
      const slug = decodeURIComponent(pathname.slice('/notice/'.length));
      return <NoticeDetailPage slug={slug} onNavigate={navigate} />;
    }
    if (pathname === '/contact') {
      return <ContactPage />;
    }
    if (pathname === '/cms') {
      return <CmsPage onNavigate={navigate} />;
    }
    return <HomePage onNavigate={navigate} />;
  };

  return (
    <ErrorBoundary>
      <SitePreferencesProvider>
        <SchoolContentProvider>
          <DocumentHeadUpdater pathname={route.pathname} />
          <PageLayout currentPath={route.pathname} onNavigate={navigate}>
            {renderPage()}
          </PageLayout>
        </SchoolContentProvider>
      </SitePreferencesProvider>
    </ErrorBoundary>
  );
}
