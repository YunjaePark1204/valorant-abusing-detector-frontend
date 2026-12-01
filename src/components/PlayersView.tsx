import type { PlayerEncounter, PlayerMemo, PlayerStat, ValorantAssetMap } from '../types';
import { formatDateTime, resolveAgent, RIOT_SUPPORT_URL } from '../utils/valorantAssets';
import {
  BookmarkIcon,
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  ExternalLinkIcon,
  SearchIcon,
} from './Icons';

interface EncounterListProps {
  player: PlayerStat;
  encounters: PlayerEncounter[];
  assets: ValorantAssetMap;
  isCopied: boolean;
  onCopyReport: (player: PlayerStat) => void;
}

function EncounterList({
  player,
  encounters,
  assets,
  isCopied,
  onCopyReport,
}: EncounterListProps) {
  return (
    <div className="encounter-list-box">
      <div className="encounter-list-header">
        <div className="encounter-list-title">
          <strong>{player.name}</strong>님과 만난 게임 ({encounters.length}경기)
          {player.suspicionReasons && player.suspicionReasons.length > 0 && (
            <span className="encounter-reasons">
              {' '}
              — {player.suspicionReasons.join(' · ')}
            </span>
          )}
        </div>
        <div className="encounter-list-actions">
          <button
            type="button"
            className="btn-ghost-sm"
            onClick={() => onCopyReport(player)}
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
      </div>

      <div className="encounter-grid">
        {encounters.map((enc) => {
          const theirAgent = resolveAgent(assets, enc.theirAgentId, enc.theirAgent);
          const resultClass =
            enc.targetResult === '승리'
              ? 'win'
              : enc.targetResult === '패배'
              ? 'loss'
              : 'draw';

          return (
            <div key={enc.matchId} className={`encounter-card result-${resultClass}`}>
              <div className="enc-top">
                <span className="enc-date num">{formatDateTime(enc.gameStart)}</span>
                <div className="enc-rel-group">
                  <span className={`enc-rel-badge ${enc.relation === '아군' ? 'ally' : 'enemy'}`}>
                    {enc.relation}
                  </span>
                  {enc.sameParty ? (
                    <span className="party-pill">파티</span>
                  ) : (
                    <span className="solo-pill">솔로</span>
                  )}
                </div>
              </div>

              {enc.gapMinutes != null && (
                <div className="enc-gap-row">
                  <span className="enc-gap-chip num">+{enc.gapMinutes}분 뒤 재매칭</span>
                </div>
              )}

              <div className="enc-map-row">
                <strong>{enc.map}</strong>
                <span className="enc-score num">
                  ({enc.roundsWon}:{enc.roundsLost})
                </span>
              </div>

              <div className="enc-their-row">
                {theirAgent.icon && (
                  <img
                    src={theirAgent.icon}
                    alt={theirAgent.name}
                    width={22}
                    height={22}
                    loading="lazy"
                    className="enc-agent-icon"
                  />
                )}
                <span className="enc-their-stats num">
                  {theirAgent.name} · {enc.theirKills}/{enc.theirDeaths}/{enc.theirAssists} · ACS{' '}
                  {enc.theirAcs.toFixed(0)}
                  {enc.theirDamage ? ` · ${enc.theirDamage}dmg` : ''}
                </span>
              </div>

              <div className={`enc-result ${resultClass}`}>내 결과: {enc.targetResult}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface PlayersViewProps {
  players: PlayerStat[];
  onlyRepeats: boolean;
  excludeParty: boolean;
  playerSearch: string;
  expandedPlayer: string | null;
  copiedId: string | null;
  assets: ValorantAssetMap;
  getMemo: (puuid: string) => PlayerMemo | undefined;
  onEditMemo: (puuid: string, name: string) => void;
  onToggleOnlyRepeats: (val: boolean) => void;
  onToggleExcludeParty: (val: boolean) => void;
  onPlayerSearchChange: (val: string) => void;
  onToggleExpand: (puuid: string) => void;
  onSearchPlayer: (name: string, tag: string) => void;
  onCopyReport: (player: PlayerStat) => void;
}

export function PlayersView({
  players,
  onlyRepeats,
  excludeParty,
  playerSearch,
  expandedPlayer,
  copiedId,
  assets,
  getMemo,
  onEditMemo,
  onToggleOnlyRepeats,
  onToggleExcludeParty,
  onPlayerSearchChange,
  onToggleExpand,
  onSearchPlayer,
  onCopyReport,
}: PlayersViewProps) {
  return (
    <section className="players-view animate-rise">
      <div className="players-toolbar">
        <div className="toolbar-toggles">
          <label className={`toggle-pill ${onlyRepeats ? 'active' : ''}`}>
            <input
              type="checkbox"
              className="sr-only"
              checked={onlyRepeats}
              onChange={(e) => onToggleOnlyRepeats(e.target.checked)}
            />
            <span>2회 이상 조우만 보기</span>
          </label>
          <label className={`toggle-pill ${excludeParty ? 'active' : ''}`}>
            <input
              type="checkbox"
              className="sr-only"
              checked={excludeParty}
              onChange={(e) => onToggleExcludeParty(e.target.checked)}
            />
            <span>파티원 제외</span>
          </label>
        </div>

        <div className="player-search-wrap">
          <SearchIcon size={16} className="player-search-icon" />
          <input
            type="text"
            className="player-search-input"
            placeholder="플레이어 닉네임 검색..."
            value={playerSearch}
            onChange={(e) => onPlayerSearchChange(e.target.value)}
          />
        </div>
      </div>

      {players.length === 0 ? (
        <div className="empty-card">
          <p className="empty-text">
            {onlyRepeats
              ? '2회 이상 만난 플레이어가 없습니다. 상단 "더 불러오기"로 더 많은 경기를 분석해보세요!'
              : '조건에 맞는 플레이어가 없습니다.'}
          </p>
        </div>
      ) : (
        <div className="player-card-list">
          {players.map((p) => {
            const isOpen = expandedPlayer === p.puuid;
            const decidedEnemy = p.enemyWon + p.enemyLost;
            const enemyLossRate =
              decidedEnemy > 0 ? Math.round((p.enemyLost / decidedEnemy) * 100) : 0;
            const enemyWinRate =
              decidedEnemy > 0 ? Math.round((p.enemyWon / decidedEnemy) * 100) : 0;
            const isSkewed = decidedEnemy >= 2 && (enemyWinRate >= 70 || enemyLossRate >= 70);
            const encounters = p.encounters ?? [];
            const prevNames = p.previousNames ?? [];
            const memo = getMemo(p.puuid);

            return (
              <article
                key={p.puuid}
                className={`player-item-card ${
                  p.suspicionLevel === 'high' ? 'suspect-high' : ''
                } ${isOpen ? 'open' : ''}`}
              >
                <div className="player-item-header">
                  <div className="player-item-identity">
                    <div className="player-item-name-row">
                      <button
                        type="button"
                        className="player-item-link"
                        title="이 플레이어 전적 검색"
                        onClick={() => {
                          if (p.gameName && p.tagLine) {
                            onSearchPlayer(p.gameName, p.tagLine);
                          }
                        }}
                      >
                        {p.name}
                      </button>
                      {p.samePartyCount > 0 && (
                        <span className="party-pill num">파티 {p.samePartyCount}</span>
                      )}
                      <button
                        type="button"
                        className={`memo-trigger-btn sm ${memo ? `has-memo tag-${memo.tag}` : ''}`}
                        title={memo?.note || '개인 메모 추가'}
                        onClick={() => onEditMemo(p.puuid, p.name)}
                      >
                        <BookmarkIcon size={11} />
                        <span>{memo ? memo.tag : '메모'}</span>
                      </button>
                    </div>
                    {prevNames.length > 0 && (
                      <div className="prev-names-row">
                        <span className="prev-name-chip">이전: {prevNames.join(', ')}</span>
                      </div>
                    )}
                    <span className="player-item-tier">{p.latestTier}</span>
                  </div>

                  <button
                    type="button"
                    className="player-item-right player-expand-trigger"
                    aria-expanded={isOpen}
                    aria-label={`${p.name} 조우 내역 ${isOpen ? '접기' : '펼치기'}`}
                    onClick={() => onToggleExpand(p.puuid)}
                  >
                    {p.suspicionLevel !== 'none' ? (
                      <span className={`risk-pill ${p.suspicionLevel} num`}>
                        {p.suspicionLevel === 'high' ? '높음' : '주의'} {p.suspicionScore}
                      </span>
                    ) : (
                      <span className="met-pill repeat num">{p.met}회 조우</span>
                    )}
                    <span className={`match-chevron ${isOpen ? 'rotated' : ''}`} aria-hidden="true">
                      <ChevronDownIcon size={18} />
                    </span>
                  </button>
                </div>

                <div
                  className="player-metrics-grid"
                  onClick={() => onToggleExpand(p.puuid)}
                >
                  <div className="pm-cell">
                    <span className="pm-label">만남</span>
                    <span className="pm-val num">{p.met}회</span>
                    <span className="pm-sub num">
                      아군 {p.asAlly} / 적군 {p.asEnemy}
                    </span>
                  </div>

                  <div className="pm-cell">
                    <span className="pm-label">적군 전적</span>
                    {p.asEnemy > 0 ? (
                      <>
                        <span className="pm-val num">
                          {p.enemyWon}승 {p.enemyLost}패
                        </span>
                        <span className={`pm-sub num ${isSkewed ? 'text-accent' : ''}`}>
                          {enemyWinRate >= enemyLossRate
                            ? `승률 ${enemyWinRate}%`
                            : `패배율 ${enemyLossRate}%`}
                        </span>
                      </>
                    ) : (
                      <span className="pm-muted">-</span>
                    )}
                  </div>

                  <div className="pm-cell">
                    <span className="pm-label">아군 전적</span>
                    {p.asAlly > 0 ? (
                      <span className="pm-val num">
                        {p.allyWon}승 {p.allyLost}패
                      </span>
                    ) : (
                      <span className="pm-muted">-</span>
                    )}
                  </div>

                  <div className="pm-cell pm-acs">
                    <span className="pm-label">평균 ACS (아/적)</span>
                    <span className="pm-val num">{p.avgAcs.toFixed(0)}</span>
                    <span className="pm-sub num">
                      {p.asAlly > 0 ? p.acsAsAlly.toFixed(0) : '-'} /{' '}
                      {p.asEnemy > 0 ? p.acsAsEnemy.toFixed(0) : '-'}
                    </span>
                  </div>

                  <div className="pm-cell pm-gauge">
                    <span className="pm-label">패턴 지수</span>
                    <div className="pm-gauge-wrap">
                      <div className="suspect-meter" aria-hidden="true">
                        <div
                          className={`suspect-meter-fill ${p.suspicionLevel}`}
                          style={{ width: `${Math.max(0, Math.min(100, p.suspicionScore))}%` }}
                        />
                      </div>
                      <span className="pm-sub num">
                        {p.suspicionLevel !== 'none' ? `${p.suspicionScore}점` : '일반'}
                      </span>
                    </div>
                  </div>
                </div>

                {isOpen && encounters.length > 0 && (
                  <EncounterList
                    player={p}
                    encounters={encounters}
                    assets={assets}
                    isCopied={copiedId === p.puuid}
                    onCopyReport={onCopyReport}
                  />
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
