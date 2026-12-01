import type { AccountInfo, OverallSummary, PlayerMemo } from '../types';
import { BookmarkIcon } from './Icons';

interface WinRateRingProps {
  winRate: number;
}

function WinRateRing({ winRate }: WinRateRingProps) {
  const size = 64;
  const stroke = 6;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, winRate));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="win-ring" aria-label={`승률 ${clamped}%`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          className="win-ring-track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          fill="none"
        />
        <circle
          className="win-ring-progress"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span className="win-ring-label num">{Math.round(clamped)}%</span>
    </div>
  );
}

interface ProfileCardProps {
  account: AccountInfo;
  previousNames: string[];
  matchesCount: number;
  summary: OverallSummary;
  modeFilter: 'competitive' | 'all';
  isLoading: boolean;
  memo?: PlayerMemo;
  onEditMemo: (puuid: string, name: string) => void;
  onModeChange: (mode: 'competitive' | 'all') => void;
}

export function ProfileCard({
  account,
  previousNames,
  matchesCount,
  summary,
  modeFilter,
  isLoading,
  memo,
  onEditMemo,
  onModeChange,
}: ProfileCardProps) {
  const regionLabel = (account.region || 'kr').toUpperCase();
  const fullName = `${account.name}#${account.tag}`;

  return (
    <section className="profile-card animate-rise">
      <div className="profile-top">
        <div className="profile-identity">
          <div className="profile-name-row">
            <h1 className="profile-name num">{account.name}</h1>
            <span className="profile-tag num">#{account.tag}</span>
            <span className="region-pill">{regionLabel}</span>
            <button
              type="button"
              className={`memo-trigger-btn ${memo ? `has-memo tag-${memo.tag}` : ''}`}
              title={memo?.note || '개인 메모 추가'}
              onClick={() => onEditMemo(account.puuid, fullName)}
            >
              <BookmarkIcon size={13} />
              <span>{memo ? memo.tag : '메모 추가'}</span>
            </button>
          </div>

          {previousNames.length > 0 && (
            <div className="prev-names-row">
              <span className="prev-name-chip">이전 닉네임: {previousNames.join(', ')}</span>
            </div>
          )}

          <p className="profile-meta">
            분석 <strong className="tabular">{matchesCount}경기</strong>
            {' · '}반복 조우 <strong className="tabular">{summary.repeatPlayersCount}명</strong>
            {' · '}특이 조우{' '}
            <strong className={`tabular ${summary.suspiciousCount > 0 ? 'text-accent' : ''}`}>
              {summary.suspiciousCount}명
            </strong>
          </p>
        </div>

        <div className="mode-segment" role="group" aria-label="분석 모드 선택">
          <button
            type="button"
            disabled={isLoading}
            className={`mode-seg-btn ${modeFilter === 'competitive' ? 'active' : ''}`}
            onClick={() => onModeChange('competitive')}
          >
            경쟁전만 (추천)
          </button>
          <button
            type="button"
            disabled={isLoading}
            className={`mode-seg-btn ${modeFilter === 'all' ? 'active' : ''}`}
            onClick={() => onModeChange('all')}
          >
            전체 모드
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-item kpi-winrate">
          <WinRateRing winRate={summary.winRate} />
          <div className="kpi-win-text">
            <span className="kpi-label">전적 · 승률</span>
            <span className="kpi-value num">
              {summary.wins}승 {summary.losses}패
              {summary.draws > 0 ? ` ${summary.draws}무` : ''}
            </span>
          </div>
        </div>

        <div className="kpi-item">
          <span className="kpi-label">평균 KDA</span>
          <span className={`kpi-value kpi-lg num ${summary.kda >= 2.0 ? 'text-win' : ''}`}>
            {summary.kda}
          </span>
          <span className="kpi-sub num">
            {summary.avgKills} / {summary.avgDeaths} / {summary.avgAssists}
          </span>
        </div>

        <div className="kpi-item">
          <span className="kpi-label">평균 ACS</span>
          <span className="kpi-value kpi-lg num">{summary.avgAcs}</span>
          <span className="kpi-sub">라운드당 전투 점수</span>
        </div>

        <div className="kpi-item">
          <span className="kpi-label">동일 큐 반복 조우</span>
          <span className="kpi-value kpi-lg num">{summary.repeatPlayersCount}명</span>
          <span className="kpi-sub">비파티 2회 이상 만남</span>
        </div>
      </div>
    </section>
  );
}
