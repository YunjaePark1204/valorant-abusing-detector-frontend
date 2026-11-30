import type { TabId } from '../hooks/useValTracker';
import { BarChartIcon, SwordsIcon, UsersIcon } from './Icons';

interface TabNavProps {
  activeTab: TabId;
  matchesCount: number;
  playersCount: number;
  onSelectTab: (tab: TabId) => void;
  variant: 'desktop' | 'mobile';
}

export function TabNav({
  activeTab,
  matchesCount,
  playersCount,
  onSelectTab,
  variant,
}: TabNavProps) {
  if (variant === 'mobile') {
    return (
      <nav className="mobile-bottom-nav" aria-label="하단 내비게이션">
        <button
          type="button"
          className={`bottom-nav-btn ${activeTab === 'tracker' ? 'active' : ''}`}
          onClick={() => onSelectTab('tracker')}
        >
          <SwordsIcon size={22} />
          <span>조우 현황</span>
        </button>
        <button
          type="button"
          className={`bottom-nav-btn ${activeTab === 'players' ? 'active' : ''}`}
          onClick={() => onSelectTab('players')}
        >
          <UsersIcon size={22} />
          <span>플레이어</span>
        </button>
        <button
          type="button"
          className={`bottom-nav-btn ${activeTab === 'stats' ? 'active' : ''}`}
          onClick={() => onSelectTab('stats')}
        >
          <BarChartIcon size={22} />
          <span>통계</span>
        </button>
      </nav>
    );
  }

  return (
    <div className="desktop-tabs-sticky" role="tablist" aria-label="분석 탭">
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'tracker'}
        className={`desktop-tab-btn ${activeTab === 'tracker' ? 'active' : ''}`}
        onClick={() => onSelectTab('tracker')}
      >
        <SwordsIcon size={17} />
        <span>게임별 조우 현황 ({matchesCount}전)</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'players'}
        className={`desktop-tab-btn ${activeTab === 'players' ? 'active' : ''}`}
        onClick={() => onSelectTab('players')}
      >
        <UsersIcon size={17} />
        <span>조우 플레이어 ({playersCount}명)</span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={activeTab === 'stats'}
        className={`desktop-tab-btn ${activeTab === 'stats' ? 'active' : ''}`}
        onClick={() => onSelectTab('stats')}
      >
        <BarChartIcon size={17} />
        <span>요원 · 맵 통계</span>
      </button>
    </div>
  );
}
