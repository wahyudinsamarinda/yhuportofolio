import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { SEED_PORTFOLIO } from '../data/seed';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { ProcessedImageResult } from '../lib/imageUtils';
import type {
  ClientMessage,
  PinnedItem,
  PortfolioStoreState,
  Profile,
  Project,
  UpdateFeedItem,
} from '../types/portfolio';

const STORE_KEY = 'portfoliocraft_store_v1';

interface DataContextValue {
  store: PortfolioStoreState;
  isDemoMode: boolean;
  isRefreshing: boolean;
  saveStatus: 'idle' | 'saving' | 'saved';
  refreshData: () => Promise<void>;
  updateProfile: (patch: Partial<Profile>) => Promise<void>;
  uploadAvatar: (processed: ProcessedImageResult) => Promise<void>;
  removeAvatar: () => Promise<void>;
  uploadProjectCover: (processed: ProcessedImageResult) => Promise<{ url: string; path: string | null }>;
  savePinnedItem: (item: PinnedItem) => Promise<void>;
  deletePinnedItem: (id: string) => Promise<void>;
  saveProject: (project: Project) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  saveUpdateItem: (item: UpdateFeedItem) => Promise<void>;
  deleteUpdateItem: (id: string) => Promise<void>;
  submitMessage: (payload: {
    sender_name: string;
    sender_contact: string;
    body: string;
  }) => Promise<void>;
  markMessageRead: (id: string, isRead: boolean) => Promise<void>;
  deleteMessage: (id: string) => Promise<void>;
  resetDemoData: () => void;
}

const DataContext = createContext<DataContextValue | null>(null);

function loadLocalStore(): PortfolioStoreState {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return SEED_PORTFOLIO;
    const parsed = JSON.parse(raw) as Partial<PortfolioStoreState>;
    return {
      profile: { ...SEED_PORTFOLIO.profile, ...(parsed.profile ?? {}) },
      pinned_items: Array.isArray(parsed.pinned_items)
        ? parsed.pinned_items
        : SEED_PORTFOLIO.pinned_items,
      projects: Array.isArray(parsed.projects) ? parsed.projects : SEED_PORTFOLIO.projects,
      updates_feed: Array.isArray(parsed.updates_feed)
        ? parsed.updates_feed
        : SEED_PORTFOLIO.updates_feed,
      messages: Array.isArray(parsed.messages) ? parsed.messages : SEED_PORTFOLIO.messages,
    };
  } catch {
    return SEED_PORTFOLIO;
  }
}

