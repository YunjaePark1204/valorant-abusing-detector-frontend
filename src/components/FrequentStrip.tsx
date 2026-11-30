import type { PlayerStat } from '../types';
import { XIcon } from './Icons';

interface FrequentStripProps {
  players: PlayerStat[];
  highlightedPuuid: string | null;
  onSelect: (puuid: string | null) => void;
}

export function FrequentStrip({
  players,
  highlightedPuuid,
  onSelect,
}: FrequentStripProps) {
  if (players.length === 0) return null;

  return (
    <div className="frequent-strip">
      <div className="frequent-strip-header">
        <span className="frequent-strip-title">🔁 자주 만난 비파티 플레이어</span>
        {highlightedPuuid && (
          <button
            type="button"
            className="clear-filter-btn"
            onClick={() => onSelect(null)}
          >
            <XIcon size={13} />
            <span>필터 해제</span>
          </button>
        )}
      </div>

      <div className="frequent-scroll">
        {players.map((fp) => {
          const active = highlightedPuuid === fp.puuid;
          return (
            <button
              key={fp.puuid}
              type="button"
              className={`freq-chip ${active ? 'active' : ''} risk-${fp.suspicionLevel}`}
              onClick={() => onSelect(active ? null : fp.puuid)}
            >
              {fp.suspicionLevel !== 'none' && (
                <span className={`freq-risk-dot ${fp.suspicionLevel}`} aria-hidden="true" />
              )}
              <span className="freq-chip-body">
                <span className="freq-name">{fp.name}</span>
                <span className="freq-meta num">
                  {fp.soloMet}회 · 아{fp.asAlly}/적{fp.asEnemy}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
