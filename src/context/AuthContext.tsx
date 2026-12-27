import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const DEMO_SESSION_KEY = 'portfoliocraft_demo_session';

// Local preview demo credentials (active ONLY when Supabase env vars are absent)
export const DEMO_ADMIN_EMAIL = 'admin@portfoliocraft.local';
export const DEMO_ADMIN_CODE = 'demo1234';

interface AuthUser {
  id: string;
  email: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isDemoMode: boolean;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const isDemoMode = !isSupabaseConfigured;
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    if (isDemoMode || !supabase) {
      try {
        const raw = localStorage.getItem(DEMO_SESSION_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as AuthUser;
          if (parsed?.email && active) {
            setUser(parsed);
          }
        }
      } catch {
        // ignore corrupted storage
      }
      if (active) setIsLoading(false);
      return () => {
        active = false;
      };
    }

    // Supabase Auth mode
    const client = supabase;
    const verifySession = async () => {
      try {
        const { data } = await client.auth.getSession();
        const sessionUser = data.session?.user;
        if (sessionUser && active) {
          const { data: isAdmin } = await client.rpc('is_admin');
          if (isAdmin) {
            setUser({ id: sessionUser.id, email: sessionUser.email ?? 'admin' });
          } else {
            await client.auth.signOut();
            setUser(null);
          }
        }
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void verifySession();

    const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        setUser(null);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [isDemoMode]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<{ error: string | null }> => {
      const normalizedEmail = email.trim().toLowerCase();

      if (isDemoMode || !supabase) {
        if (normalizedEmail === DEMO_ADMIN_EMAIL && password === DEMO_ADMIN_CODE) {
          const demoUser: AuthUser = { id: 'demo-owner-1', email: DEMO_ADMIN_EMAIL };
          setUser(demoUser);
          try {
            localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(demoUser));
          } catch {
            // ignore
          }
          return { error: null };
        }
        return {
          error: 'Email atau kata sandi demo tidak cocok. Gunakan tombol isi otomatis di bawah.',
        };
      }

      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (error || !data.user) {
          return { error: error?.message ?? 'Gagal masuk. Periksa kembali email & sandi.' };
        }
        const { data: isAdmin } = await supabase.rpc('is_admin');
        if (!isAdmin) {
          await supabase.auth.signOut();
          return { error: 'Akun ini belum terdaftar sebagai admin pemilik.' };
        }
        setUser({ id: data.user.id, email: data.user.email ?? normalizedEmail });
        return { error: null };
      } catch {
        return { error: 'Terjadi gangguan koneksi saat memverifikasi login.' };
      }
    },
    [isDemoMode]
  );

  const signOut = useCallback(async () => {
    if (isDemoMode || !supabase) {
      setUser(null);
      try {
        localStorage.removeItem(DEMO_SESSION_KEY);
      } catch {
        // ignore
      }
      return;
    }
    await supabase.auth.signOut();
    setUser(null);
  }, [isDemoMode]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isDemoMode,
      isLoading,
      signIn,
      signOut,
    }),
    [user, isDemoMode, isLoading, signIn, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
