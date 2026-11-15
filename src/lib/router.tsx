import React, { createContext, useContext, useEffect, useState } from 'react';
import { resolveRoute, type ParsedRoute } from './filters';

interface RouterContextValue {
  pathname: string;
  search: string;
  route: ParsedRoute;
  navigate: (to: string) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function updateDocumentMeta(route: ParsedRoute) {
  document.title = route.meta.title;
  const descriptionTag = document.querySelector('meta[name="description"]');
  if (descriptionTag) {
    descriptionTag.setAttribute('content', route.meta.description);
  }
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) {
    ogTitle.setAttribute('content', route.meta.title);
  }
  const ogDescription = document.querySelector('meta[property="og:description"]');
  if (ogDescription) {
    ogDescription.setAttribute('content', route.meta.description);
  }
}

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [pathname, setPathname] = useState<string>(() => window.location.pathname || '/');
  const [search, setSearch] = useState<string>(() => window.location.search || '');
  const route = resolveRoute(pathname);

  useEffect(() => {
    updateDocumentMeta(route);
  }, [route]);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname || '/');
      setSearch(window.location.search || '');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (to: string) => {
    const [pathAndQuery, hash] = to.split('#');
    const [rawPath, rawQuery] = (pathAndQuery || '/').split('?');
    const nextPath = rawPath || '/';
    const nextSearch = rawQuery ? `?${rawQuery}` : '';
    const currentFull = `${pathname}${search}`;
    const nextFull = `${nextPath}${nextSearch}`;

    if (nextFull !== currentFull || hash) {
      window.history.pushState({}, '', to);
      setPathname(nextPath);
      setSearch(nextSearch);
    }

    if (hash) {
      const scrollToTarget = () => {
        const el = document.getElementById(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          return true;
        }
        return false;
      };
      requestAnimationFrame(() => {
        if (!scrollToTarget()) {
          window.setTimeout(scrollToTarget, 60);
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  return (
    <RouterContext.Provider value={{ pathname, search, route, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter(): RouterContextValue {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used inside RouterProvider');
  }
  return ctx;
}

interface LinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  to: string;
  children: React.ReactNode;
}

export function Link({ to, onClick, children, ...rest }: LinkProps) {
  const { navigate } = useRouter();

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    onClick?.(event);
    navigate(to);
  };

  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
