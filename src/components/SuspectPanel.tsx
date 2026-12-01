import type { PlayerMemo, PlayerStat } from '../types';
import { RIOT_SUPPORT_URL } from '../utils/valorantAssets';
import { BookmarkIcon, CheckIcon, CopyIcon, ExternalLinkIcon } from './Icons';

interface SuspectPanelProps {
  players: PlayerStat[];
  copiedId: string | null;
  getMemo: (puuid: string) => PlayerMemo | undefined;
  onSearchPlayer: (name: string, tag: string) => void;
  onJumpToDetail: (puuid: string) => void;
  onCopyReport: (player: PlayerStat) => void;
}

export function SuspectPanel({
  players,
  copiedId,
  getMemo,
  onSearchPlayer,
  onJumpToDetail,
  onCopyReport,
}: SuspectPanelProps) {
  if (players.length === 0) return null;

  return (
    <section className="suspect-panel animate-rise" aria-label="특이 반복 조우 패턴">
      <div className="suspect-panel-header">
        <h2 className="suspect-panel-title">
          📊 특이 반복 조우 패턴 감지 ({players.length}명)
        </h2>
        <p className="suspect-panel-note">
          단순 경기 통계 기반 참고 지표이며 부정행위를 단정하지 않습니다.
        </p>
      </div>

      <div className="suspect-grid">
        {players.map((sp) => {
          const isCopied = copiedId === sp.puuid;
          const clampedScore = Math.max(0, Math.min(100, sp.suspicionScore));
          const memo = getMemo(sp.puuid);
          const prevNames = sp.previousNames ?? [];

          return (
            <article key={sp.puuid} className={`suspect-card level-${sp.suspicionLevel}`}>
              <div className="suspect-card-top">
                <div className="suspect-name-group">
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
                  {memo && (
                    <span className={`memo-badge tag-${memo.tag}`} title={memo.note || memo.tag}>
                      <BookmarkIcon size={11} />
                      <span>{memo.tag}</span>
                    </span>
                  )}
                </div>
                <span className={`risk-pill ${sp.suspicionLevel} num`}>
                  {sp.suspicionLevel === 'high' ? '높음' : '주의'} ({sp.suspicionScore}점)
                </span>
              </div>

              {prevNames.length > 0 && (
                <div className="prev-names-row">
                  <span className="prev-name-chip">이전: {prevNames.join(', ')}</span>
                </div>
              )}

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
                  <span>{isCopied ? '복사됨 ✓' : '신고 리포트 복사'}</span>
                </button>
                <a
                  href={RIOT_SUPPORT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost-sm support-link-btn"
                >
                  <span>라이엇 1:1 문의</span>
                  <ExternalLinkIcon size={13} />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
