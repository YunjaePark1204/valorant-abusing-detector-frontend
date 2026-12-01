import type { RecentSearch } from '../hooks/useRecentSearches';
import { CrosshairIcon, RepeatIcon, SwordsIcon, TrophyIcon } from './Icons';
import { RecentSearches } from './RecentSearches';
import { SearchBar } from './SearchBar';

interface HeroProps {
  riotIdInput: string;
  onInputChange: (val: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  recentSearches: RecentSearch[];
  onSelectRecent: (name: string, tag: string) => void;
  onRemoveRecent: (name: string, tag: string) => void;
  onClearRecent: () => void;
  onOpenLeaderboard: () => void;
}

export function Hero({
  riotIdInput,
  onInputChange,
  onSubmit,
  isLoading,
  recentSearches,
  onSelectRecent,
  onRemoveRecent,
  onClearRecent,
  onOpenLeaderboard,
}: HeroProps) {
  return (
    <section className="hero animate-rise">
      <div className="hero-badge">
        <span className="hero-badge-dot" aria-hidden="true" />
        <span>VALORANT · 경쟁전 전적 분석</span>
      </div>

      <h1 className="hero-title">
        경기가 끝난 뒤,
        <br />
        <span className="hero-title-accent">누구를 또 만났는지</span> 한눈에.
      </h1>

      <p className="hero-subtitle">
        매치별 10인 스코어보드부터 반복 조우 · 파티 구분 · 이전 닉네임 추적까지 한 번에 확인하세요.
      </p>

      <div className="hero-search-box">
        <SearchBar
          value={riotIdInput}
          onChange={onInputChange}
          onSubmit={onSubmit}
          isLoading={isLoading}
          variant="large"
        />
        <RecentSearches
          items={recentSearches}
          isLoading={isLoading}
          onSelect={onSelectRecent}
          onRemove={onRemoveRecent}
          onClear={onClearRecent}
        />

        <div className="hero-cta-row">
          <button
            type="button"
            className="hero-lb-btn"
            onClick={onOpenLeaderboard}
          >
            <TrophyIcon size={16} />
            <span>KR · AP 상위 리더보드 보기</span>
          </button>
        </div>
      </div>

      <div className="hero-features">
        <article className="feature-card">
          <div className="feature-icon">
            <SwordsIcon size={20} />
          </div>
          <h2 className="feature-title">게임별 10인 스코어보드</h2>
          <p className="feature-desc">
            각 경기의 아군·적군 전원과 ACS, KDA, 티어를 펼쳐보고 닉네임 클릭으로 즉시 역추적합니다.
          </p>
        </article>

        <article className="feature-card">
          <div className="feature-icon">
            <RepeatIcon size={20} />
          </div>
          <h2 className="feature-title">반복 조우 · 파티 자동 구분</h2>
          <p className="feature-desc">
            같은 파티원은 걸러내고 솔로큐에서 반복 매칭된 유저와 승률 편향 · 재매칭 간격을 분석합니다.
          </p>
        </article>

        <article className="feature-card">
          <div className="feature-icon">
            <CrosshairIcon size={20} />
          </div>
          <h2 className="feature-title">이전 닉네임 · 경쟁전 정밀 분석</h2>
          <p className="feature-desc">
            데스매치 오탐 없이 경쟁전 기록을 누적 조회하고 스냅샷 기반 이전 닉네임 이력과 요원·맵 통계를 제공합니다.
          </p>
        </article>
      </div>
    </section>
  );
}
