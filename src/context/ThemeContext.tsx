import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AdminTheme, PublicTheme } from '../types/portfolio';

const PUBLIC_THEME_KEY = 'portfoliocraft_public_theme';
const ADMIN_THEME_KEY = 'portfoliocraft_admin_theme';

interface ThemeContextValue {
  publicTheme: PublicTheme;
  adminTheme: AdminTheme;
  setPublicTheme: (theme: PublicTheme) => void;
  cyclePublicTheme: () => void;
  setAdminTheme: (theme: AdminTheme) => void;
  toggleAdminTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const THEME_COLOR_MAP: Record<PublicTheme, string> = {
  navy: '#040812',
  black: '#000000',
  light: '#f8fafc',
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [publicTheme, setPublicThemeState] = useState<PublicTheme>(() => {
    try {
      const saved = localStorage.getItem(PUBLIC_THEME_KEY);
      if (saved === 'black' || saved === 'light' || saved === 'navy') return saved;
    } catch {
      // ignore
    }
    return 'navy';
  });

  const [adminTheme, setAdminThemeState] = useState<AdminTheme>(() => {
    try {
      const saved = localStorage.getItem(ADMIN_THEME_KEY);
      if (saved === 'soft-dark' || saved === 'soft-light') return saved;
    } catch {
      // ignore
    }
    return 'soft-light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-public-theme', publicTheme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', THEME_COLOR_MAP[publicTheme]);
    }
    try {
      localStorage.setItem(PUBLIC_THEME_KEY, publicTheme);
    } catch {
      // ignore
    }
  }, [publicTheme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-admin-theme', adminTheme);
    try {
      localStorage.setItem(ADMIN_THEME_KEY, adminTheme);
    } catch {
      // ignore
    }
  }, [adminTheme]);

  const setPublicTheme = useCallback((theme: PublicTheme) => {
    setPublicThemeState(theme);
  }, []);

  const cyclePublicTheme = useCallback(() => {
    setPublicThemeState((prev) =>
      prev === 'navy' ? 'black' : prev === 'black' ? 'light' : 'navy'
    );
  }, []);

  const setAdminTheme = useCallback((theme: AdminTheme) => {
    setAdminThemeState(theme);
  }, []);

  const toggleAdminTheme = useCallback(() => {
    setAdminThemeState((prev) => (prev === 'soft-light' ? 'soft-dark' : 'soft-light'));
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      publicTheme,
      adminTheme,
      setPublicTheme,
      cyclePublicTheme,
      setAdminTheme,
      toggleAdminTheme,
    }),
    [
      publicTheme,
      adminTheme,
      setPublicTheme,
      cyclePublicTheme,
      setAdminTheme,
      toggleAdminTheme,
    ]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx;
}
