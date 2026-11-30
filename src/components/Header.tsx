import { CrosshairIcon } from './Icons';
import { SearchBar } from './SearchBar';

interface HeaderProps {
  showSearch: boolean;
  riotIdInput: string;
  onInputChange: (val: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  onLogoClick: () => void;
}

export function Header({
  showSearch,
  riotIdInput,
  onInputChange,
  onSubmit,
  isLoading,
  onLogoClick,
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
      </div>
    </header>
  );
}
