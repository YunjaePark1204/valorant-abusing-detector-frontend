import type { RecentSearch } from '../hooks/useRecentSearches';
import { ClockIcon, TrashIcon, XIcon } from './Icons';

interface RecentSearchesProps {
  items: RecentSearch[];
  isLoading: boolean;
  onSelect: (name: string, tag: string) => void;
  onRemove: (name: string, tag: string) => void;
  onClear: () => void;
}

export function RecentSearches({
  items,
  isLoading,
  onSelect,
  onRemove,
  onClear,
}: RecentSearchesProps) {
  if (items.length === 0) return null;

  return (
    <div className="recent-wrap">
      <div className="recent-header">
        <span className="recent-label">
          <ClockIcon size={14} />
          <span>최근 검색</span>
        </span>
        <button
          type="button"
          className="recent-clear-btn"
          onClick={onClear}
          disabled={isLoading}
        >
          <TrashIcon size={13} />
          <span>전체 삭제</span>
        </button>
      </div>
      <div className="recent-list">
        {items.map((item) => (
          <div key={`${item.name}#${item.tag}`} className="recent-chip">
            <button
              type="button"
              className="recent-chip-btn"
              disabled={isLoading}
              onClick={() => onSelect(item.name, item.tag)}
            >
              <span className="recent-name">{item.name}</span>
              <span className="recent-tag">#{item.tag}</span>
            </button>
            <button
              type="button"
              className="recent-del-btn"
              aria-label={`${item.name}#${item.tag} 삭제`}
              title="삭제"
              onClick={() => onRemove(item.name, item.tag)}
            >
              <XIcon size={13} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
