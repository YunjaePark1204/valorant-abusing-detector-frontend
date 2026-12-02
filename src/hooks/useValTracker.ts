import { useCallback, useEffect, useMemo, useState } from 'react';
import type { AccountInfo, MatchResult, PlayerStat, ValorantAssetMap } from '../types';
import { buildReportText, loadValorantAssets } from '../utils/valorantAssets';
import { useRecentSearches } from './useRecentSearches';

const PAGE_BATCH = 2; // 2 pages * 10 = 20 matches per fetch

export type StatusType = 'info' | 'success' | 'error' | 'warning';
export type TabId = 'tracker' | 'players' | 'stats';

function getUrl(path: string): string {
  const baseUrl = import.meta.env.VITE_BACKEND_URL?.replace(/\/$/, '') || '';
  return `${baseUrl}${path}`;
}

export function useValTracker() {
  const [riotIdInput, setRiotIdInput] = useState<string>('');
  const [account, setAccount] = useState<AccountInfo | null>(null);
  const [modeFilter, setModeFilter] = useState<'competitive' | 'all'>('competitive');
  const [matchesResult, setMatchesResult] = useState<MatchResult | null>(null);

  const [statusMessage, setStatusMessage] = useState<string>('');
  const [statusType, setStatusType] = useState<StatusType>('info');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const [activeTab, setActiveTab] = useState<TabId>('tracker');
  const [expandedMatches, setExpandedMatches] = useState<Record<string, boolean>>({});
  const [expandedPlayer, setExpandedPlayer] = useState<string | null>(null);
  const [highlightedPuuid, setHighlightedPuuid] = useState<string | null>(null);

  const [onlyRepeats, setOnlyRepeats] = useState<boolean>(true);
  const [excludeParty, setExcludeParty] = useState<boolean>(true);
  const [playerSearch, setPlayerSearch] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [assets, setAssets] = useState<ValorantAssetMap>({
    agentsById: {},
    agentsByName: {},
    tiersById: {},
  });

  const {
    recentSearches,
    saveRecentSearch,
    removeRecentSearch,
    clearRecentSearches,
  } = useRecentSearches();

  useEffect(() => {
    loadValorantAssets().then(setAssets);
  }, []);

  const fetchMatches = useCallback(
    async (
      targetAccount: AccountInfo,
      mode: 'competitive' | 'all',
      start = 0,
      limit = 60,
      appendMode = false,
      refresh = false
    ) => {
      const region = (targetAccount.region || 'kr').toLowerCase();
      if (appendMode) {
        setIsLoadingMore(true);
      } else if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
        setStatusType('info');
        setStatusMessage(
          `${targetAccount.name}#${targetAccount.tag} (${region.toUpperCase()})의 ${
            mode === 'competitive' ? '경쟁전' : '전체'
          } 매치를 불러오고 있어요...`
        );
      }

      try {
        const refreshParam = refresh ? '&refresh=true' : '';
        const res = await fetch(
          getUrl(
            `/api/player/matches/${encodeURIComponent(
              targetAccount.puuid
            )}?region=${encodeURIComponent(region)}&mode=${mode}&start=${start}&pages=${PAGE_BATCH}&limit=${limit}${refreshParam}`
          )
        );
        const data: MatchResult & { error?: string } = await res.json();

        if (!res.ok) {
          setStatusType('error');
          setStatusMessage(data.error || '매치 분석에 실패했습니다.');
          return;
        }

        setMatchesResult(data);
        setHighlightedPuuid(null);

        if (!appendMode && !refresh && data.history && data.history.length > 0) {
          setExpandedMatches({ [data.history[0].matchId]: true });
        }

        if (data.warning) {
          setStatusType('warning');
          setStatusMessage(data.warning);
        } else {
          setStatusType('success');
          const modeLabel = mode === 'competitive' ? '경쟁전' : '전체(데스매치 제외 분석)';
          if (data.fromCache) {
            setStatusMessage(
              `${targetAccount.name}#${targetAccount.tag} — 저장된 ${modeLabel} ${data.matchesCount}경기를 빠르게 불러왔습니다. (최신 경기는 '전적 갱신' 클릭)`
            );
          } else if (refresh) {
            setStatusMessage(
              `${targetAccount.name}#${targetAccount.tag} — 최신 ${modeLabel} 전적 갱신 완료 (누적 ${data.matchesCount}경기)`
            );
          } else if (appendMode) {
            setStatusMessage(
              `${targetAccount.name}#${targetAccount.tag} — 이전 전적 포함 누적 ${data.matchesCount}경기 기준으로 반복 조우 · 매치 통계 분석 완료`
            );
          } else {
            setStatusMessage(
              `${targetAccount.name}#${targetAccount.tag} — ${modeLabel} ${data.matchesCount}경기 분석 완료`
            );
          }
        }
      } catch {
        setStatusType('error');
        setStatusMessage('서버와 통신하는 중 오류가 발생했습니다.');
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
        setIsRefreshing(false);
      }
    },
    []
  );

  const searchPlayer = useCallback(
    async (rawName: string, rawTag: string, modeOverride?: 'competitive' | 'all') => {
      const cleanName = rawName.trim();
      const cleanTag = rawTag.trim();
      const activeMode = modeOverride || modeFilter;

      if (!cleanName || !cleanTag) {
        setStatusType('error');
        setStatusMessage('닉네임과 태그(# 뒷부분)를 모두 입력해주세요.');
        return;
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
      setRiotIdInput(`${cleanName}#${cleanTag}`);
      setIsLoading(true);
      setStatusType('info');
      setStatusMessage(`${cleanName}#${cleanTag} 계정 정보를 조회하고 있어요...`);
      setMatchesResult(null);
      setExpandedMatches({});
      setExpandedPlayer(null);
      setHighlightedPuuid(null);

      try {
        const accRes = await fetch(
          getUrl(
            `/api/account/riotid?gameName=${encodeURIComponent(cleanName)}&tagLine=${encodeURIComponent(
              cleanTag
            )}`
          )
        );
        const accData = await accRes.json();

        if (!accRes.ok) {
          setStatusType('error');
          setStatusMessage(accData.error || '플레이어 조회에 실패했습니다.');
          setIsLoading(false);
          return;
        }

        const loadedAccount: AccountInfo = {
          puuid: accData.puuid,
          name: accData.name || cleanName,
          tag: accData.tag || cleanTag,
          region: accData.region || 'kr',
          account_level: accData.account_level,
          previousNames: Array.isArray(accData.previousNames) ? accData.previousNames : undefined,
        };
        setAccount(loadedAccount);
        setRiotIdInput(`${loadedAccount.name}#${loadedAccount.tag}`);
        saveRecentSearch(loadedAccount.name, loadedAccount.tag);

        const params = new URLSearchParams(window.location.search);
        params.set('riotId', `${loadedAccount.name}-${loadedAccount.tag}`);
        params.set('mode', activeMode);
        window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);

        await fetchMatches(loadedAccount, activeMode, 0, 60, false);
      } catch {
        setStatusType('error');
        setStatusMessage('네트워크 에러가 발생했습니다. 잠시 후 다시 시도해주세요.');
        setIsLoading(false);
      }
    },
    [fetchMatches, modeFilter, saveRecentSearch]
  );

  const submitRiotId = useCallback(
    (value?: string) => {
      const target = (value ?? riotIdInput).trim();
      const hashIdx = target.lastIndexOf('#');
      if (hashIdx <= 0 || hashIdx >= target.length - 1) {
        setStatusType('error');
        setStatusMessage('닉네임과 태그(# 뒷부분)를 모두 입력해주세요.');
        return;
      }
      const name = target.slice(0, hashIdx);
      const tag = target.slice(hashIdx + 1);
      searchPlayer(name, tag);
    },
    [riotIdInput, searchPlayer]
  );

  const reset = useCallback(() => {
    setAccount(null);
    setMatchesResult(null);
    setStatusMessage('');
    setRiotIdInput('');
    setExpandedMatches({});
    setExpandedPlayer(null);
    setHighlightedPuuid(null);
    setActiveTab('tracker');
    window.history.replaceState(null, '', window.location.pathname);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const riotId = params.get('riotId');
    const urlMode = params.get('mode') === 'all' ? 'all' : 'competitive';
    if (params.get('mode')) {
      setModeFilter(urlMode);
    }
    if (riotId) {
      const sepIdx = riotId.lastIndexOf('#') !== -1 ? riotId.lastIndexOf('#') : riotId.lastIndexOf('-');
      if (sepIdx > 0 && sepIdx < riotId.length - 1) {
        const n = riotId.slice(0, sepIdx);
        const t = riotId.slice(sepIdx + 1);
        searchPlayer(n, t, urlMode);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleModeChange = useCallback(
    (nextMode: 'competitive' | 'all') => {
      if (nextMode === modeFilter) return;
      setModeFilter(nextMode);
      if (account) {
        const params = new URLSearchParams(window.location.search);
        params.set('mode', nextMode);
        window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
        fetchMatches(account, nextMode, 0, 60, false);
      }
    },
    [account, fetchMatches, modeFilter]
  );

  const handleLoadMore = useCallback(() => {
    if (!account || !matchesResult || isLoadingMore) return;
    const nextStart = matchesResult.nextStart ?? matchesResult.matchesCount;
    const nextLimit = Math.min(200, Math.max(80, matchesResult.matchesCount + 40));
    fetchMatches(account, modeFilter, nextStart, nextLimit, true);
  }, [account, fetchMatches, isLoadingMore, matchesResult, modeFilter]);

  const handleRefresh = useCallback(() => {
    if (!account || isRefreshing || isLoading) return;
    const targetLimit = Math.max(60, matchesResult?.matchesCount ?? 60);
    fetchMatches(account, modeFilter, 0, targetLimit, false, true);
  }, [account, fetchMatches, isLoading, isRefreshing, matchesResult, modeFilter]);

  const toggleMatch = useCallback((matchId: string) => {
    setExpandedMatches((prev) => ({ ...prev, [matchId]: !prev[matchId] }));
  }, []);

  const handleCopyReport = useCallback(
    async (player: PlayerStat) => {
      if (!account) return;
      const text = buildReportText(`${account.name}#${account.tag}`, account.puuid, player);
      try {
        await navigator.clipboard.writeText(text);
        setCopiedId(player.puuid);
        setTimeout(() => setCopiedId(null), 2000);
      } catch {
        // clipboard fallback ignored
      }
    },
    [account]
  );

  const jumpToPlayerDetail = useCallback((puuid: string) => {
    setActiveTab('players');
    setOnlyRepeats(false);
    setExcludeParty(false);
    setExpandedPlayer(puuid);
  }, []);

  const selectFrequentPlayer = useCallback(
    (puuid: string | null) => {
      setHighlightedPuuid(puuid);
      if (puuid && matchesResult?.history) {
        const autoOpen: Record<string, boolean> = {};
        for (const m of matchesResult.history) {
          if (m.participants?.some((p) => p.puuid === puuid)) {
            autoOpen[m.matchId] = true;
          }
        }
        setExpandedMatches(autoOpen);
      }
    },
    [matchesResult]
  );

  const frequentNonPartyPlayers = useMemo(() => {
    if (!matchesResult?.players) return [];
    return matchesResult.players.filter((p) => p.soloMet >= 2).slice(0, 10);
  }, [matchesResult]);

  const suspiciousPlayers = useMemo(() => {
    if (!matchesResult?.players) return [];
    return matchesResult.players.filter((p) => p.suspicionLevel !== 'none');
  }, [matchesResult]);

  const filteredPlayers = useMemo(() => {
    if (!matchesResult?.players) return [];
    const q = playerSearch.trim().toLowerCase();
    return matchesResult.players.filter((p) => {
      if (excludeParty && p.soloMet === 0) return false;
      if (onlyRepeats && (excludeParty ? p.soloMet < 2 : p.met < 2)) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [matchesResult, excludeParty, onlyRepeats, playerSearch]);

  const filteredMatches = useMemo(() => {
    if (!matchesResult?.history) return [];
    if (!highlightedPuuid) return matchesResult.history;
    return matchesResult.history.filter((m) =>
      m.participants?.some((p) => p.puuid === highlightedPuuid)
    );
  }, [matchesResult, highlightedPuuid]);

  const { agentStats, mapStats } = useMemo(() => {
    const history = matchesResult?.history || [];
    const byAgent: Record<
      string,
      { agent: string; agentId?: string; games: number; wins: number; k: number; d: number; a: number }
    > = {};
    const byMap: Record<string, { map: string; games: number; wins: number; losses: number }> = {};

    for (const m of history) {
      const aKey = m.agent || 'Unknown';
      if (!byAgent[aKey]) {
        byAgent[aKey] = { agent: aKey, agentId: m.agentId, games: 0, wins: 0, k: 0, d: 0, a: 0 };
      }
      byAgent[aKey].games++;
      if (m.result === '승리') byAgent[aKey].wins++;
      byAgent[aKey].k += m.kills;
      byAgent[aKey].d += m.deaths;
      byAgent[aKey].a += m.assists;

      const mKey = m.map || 'Unknown';
      if (!byMap[mKey]) {
        byMap[mKey] = { map: mKey, games: 0, wins: 0, losses: 0 };
      }
      byMap[mKey].games++;
      if (m.result === '승리') byMap[mKey].wins++;
      else if (m.result === '패배') byMap[mKey].losses++;
    }

    return {
      agentStats: Object.values(byAgent).sort((a, b) => b.games - a.games),
      mapStats: Object.values(byMap).sort((a, b) => b.games - a.games),
    };
  }, [matchesResult]);

  const targetPreviousNames = useMemo(() => {
    const merged = [
      ...(matchesResult?.targetPreviousNames ?? []),
      ...(account?.previousNames ?? []),
    ];
    return Array.from(new Set(merged.filter(Boolean)));
  }, [account, matchesResult]);

  return {
    riotIdInput,
    setRiotIdInput,
    account,
    targetPreviousNames,
    modeFilter,
    matchesResult,
    statusMessage,
    statusType,
    isLoading,
    isLoadingMore,
    isRefreshing,
    activeTab,
    setActiveTab,
    expandedMatches,
    toggleMatch,
    expandedPlayer,
    setExpandedPlayer,
    highlightedPuuid,
    selectFrequentPlayer,
    onlyRepeats,
    setOnlyRepeats,
    excludeParty,
    setExcludeParty,
    playerSearch,
    setPlayerSearch,
    copiedId,
    assets,
    recentSearches,
    removeRecentSearch,
    clearRecentSearches,
    searchPlayer,
    submitRiotId,
    reset,
    handleModeChange,
    handleLoadMore,
    handleRefresh,
    handleCopyReport,
    jumpToPlayerDetail,
    frequentNonPartyPlayers,
    suspiciousPlayers,
    filteredPlayers,
    filteredMatches,
    agentStats,
    mapStats,
  };
}
