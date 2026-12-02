import { useMemo, useState } from 'react';
import type {
  LeaderboardRegion,
  LeaderboardResponse,
  PlayerMemo,
  ValorantAssetMap,
} from '../types';
import { resolveTier } from '../utils/valorantAssets';
import { BookmarkIcon, SearchIcon, TrophyIcon } from './Icons';

const REGIONS: { id: LeaderboardRegion; label: string }[] = [
  { id: 'kr', label: 'KR' },
  { id: 'ap', label: 'AP' },
  { id: 'na', label: 'NA' },
  { id: 'eu', label: 'EU' },
  { id: 'br', label: 'BR' },
  { id: 'latam', label: 'LATAM' },
];

const LIMITS = [100, 300, 500];

interface LeaderboardViewProps {
  region: LeaderboardRegion;
  limit: number;
  data: LeaderboardResponse | null;
  isLoading: boolean;
  error: string;
  assets: ValorantAssetMap;
  getMemo: (puuid: string) => PlayerMemo | undefined;
  onChangeRegion: (region: LeaderboardRegion) => void;
  onChangeLimit: (limit: number) => void;
  onSelectPlayer: (name: string, tag: string) => void;
}

export function LeaderboardView({
  region,
  limit,
  data,
  isLoading,
  error,
  assets,
  getMemo,
  onChangeRegion,
  onChangeLimit,
  onSelectPlayer,
}: LeaderboardViewProps) {
  const [filterQuery, setFilterQuery] = useState<string>('');

  const filteredPlayers = useMemo(() => {
    const list = data?.players ?? [];
    const q = filterQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter((p) => {
      if (p.isAnonymized) return false;
      const full = `${p.name}#${p.tag}`.toLowerCase();
      if (full.includes(q)) return true;
      return (p.previousNames ?? []).some((prev) => prev.toLowerCase().includes(q));
    });
  }, [data, filterQuery]);

  return (
    <section className="leaderboard-view animate-rise">
      <div className="lb-header-card">
        <div className="lb-title-row">
          <div className="lb-title-wrap">
            <span className="lb-title-icon">
              <TrophyIcon size={20} />
            </span>
            <div>
              <h1 className="lb-title">서버별 공식 리더보드</h1>
              <p className="lb-subtitle">
                공개 닉네임을 클릭하면 해당 플레이어의 경쟁전 조우 패턴 분석 화면으로 이동합니다.
              </p>
            </div>
          </div>

          <div className="lb-limit-group" role="group" aria-label="표시 인원 수">
            {LIMITS.map((val) => (
              <button
                key={val}
                type="button"
                disabled={isLoading}
                className={`lb-limit-btn num ${limit === val ? 'active' : ''}`}
                onClick={() => onChangeLimit(val)}
              >
                TOP {val}
              </button>
            ))}
          </div>
        </div>

        <div className="lb-controls-row">
          <div className="lb-region-tabs" role="tablist" aria-label="서버 선택">
            {REGIONS.map((r) => (
              <button
                key={r.id}
                type="button"
                role="tab"
                aria-selected={region === r.id}
                disabled={isLoading}
                className={`lb-region-btn ${region === r.id ? 'active' : ''}`}
                onClick={() => onChangeRegion(r.id)}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="player-search-wrap">
            <SearchIcon size={16} className="player-search-icon" />
            <input
              type="text"
              className="player-search-input"
              placeholder="닉네임 또는 이전 닉네임 검색..."
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
            />
          </div>
        </div>
      </div>

      {error && (
        <div className="status-banner status-error" role="alert">
          <span className="status-text">{error}</span>
        </div>
      )}

      {isLoading ? (
        <div className="lb-skeleton-list">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} className="skeleton-card skeleton-match">
              <div className="skeleton-line xs shimmer" />
              <div className="skeleton-match-mid">
                <div className="skeleton-line md shimmer" />
                <div className="skeleton-line sm shimmer" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredPlayers.length === 0 ? (
        <div className="empty-card">
          <p className="empty-text">조건에 해당하는 리더보드 플레이어가 없습니다.</p>
        </div>
      ) : (
        <div className="lb-list">
          {filteredPlayers.map((p) => {
            const tierInfo = resolveTier(assets, p.tier);
            const memo = !p.isAnonymized && p.puuid ? getMemo(p.puuid) : undefined;
            const prevNames = p.previousNames ?? [];

            return (
              <article
                key={`${p.rank}-${p.puuid || 'anon'}`}
                className={`lb-row-card ${p.rank <= 3 ? `top-${p.rank}` : ''} ${
                  p.isAnonymized ? 'is-anon' : ''
                }`}
              >
                <div className="lb-rank num">#{p.rank}</div>

                <div className="lb-tier" title={tierInfo.name}>
                  {tierInfo.icon ? (
                    <img
                      src={tierInfo.icon}
                      alt={tierInfo.name}
                      width={26}
                      height={26}
                      loading="lazy"
                      className="lb-tier-icon"
                    />
                  ) : (
                    <span className="lb-tier-fallback">{tierInfo.name}</span>
                  )}
                </div>

                <div className="lb-player-col">
                  <div className="lb-name-line">
                    {p.isAnonymized || !p.name ? (
                      <span className="lb-anon-name">비공개 플레이어</span>
                    ) : (
                      <button
                        type="button"
                        className="lb-player-btn"
                        onClick={() => onSelectPlayer(p.name, p.tag)}
                      >
                        <span className="lb-player-name">{p.name}</span>
                        {p.tag && <span className="lb-player-tag">#{p.tag}</span>}
                      </button>
                    )}

                    {memo && (
                      <span className={`memo-badge tag-${memo.tag}`} title={memo.note || memo.tag}>
                        <BookmarkIcon size={11} />
                        <span>{memo.tag}</span>
                      </span>
                    )}
                  </div>

                  {prevNames.length > 0 && (
                    <div className="prev-names-row">
                      <span className="prev-name-chip">이전: {prevNames.join(', ')}</span>
                    </div>
                  )}
                </div>

                <div className="lb-stats-col num">
                  <span className="lb-rr">{p.rr} RR</span>
                  <span className="lb-wins">{p.wins}승</span>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="lb-footnote">
        KR · AP · NA · EU · BR · LATAM 상위권 닉네임은 매일 시간대별 자동 스냅샷으로 누적되어 닉네임 변경 이력을 확인할 수 있습니다.
      </p>
    </section>
  );
}
