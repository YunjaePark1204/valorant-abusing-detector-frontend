import type { ValorantAssetMap } from '../types';
import { resolveAgent } from '../utils/valorantAssets';

export interface AgentStatRow {
  agent: string;
  agentId?: string;
  games: number;
  wins: number;
  k: number;
  d: number;
  a: number;
}

export interface MapStatRow {
  map: string;
  games: number;
  wins: number;
  losses: number;
}

interface StatsViewProps {
  agentStats: AgentStatRow[];
  mapStats: MapStatRow[];
  assets: ValorantAssetMap;
}

export function StatsView({ agentStats, mapStats, assets }: StatsViewProps) {
  return (
    <section className="stats-view animate-rise">
      <div className="stats-panel">
        <h2 className="stats-panel-title">요원별 성적</h2>
        <div className="stats-list">
          {agentStats.map((st) => {
            const info = resolveAgent(assets, st.agentId, st.agent);
            const wr = st.games > 0 ? Math.round((st.wins / st.games) * 100) : 0;
            const kda =
              st.d === 0 ? (st.k + st.a).toFixed(2) : ((st.k + st.a) / st.d).toFixed(2);
            const isGood = wr >= 50;

            return (
              <div key={st.agent} className="stat-bar-card">
                <div className="stat-bar-top">
                  <div className="stat-agent-left">
                    {info.icon ? (
                      <img
                        src={info.icon}
                        alt={info.name}
                        width={32}
                        height={32}
                        loading="lazy"
                        className="stat-agent-icon"
                      />
                    ) : (
                      <span className="stat-agent-placeholder">{info.name.slice(0, 1)}</span>
                    )}
                    <span className="stat-item-name">{info.name}</span>
                  </div>
                  <div className="stat-right-nums num">
                    <span>
                      {st.games}전 {st.wins}승
                    </span>
                    <span className="stat-kda-muted">KDA {kda}</span>
                  </div>
                </div>

                <div className="stat-progress-row">
                  <div className="stat-progress-track">
                    <div
                      className={`stat-progress-fill ${isGood ? 'win' : 'loss'}`}
                      style={{ width: `${wr}%` }}
                    />
                  </div>
                  <span className={`stat-wr-text num ${isGood ? 'text-win' : 'text-loss'}`}>
                    {wr}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="stats-panel">
        <h2 className="stats-panel-title">맵별 승률</h2>
        <div className="stats-list">
          {mapStats.map((ms) => {
            const wr = ms.games > 0 ? Math.round((ms.wins / ms.games) * 100) : 0;
            const isGood = wr >= 50;

            return (
              <div key={ms.map} className="stat-bar-card">
                <div className="stat-bar-top">
                  <span className="stat-item-name">{ms.map}</span>
                  <span className="stat-right-nums num">
                    {ms.wins}승 {ms.losses}패 ({ms.games}전)
                  </span>
                </div>

                <div className="stat-progress-row">
                  <div className="stat-progress-track">
                    <div
                      className={`stat-progress-fill ${isGood ? 'win' : 'loss'}`}
                      style={{ width: `${wr}%` }}
                    />
                  </div>
                  <span className={`stat-wr-text num ${isGood ? 'text-win' : 'text-loss'}`}>
                    {wr}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
