import type { MatchParticipant, MatchSummary, PlayerMemo, ValorantAssetMap } from '../types';
import { formatRelativeTime, resolveAgent, resolveTier } from '../utils/valorantAssets';
import { BookmarkIcon, ChevronDownIcon } from './Icons';

interface ScoreboardProps {
  participants: MatchParticipant[];
  assets: ValorantAssetMap;
  highlightedPuuid: string | null;
  getMemo: (puuid: string) => PlayerMemo | undefined;
  onSearchPlayer: (name: string, tag: string) => void;
  onJumpToDetail: (puuid: string) => void;
}

function Scoreboard({
  participants,
  assets,
  highlightedPuuid,
  getMemo,
  onSearchPlayer,
  onJumpToDetail,
}: ScoreboardProps) {
  const friendlyTeam = participants.filter((p) => p.isTarget || p.isAlly);
  const enemyTeam = participants.filter((p) => !p.isTarget && !p.isAlly);

  const groups = [
    { key: 'ally', title: '아군 팀', list: friendlyTeam },
    { key: 'enemy', title: '적군 팀', list: enemyTeam },
  ];

  return (
    <div className="scoreboard-panel">
      {groups.map((group) => (
        <div key={group.key} className={`team-board team-${group.key}`}>
          <div className="team-board-header">
            <span className="tb-col-player">{group.title}</span>
            <span className="tb-col-tier">티어</span>
            <span className="tb-col-acs">ACS</span>
            <span className="tb-col-kda">K / D / A</span>
            <span className="tb-col-met">조우</span>
          </div>

          {group.list.map((p) => {
            const pAgent = resolveAgent(assets, p.agentId, p.agent);
            const pTier = resolveTier(assets, p.tier, p.tierName);
            const isRepeat = !p.isTarget && !p.sameParty && p.metCount >= 2;
            const isHighlighted = highlightedPuuid === p.puuid;
            const memo = getMemo(p.puuid);

            return (
              <div
                key={p.puuid}
                className={`sb-row ${p.isTarget ? 'is-target' : ''} ${
                  isRepeat ? 'is-repeat' : ''
                } ${isHighlighted ? 'is-highlighted' : ''}`}
              >
                <div className="sb-player">
                  {pAgent.icon ? (
                    <img
                      src={pAgent.icon}
                      alt={pAgent.name}
                      width={28}
                      height={28}
                      loading="lazy"
                      className="sb-agent-icon"
                    />
                  ) : (
                    <span className="sb-agent-placeholder">{pAgent.name.slice(0, 1)}</span>
                  )}
                  <div className="sb-name-wrap">
                    {p.isTarget || !p.name ? (
                      <span className="sb-name">
                        <span className="sb-name-text">{p.fullName}</span>
                        {p.isTarget && <span className="me-pill">나</span>}
                      </span>
                    ) : (
                      <button
                        type="button"
                        className="sb-player-btn"
                        title={`${p.fullName} 전적 검색하기`}
                        onClick={() => onSearchPlayer(p.name, p.tag)}
                      >
                        {p.fullName}
                      </button>
                    )}
                    <span className="sb-agent-sub">
                      <span>{pAgent.name}</span>
                      {p.sameParty && <span className="party-pill">파티</span>}
                      {memo && (
                        <span className={`memo-badge sm tag-${memo.tag}`} title={memo.note || memo.tag}>
                          <BookmarkIcon size={10} />
                          <span>{memo.tag}</span>
                        </span>
                      )}
                    </span>
                  </div>
                </div>

                <div className="sb-tier" title={pTier.name}>
                  {pTier.icon ? (
                    <img
                      src={pTier.icon}
                      alt={pTier.name}
                      width={22}
                      height={22}
                      loading="lazy"
                      className="sb-tier-icon"
                    />
                  ) : (
                    <span className="sb-tier-text">{pTier.name}</span>
                  )}
                </div>

                <div className="sb-acs num">{p.acs.toFixed(0)}</div>

                <div className="sb-kda num">
                  {p.kills}/{p.deaths}/{p.assists}
                </div>

                <div className="sb-met">
                  {p.isTarget ? (
                    <span className="met-muted">-</span>
                  ) : p.metCount >= 2 ? (
                    <button
                      type="button"
                      className={`met-pill num ${p.sameParty ? 'party' : 'repeat'}`}
                      onClick={() => onJumpToDetail(p.puuid)}
                    >
                      {p.metCount}회
                    </button>
                  ) : (
                    <span className="met-muted">1회</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

interface MatchCardProps {
  match: MatchSummary;
  assets: ValorantAssetMap;
  isExpanded: boolean;
  highlightedPuuid: string | null;
  getMemo: (puuid: string) => PlayerMemo | undefined;
  onToggle: (matchId: string) => void;
  onSearchPlayer: (name: string, tag: string) => void;
  onJumpToDetail: (puuid: string) => void;
}

export function MatchCard({
  match,
  assets,
  isExpanded,
  highlightedPuuid,
  getMemo,
  onToggle,
  onSearchPlayer,
  onJumpToDetail,
}: MatchCardProps) {
  const agentInfo = resolveAgent(assets, match.agentId, match.agent);
  const tierInfo = resolveTier(assets, match.tier, match.tierName);
  const resultClass =
    match.result === '승리' ? 'win' : match.result === '패배' ? 'loss' : 'draw';
  const participants = match.participants ?? [];

  return (
    <article className={`match-card match-${resultClass} ${isExpanded ? 'expanded' : ''}`}>
      <button
        type="button"
        className="match-summary-btn"
        aria-expanded={isExpanded}
        onClick={() => onToggle(match.matchId)}
      >
        <div className="match-avatar-wrap">
          {agentInfo.icon ? (
            <img
              src={agentInfo.icon}
              alt={agentInfo.name}
              width={44}
              height={44}
              loading="lazy"
              className="match-agent-img"
            />
          ) : (
            <span className="match-agent-placeholder">{agentInfo.name.slice(0, 1)}</span>
          )}
        </div>

        <div className="match-main-info">
          <div className="match-result-line">
            <span className={`match-result-label ${resultClass}`}>{match.result}</span>
            {(match.roundsWon > 0 || match.roundsLost > 0) && (
              <span className="match-score-pill num">
                {match.roundsWon} : {match.roundsLost}
              </span>
            )}
          </div>

          <div className="match-sub-line">
            {match.map} · {formatRelativeTime(match.gameStart)}
          </div>

          <div className="match-badges-line">
            {match.suspectCount > 0 && (
              <span className="m-badge suspect">특이 {match.suspectCount}명</span>
            )}
            {match.repeatCount > 0 && (
              <span className="m-badge repeat">재조우 {match.repeatCount}명</span>
            )}
            {match.suspectCount === 0 && match.repeatCount === 0 && (
              <span className="m-badge neutral">전원 초면</span>
            )}
          </div>
        </div>

        <div className="match-agent-tier-col">
          <span className="match-agent-name">{agentInfo.name}</span>
          <span className="match-tier-row">
            {tierInfo.icon && (
              <img
                src={tierInfo.icon}
                alt={tierInfo.name}
                width={18}
                height={18}
                loading="lazy"
                className="match-tier-icon"
              />
            )}
            <span>{tierInfo.name}</span>
          </span>
        </div>

        <div className="match-mode-col">
          <span className="match-mode-label">{match.mode}</span>
        </div>

        <div className="match-kda-col">
          <div className="match-kda-nums num">
            <span>{match.kills}</span>
            <span className="kda-slash">/</span>
            <span className="kda-deaths">{match.deaths}</span>
            <span className="kda-slash">/</span>
            <span>{match.assists}</span>
          </div>
          <div className="match-acs-line num">ACS {match.acs.toFixed(0)}</div>
        </div>

        <span className={`match-chevron ${isExpanded ? 'rotated' : ''}`} aria-hidden="true">
          <ChevronDownIcon size={18} />
        </span>
      </button>

      {isExpanded && participants.length > 0 && (
        <Scoreboard
          participants={participants}
          assets={assets}
          highlightedPuuid={highlightedPuuid}
          getMemo={getMemo}
          onSearchPlayer={onSearchPlayer}
          onJumpToDetail={onJumpToDetail}
        />
      )}
    </article>
  );
}
