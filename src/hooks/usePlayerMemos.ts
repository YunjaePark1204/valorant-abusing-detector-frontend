import { useCallback, useMemo, useState } from 'react';
import type { MemoTag, PlayerMemo } from '../types';

const MEMOS_STORAGE_KEY = 'val_tracker_memos_v1';

function readMemos(): Record<string, PlayerMemo> {
  try {
    const raw = localStorage.getItem(MEMOS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeMemos(next: Record<string, PlayerMemo>) {
  try {
    localStorage.setItem(MEMOS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
}

export function usePlayerMemos() {
  const [memosMap, setMemosMap] = useState<Record<string, PlayerMemo>>(() => readMemos());

  const getMemo = useCallback(
    (puuid: string): PlayerMemo | undefined => {
      if (!puuid) return undefined;
      return memosMap[puuid];
    },
    [memosMap]
  );

  const saveMemo = useCallback(
    (puuid: string, latestName: string, tag: MemoTag, note: string) => {
      if (!puuid) return;
      setMemosMap((prev) => {
        const next: Record<string, PlayerMemo> = {
          ...prev,
          [puuid]: {
            puuid,
            latestName,
            tag,
            note: note.trim().slice(0, 200),
            updatedAt: Date.now(),
          },
        };
        writeMemos(next);
        return next;
      });
    },
    []
  );

  const deleteMemo = useCallback((puuid: string) => {
    setMemosMap((prev) => {
      if (!prev[puuid]) return prev;
      const next = { ...prev };
      delete next[puuid];
      writeMemos(next);
      return next;
    });
  }, []);

  const clearMemos = useCallback(() => {
    setMemosMap({});
    try {
      localStorage.removeItem(MEMOS_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const memosList = useMemo(
    () => Object.values(memosMap).sort((a, b) => b.updatedAt - a.updatedAt),
    [memosMap]
  );

  return {
    memosMap,
    memosList,
    getMemo,
    saveMemo,
    deleteMemo,
    clearMemos,
  };
}
