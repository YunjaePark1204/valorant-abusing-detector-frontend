import type { FormEvent } from 'react';
import { SearchIcon } from './Icons';

interface SearchBarProps {
  value: string;
  onChange: (val: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  variant?: 'large' | 'compact';
}

export function SearchBar({
  value,
  onChange,
  onSubmit,
  isLoading,
  variant = 'large',
}: SearchBarProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form
      className={`search-bar search-bar-${variant}`}
      onSubmit={handleSubmit}
      role="search"
      aria-label="Riot ID 검색"
    >
      <span className="search-icon-wrap">
        <SearchIcon size={variant === 'large' ? 19 : 17} />
      </span>
      <input
        type="text"
        className="search-input"
        placeholder="닉네임#태그 (예: Hide on bush#KR1)"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
      />
      <button
        type="submit"
        className="search-submit-btn"
        disabled={isLoading}
        aria-label="검색"
      >
        {isLoading ? (
          <span className="btn-spinner" aria-hidden="true" />
        ) : variant === 'large' ? (
          '검색'
        ) : (
          <SearchIcon size={17} />
        )}
      </button>
    </form>
  );
}
