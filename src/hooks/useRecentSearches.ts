import { useCallback, useState } from 'react';

const RECENT_SEARCHES_KEY = 'val_tracker_recent_v1';

export interface RecentSearch {
  name: string;
  tag: string;
}

export function useRecentSearches() {
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>(() => {
    try {
      const raw = localStorage.getItem(RECENT_SEARCHES_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const saveRecentSearch = useCallback((name: string, tag: string) => {
    setRecentSearches((prev) => {
      const filtered = prev.filter(
        (item) =>
          !(
            item.name.toLowerCase() === name.toLowerCase() &&
            item.tag.toLowerCase() === tag.toLowerCase()
          )
      );
      const updated = [{ name, tag }, ...filtered].slice(0, 6);
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  }, []);

  const removeRecentSearch = useCallback((name: string, tag: string) => {
    setRecentSearches((prev) => {
      const updated = prev.filter(
        (item) =>
          !(
            item.name.toLowerCase() === name.toLowerCase() &&
            item.tag.toLowerCase() === tag.toLowerCase()
          )
      );
      try {
        localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  }, []);

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(RECENT_SEARCHES_KEY);
    } catch {
      // ignore storage errors
    }
  }, []);

  return {
    recentSearches,
    saveRecentSearch,
    removeRecentSearch,
    clearRecentSearches,
  };
}
