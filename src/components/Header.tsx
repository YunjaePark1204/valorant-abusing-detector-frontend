import { BookmarkIcon, CrosshairIcon, TrophyIcon } from './Icons';
import { SearchBar } from './SearchBar';

interface HeaderProps {
  showSearch: boolean;
  riotIdInput: string;
  onInputChange: (val: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  onLogoClick: () => void;
  showLeaderboard: boolean;
  onOpenLeaderboard: () => void;
  memoCount: number;
  onOpenMemos: () => void;
}

export function Header({
  showSearch,
  riotIdInput,
  onInputChange,
  onSubmit,
  isLoading,
  onLogoClick,
  showLeaderboard,
  onOpenLeaderboard,
  memoCount,
  onOpenMemos,
}: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={onLogoClick}
          aria-label="ValTracker 홈으로 이동"
        >
          <span className="brand-icon">
            <CrosshairIcon size={20} />
          </span>
          <span className="brand-wordmark font-display">
            <span className="brand-accent">VAL</span>TRACKER
          </span>
        </button>

        {showSearch && (
          <div className="header-search-desktop">
            <SearchBar
              value={riotIdInput}
              onChange={onInputChange}
              onSubmit={onSubmit}
              isLoading={isLoading}
              variant="compact"
            />
          </div>
        )}

        <div className="header-actions">
          <button
            type="button"
            className={`header-nav-btn ${showLeaderboard ? 'active' : ''}`}
            onClick={onOpenLeaderboard}
          >
            <TrophyIcon size={16} />
            <span>리더보드</span>
          </button>
          <button
            type="button"
            className="header-nav-btn"
            onClick={onOpenMemos}
            aria-label={`내 메모 ${memoCount}개 보기`}
          >
            <BookmarkIcon size={16} />
            <span>내 메모</span>
            {memoCount > 0 && <span className="header-count-pill num">{memoCount}</span>}
          </button>
        </div>
      </div>
    </header>
  );
}