export function DataProvider({ children }: { children: ReactNode }) {
  const isDemoMode = !isSupabaseConfigured;
  const [store, setStore] = useState<PortfolioStoreState>(() => loadLocalStore());
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  const persistLocal = useCallback((next: PortfolioStoreState) => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
  }, []);

  const flashSaved = useCallback(() => {
    setSaveStatus('saved');
    window.setTimeout(() => {
      setSaveStatus((cur) => (cur === 'saved' ? 'idle' : cur));
    }, 2000);
  }, []);

  const commitLocal = useCallback(
    (updater: (prev: PortfolioStoreState) => PortfolioStoreState) => {
      setStore((prev) => {
        const next = updater(prev);
        persistLocal(next);
        return next;
      });
    },
    [persistLocal]
  );

  const refreshData = useCallback(async () => {
    setIsRefreshing(true);
    try {
      if (isDemoMode || !supabase) {
        await new Promise((resolve) => window.setTimeout(resolve, 480));
        setStore(loadLocalStore());
        return;
      }

      const [profileRes, pinnedRes, projectsRes, updatesRes, messagesRes] = await Promise.all([
        supabase.from('profile').select('*').eq('id', 1).maybeSingle(),
        supabase.from('pinned_items').select('*').order('sort_order', { ascending: true }),
        supabase.from('projects').select('*').order('sort_order', { ascending: true }),
        supabase.from('updates_feed').select('*').order('created_at', { ascending: false }),
        supabase.from('messages').select('*').order('created_at', { ascending: false }),
      ]);

      setStore((prev) => ({
        profile: (profileRes.data as Profile | null) ?? prev.profile,
        pinned_items: (pinnedRes.data as PinnedItem[] | null) ?? prev.pinned_items,
        projects: (projectsRes.data as Project[] | null) ?? prev.projects,
        updates_feed: (updatesRes.data as UpdateFeedItem[] | null) ?? prev.updates_feed,
        messages: (messagesRes.data as ClientMessage[] | null) ?? prev.messages,
      }));
    } catch {
      // keep existing state on transient error
    } finally {
      setIsRefreshing(false);
    }
  }, [isDemoMode]);

  useEffect(() => {
    if (!isDemoMode && supabase) {
      void refreshData();
    }
  }, [isDemoMode, refreshData]);

  const updateProfile = useCallback(
    async (patch: Partial<Profile>) => {
      setSaveStatus('saving');
      const nextProfile: Profile = {
        ...store.profile,
        ...patch,
        id: 1,
        updated_at: new Date().toISOString(),
      };
      if (!isDemoMode && supabase) {
        await supabase.from('profile').upsert(nextProfile);
      }
      commitLocal((prev) => ({ ...prev, profile: nextProfile }));
      flashSaved();
    },
    [commitLocal, flashSaved, isDemoMode, store.profile]
  );

  const uploadAvatar = useCallback(
    async (processed: ProcessedImageResult) => {
      setSaveStatus('saving');
      const oldPath = store.profile.avatar_path;

      if (!isDemoMode && supabase) {
        const storagePath = processed.fileName;
        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(storagePath, processed.blob, {
            contentType: 'image/webp',
            upsert: false,
          });
        if (uploadError) {
          setSaveStatus('idle');
          throw new Error(uploadError.message);
        }
        const { data: pubData } = supabase.storage.from('avatars').getPublicUrl(storagePath);
        await updateProfile({ avatar_url: pubData.publicUrl, avatar_path: storagePath });

        if (oldPath) {
          await supabase.storage.from('avatars').remove([oldPath]);
        }
        return;
      }

      commitLocal((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          avatar_url: processed.dataUrl,
          avatar_path: processed.fileName,
          updated_at: new Date().toISOString(),
        },
      }));
      flashSaved();
    },
    [commitLocal, flashSaved, isDemoMode, store.profile.avatar_path, updateProfile]
  );

  const removeAvatar = useCallback(async () => {
    setSaveStatus('saving');
    const oldPath = store.profile.avatar_path;
    if (!isDemoMode && supabase && oldPath) {
      await supabase.storage.from('avatars').remove([oldPath]);
      await supabase.from('profile').update({ avatar_url: null, avatar_path: null }).eq('id', 1);
    }
    commitLocal((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        avatar_url: null,
        avatar_path: null,
        updated_at: new Date().toISOString(),
      },
    }));
    flashSaved();
  }, [commitLocal, flashSaved, isDemoMode, store.profile.avatar_path]);

  const uploadProjectCover = useCallback(
    async (processed: ProcessedImageResult): Promise<{ url: string; path: string | null }> => {
      if (!isDemoMode && supabase) {
        const { error } = await supabase.storage
          .from('projects')
          .upload(processed.fileName, processed.blob, {
            contentType: 'image/webp',
            upsert: false,
          });
        if (error) throw new Error(error.message);
        const { data } = supabase.storage.from('projects').getPublicUrl(processed.fileName);
        return { url: data.publicUrl, path: processed.fileName };
      }
      return { url: processed.dataUrl, path: processed.fileName };
    },
    [isDemoMode]
  );

  const savePinnedItem = useCallback(
    async (item: PinnedItem) => {
      setSaveStatus('saving');
      if (!isDemoMode && supabase) {
        await supabase.from('pinned_items').upsert(item);
      }
      commitLocal((prev) => {
        const exists = prev.pinned_items.some((p) => p.id === item.id);
        const nextList = exists
          ? prev.pinned_items.map((p) => (p.id === item.id ? item : p))
          : [...prev.pinned_items, item];
        return {
          ...prev,
          pinned_items: nextList.sort((a, b) => a.sort_order - b.sort_order),
        };
      });
      flashSaved();
    },
    [commitLocal, flashSaved, isDemoMode]
  );

  const deletePinnedItem = useCallback(
    async (id: string) => {
      setSaveStatus('saving');
      if (!isDemoMode && supabase) {
        await supabase.from('pinned_items').delete().eq('id', id);
      }
      commitLocal((prev) => ({
        ...prev,
        pinned_items: prev.pinned_items.filter((p) => p.id !== id),
      }));
      flashSaved();
    },
    [commitLocal, flashSaved, isDemoMode]
  );

  const saveProject = useCallback(
    async (project: Project) => {
      setSaveStatus('saving');
      if (!isDemoMode && supabase) {
        await supabase.from('projects').upsert(project);
      }
      commitLocal((prev) => {
        const exists = prev.projects.some((p) => p.id === project.id);
        const nextList = exists
          ? prev.projects.map((p) => (p.id === project.id ? project : p))
          : [project, ...prev.projects];
        return {
          ...prev,
          projects: nextList.sort((a, b) => a.sort_order - b.sort_order),
        };
      });
      flashSaved();
    },
    [commitLocal, flashSaved, isDemoMode]
  );

  const deleteProject = useCallback(
    async (id: string) => {
      setSaveStatus('saving');
      const target = store.projects.find((p) => p.id === id);
      if (!isDemoMode && supabase) {
        await supabase.from('projects').delete().eq('id', id);
        if (target?.cover_path) {
          await supabase.storage.from('projects').remove([target.cover_path]);
        }
      }
      commitLocal((prev) => ({
        ...prev,
        projects: prev.projects.filter((p) => p.id !== id),
      }));
      flashSaved();
    },
    [commitLocal, flashSaved, isDemoMode, store.projects]
  );

  const saveUpdateItem = useCallback(
    async (item: UpdateFeedItem) => {
      setSaveStatus('saving');
      if (!isDemoMode && supabase) {
        await supabase.from('updates_feed').upsert(item);
      }
      commitLocal((prev) => {
        const exists = prev.updates_feed.some((u) => u.id === item.id);
        const nextList = exists
          ? prev.updates_feed.map((u) => (u.id === item.id ? item : u))
          : [item, ...prev.updates_feed];
        return { ...prev, updates_feed: nextList };
      });
      flashSaved();
    },
    [commitLocal, flashSaved, isDemoMode]
  );

  const deleteUpdateItem = useCallback(
    async (id: string) => {
      setSaveStatus('saving');
      if (!isDemoMode && supabase) {
        await supabase.from('updates_feed').delete().eq('id', id);
      }
      commitLocal((prev) => ({
        ...prev,
        updates_feed: prev.updates_feed.filter((u) => u.id !== id),
      }));
      flashSaved();
    },
    [commitLocal, flashSaved, isDemoMode]
  );

  const submitMessage = useCallback(
    async (payload: { sender_name: string; sender_contact: string; body: string }) => {
      const msg: ClientMessage = {
        id: `msg-${Date.now()}`,
        sender_name: payload.sender_name,
        sender_contact: payload.sender_contact,
        body: payload.body,
        is_read: false,
        created_at: new Date().toISOString(),
      };
      if (!isDemoMode && supabase) {
        await supabase.from('messages').insert({
          sender_name: msg.sender_name,
          sender_contact: msg.sender_contact,
          body: msg.body,
        });
      }
      commitLocal((prev) => ({
        ...prev,
        messages: [msg, ...prev.messages],
      }));
    },
    [commitLocal, isDemoMode]
  );

  const markMessageRead = useCallback(
    async (id: string, isRead: boolean) => {
      if (!isDemoMode && supabase) {
        await supabase.from('messages').update({ is_read: isRead }).eq('id', id);
      }
      commitLocal((prev) => ({
        ...prev,
        messages: prev.messages.map((m) => (m.id === id ? { ...m, is_read: isRead } : m)),
      }));
    },
    [commitLocal, isDemoMode]
  );

  const deleteMessage = useCallback(
    async (id: string) => {
      if (!isDemoMode && supabase) {
        await supabase.from('messages').delete().eq('id', id);
      }
      commitLocal((prev) => ({
        ...prev,
        messages: prev.messages.filter((m) => m.id !== id),
      }));
    },
    [commitLocal, isDemoMode]
  );

  const resetDemoData = useCallback(() => {
    setStore(SEED_PORTFOLIO);
    persistLocal(SEED_PORTFOLIO);
    flashSaved();
  }, [flashSaved, persistLocal]);

  const value = useMemo<DataContextValue>(
    () => ({
      store,
      isDemoMode,
      isRefreshing,
      saveStatus,
      refreshData,
      updateProfile,
      uploadAvatar,
      removeAvatar,
      uploadProjectCover,
      savePinnedItem,
      deletePinnedItem,
      saveProject,
      deleteProject,
      saveUpdateItem,
      deleteUpdateItem,
      submitMessage,
      markMessageRead,
      deleteMessage,
      resetDemoData,
    }),
    [
      store,
      isDemoMode,
      isRefreshing,
      saveStatus,
      refreshData,
      updateProfile,
      uploadAvatar,
      removeAvatar,
      uploadProjectCover,
      savePinnedItem,
      deletePinnedItem,
      saveProject,
      deleteProject,
      saveUpdateItem,
      deleteUpdateItem,
      submitMessage,
      markMessageRead,
      deleteMessage,
      resetDemoData,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) {
    throw new Error('useData must be used within DataProvider');
  }
  return ctx;
}
