import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { addBookmark, BookmarkInput, BookmarkRecord, getBookmarks, getUserSettings, removeBookmark } from '@/services/api';
import { useMotionPreference } from '@/features/settings/MotionPreferenceContext';

interface BookmarksContextValue {
  bookmarks: BookmarkRecord[];
  loading: boolean;
  refresh: () => Promise<void>;
  isBookmarked: (resourceType: BookmarkInput['resource_type'], resourceId: string) => boolean;
  toggleBookmark: (bookmark: BookmarkInput) => Promise<boolean>;
}

const BookmarksContext = createContext<BookmarksContextValue | null>(null);

export const BookmarksProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [bookmarks, setBookmarks] = useState<BookmarkRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const { setReducedMotion } = useMotionPreference();

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setBookmarks(await getBookmarks());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh().catch(() => {});
    let active = true;
    getUserSettings().then((settings) => {
      if (active) setReducedMotion(settings.reduced_motion);
    }).catch(() => {});
    return () => { active = false; };
  }, [refresh, setReducedMotion]);

  const isBookmarked = useCallback((resourceType: BookmarkInput['resource_type'], resourceId: string) =>
    bookmarks.some((item) => item.resource_type === resourceType && item.resource_id === resourceId), [bookmarks]);

  const toggleBookmark = useCallback(async (bookmark: BookmarkInput) => {
    const existing = bookmarks.find((item) => item.resource_type === bookmark.resource_type && item.resource_id === bookmark.resource_id);
    if (existing) {
      await removeBookmark(existing.id);
      setBookmarks((current) => current.filter((item) => item.id !== existing.id));
      return false;
    }
    const saved = await addBookmark(bookmark);
    setBookmarks((current) => current.some((item) => item.id === saved.id) ? current : [saved, ...current]);
    return true;
  }, [bookmarks]);

  const value = useMemo(() => ({ bookmarks, loading, refresh, isBookmarked, toggleBookmark }), [bookmarks, loading, refresh, isBookmarked, toggleBookmark]);
  return <BookmarksContext.Provider value={value}>{children}</BookmarksContext.Provider>;
};

export function useBookmarks(): BookmarksContextValue {
  const context = useContext(BookmarksContext);
  if (!context) throw new Error('useBookmarks must be used within BookmarksProvider.');
  return context;
}
