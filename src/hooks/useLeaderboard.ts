import { useCallback, useState } from 'react';
import type { LeaderboardRegion, LeaderboardResponse } from '../types';

function getUrl(path: string): string {
  const baseUrl = import.meta.env.VITE_BACKEND_URL?.replace(/\/$/, '') || '';
  return `${baseUrl}${path}`;
}

export function useLeaderboard() {
  const [region, setRegion] = useState<LeaderboardRegion>('kr');
  const [limit, setLimit] = useState<number>(100);
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const loadLeaderboard = useCallback(
    async (targetRegion: LeaderboardRegion, targetLimit = 100) => {
      setRegion(targetRegion);
      setLimit(targetLimit);
      setIsLoading(true);
      setError('');

      try {
        const res = await fetch(
          getUrl(`/api/leaderboard/${encodeURIComponent(targetRegion)}?limit=${targetLimit}`)
        );
        const json = await res.json();
        if (!res.ok) {
          setError(json.error || '리더보드를 불러오지 못했습니다.');
          return;
        }
        setData(json);
      } catch {
        setError('서버와 통신하는 중 오류가 발생했습니다.');
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  return {
    region,
    limit,
    data,
    isLoading,
    error,
    loadLeaderboard,
  };
}
