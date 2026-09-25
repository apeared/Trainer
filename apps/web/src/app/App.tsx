import { Suspense, useEffect } from 'react';
import { createBrowserRouter, Navigate, Outlet, RouterProvider, ScrollRestoration, useNavigate } from 'react-router-dom';
import { LoadingState } from '@/ds';
import { setNavigator } from '@/lib/nav';
import { screenRoutes } from './routes';
import { Toaster } from './Toaster';

/** Same-origin `<a href="/…">` clicks become client-side navigations (design-system links are plain anchors). */
function useLinkInterception() {
  const navigate = useNavigate();
  useEffect(() => {
    setNavigator((path) => navigate(path));
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const raw = a.getAttribute('href') || '';
      if (raw === '#') {
        e.preventDefault();
        return;
      }
      if (!raw.startsWith('/') || raw.startsWith('//')) return;
      e.preventDefault();
      navigate(raw);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [navigate]);
}

function Root() {
  useLinkInterception();
  return (
    <>
      <Suspense fallback={<LoadingState />}>
        <Outlet />
      </Suspense>
      <Toaster />
      <ScrollRestoration />
    </>
  );
}

export const router = createBrowserRouter([
  {
    element: <Root />,
    children: [...screenRoutes().map(({ path, Page }) => ({ path, element: <Page /> })), { path: '*', element: <Navigate to="/" replace /> }],
  },
]);

export function App() {
  return <RouterProvider router={router} />;
}
