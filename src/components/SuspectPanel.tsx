import type { PlayerStat } from '../types';
import { CheckIcon, CopyIcon } from './Icons';

interface SuspectPanelProps {
  players: PlayerStat[];
  copiedId: string | null;
  onSearchPlayer: (name: string, tag: string) => void;
  onJumpToDetail: (puuid: string) => void;
  onCopyReport: (player: PlayerStat) => void;
}

export function SuspectPanel({
  players,
  copiedId,
  onSearchPlayer,
  onJumpToDetail,
  onCopyReport,
}: SuspectPanelProps) {
  if (players.length === 0) return null;

  return (
    <section className="suspect-panel animate-rise" aria-label="의심 플레이어 감지">
      <div className="suspect-panel-header">
        <h2 className="suspect-panel-title">
          🚨 어뷰징 · 동시큐 의심 플레이어 감지 ({players.length}명)
        </h2>
      </div>

      <div className="suspect-grid">
        {players.map((sp) => {
          const isCopied = copiedId === sp.puuid;
          const clampedScore = Math.max(0, Math.min(100, sp.suspicionScore));

          return (
            <article key={sp.puuid} className={`suspect-card level-${sp.suspicionLevel}`}>
              <div className="suspect-card-top">
                <button
                  type="button"
                  className="suspect-name-btn"
                  disabled={!sp.gameName || !sp.tagLine}
                  onClick={() => {
                    if (sp.gameName && sp.tagLine) {
                      onSearchPlayer(sp.gameName, sp.tagLine);
                    }
                  }}
                >
                  {sp.name}
                </button>
                <span className={`risk-pill ${sp.suspicionLevel} num`}>
                  {sp.suspicionLevel === 'high' ? '높음' : '주의'} ({sp.suspicionScore}점)
                </span>
              </div>

              <div className="suspect-meter" aria-hidden="true">
                <div
                  className={`suspect-meter-fill ${sp.suspicionLevel}`}
                  style={{ width: `${clampedScore}%` }}
                />
              </div>

              <p className="suspect-reasons">
                {sp.suspicionReasons && sp.suspicionReasons.length > 0
                  ? sp.suspicionReasons.join(' · ')
                  : '반복 조우 패턴'}
              </p>

              <div className="suspect-counts num">
                총 {sp.met}회 (아군 {sp.asAlly} / 적군 {sp.asEnemy})
              </div>

              <div className="suspect-actions">
                <button
                  type="button"
                  className="btn-ghost-sm"
                  onClick={() => onJumpToDetail(sp.puuid)}
                >
                  만난 게임 보기
                </button>
                <button
                  type="button"
                  className="btn-ghost-sm"
                  onClick={() => onCopyReport(sp)}
                >
                  {isCopied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
                  <span>{isCopied ? '복사됨 ✓' : '신고 요약 복사'}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
