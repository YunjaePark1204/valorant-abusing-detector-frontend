import type { AgentAsset, PlayerStat, TierAsset, ValorantAssetMap } from '../types';

export const RIOT_SUPPORT_URL = 'https://support-valorant.riotgames.com/hc/ko/requests/new';

const ASSETS_CACHE_KEY = 'val_tracker_assets_v1';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

interface CachedAssets {
  savedAt: number;
  data: ValorantAssetMap;
}

export async function loadValorantAssets(): Promise<ValorantAssetMap> {
  const empty: ValorantAssetMap = { agentsById: {}, agentsByName: {}, tiersById: {} };

  try {
    const raw = localStorage.getItem(ASSETS_CACHE_KEY);
    if (raw) {
      const parsed: CachedAssets = JSON.parse(raw);
      if (Date.now() - parsed.savedAt < CACHE_TTL_MS && Object.keys(parsed.data.agentsById).length > 0) {
        return parsed.data;
      }
    }
  } catch {
    // ignore cache errors
  }

  try {
    const [koAgentsRes, enAgentsRes, tiersRes] = await Promise.all([
      fetch('https://valorant-api.com/v1/agents?isPlayableCharacter=true&language=ko-KR'),
      fetch('https://valorant-api.com/v1/agents?isPlayableCharacter=true&language=en-US'),
      fetch('https://valorant-api.com/v1/competitivetiers?language=ko-KR'),
    ]);

    const agentsById: Record<string, AgentAsset> = {};
    const agentsByName: Record<string, AgentAsset> = {};
    const tiersById: Record<number, TierAsset> = {};

    const enNames: Record<string, string> = {};
    if (enAgentsRes.ok) {
      const enJson = await enAgentsRes.json();
      for (const a of enJson.data || []) {
        enNames[a.uuid] = a.displayName;
      }
    }

    if (koAgentsRes.ok) {
      const koJson = await koAgentsRes.json();
      for (const a of koJson.data || []) {
        const asset: AgentAsset = {
          uuid: a.uuid,
          displayName: a.displayName,
          englishName: enNames[a.uuid] || a.displayName,
          icon: a.displayIconSmall || a.displayIcon,
        };
        agentsById[a.uuid.toLowerCase()] = asset;
        agentsByName[a.displayName.toLowerCase()] = asset;
        if (asset.englishName) {
          agentsByName[asset.englishName.toLowerCase()] = asset;
        }
      }
    }

    if (tiersRes.ok) {
      const tiersJson = await tiersRes.json();
      const episodes = tiersJson.data || [];
      const latest = episodes[episodes.length - 1];
      if (latest?.tiers) {
        for (const t of latest.tiers) {
          if (!t.smallIcon) continue;
          tiersById[t.tier] = {
            tier: t.tier,
            name: t.tierName,
            icon: t.smallIcon,
          };
        }
      }
    }

    const result: ValorantAssetMap = { agentsById, agentsByName, tiersById };
    if (Object.keys(agentsById).length > 0) {
      try {
        localStorage.setItem(ASSETS_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), data: result }));
      } catch {
        // ignore storage quota errors
      }
    }
    return result;
  } catch {
    return empty;
  }
}

export function resolveAgent(assets: ValorantAssetMap, agentId?: string, agentName?: string): { name: string; icon?: string } {
  if (agentId) {
    const byId = assets.agentsById[agentId.toLowerCase()];
    if (byId) return { name: byId.displayName, icon: byId.icon };
  }
  if (agentName) {
    const byName = assets.agentsByName[agentName.toLowerCase()];
    if (byName) return { name: byName.displayName, icon: byName.icon };
  }
  return { name: agentName || 'Unknown' };
}

export function resolveTier(assets: ValorantAssetMap, tierId?: number, fallbackName?: string): { name: string; icon?: string } {
  if (tierId && tierId > 0) {
    const found = assets.tiersById[tierId];
    if (found) return { name: found.name, icon: found.icon };
  }
  return { name: fallbackName || 'Unranked' };
}

export function formatRelativeTime(unixSec: number): string {
  if (!unixSec) return '';
  const diffSec = Math.max(0, Math.floor(Date.now() / 1000) - unixSec);
  if (diffSec < 60) return '방금 전';
  const min = Math.floor(diffSec / 60);
  if (min < 60) return `${min}분 전`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}시간 전`;
  const days = Math.floor(hr / 24);
  if (days < 30) return `${days}일 전`;
  const d = new Date(unixSec * 1000);
  return `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}`;
}

export function formatDateTime(unixSec: number): string {
  if (!unixSec) return '-';
  const d = new Date(unixSec * 1000);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${mm}/${dd} ${hh}:${mi}`;
}

export function formatKstDateTime(unixSec: number): string {
  if (!unixSec) return '-';
  const d = new Date(unixSec * 1000);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(d);
  const get = (type: string) => parts.find((p) => p.type === type)?.value || '00';
  return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}`;
}

export function buildReportText(targetLabel: string, targetPuuid: string, player: PlayerStat): string {
  const lines = [
    `[VALORANT 경기 패턴 확인 / 공식 고객센터 참고 리포트]`,
    `조회 계정: ${targetLabel} (PUUID: ${targetPuuid})`,
    `대상 플레이어: ${player.name} (PUUID: ${player.puuid})`,
  ];
  if (player.previousNames?.length) {
    lines.push(`기록된 이전 닉네임: ${player.previousNames.join(', ')}`);
  }
  lines.push(
    `조우 요약: 총 ${player.met}회 (비파티 ${player.soloMet}회 | 아군 ${player.allyWon}승 ${player.allyLost}패 / 적군 ${player.enemyWon}승 ${player.enemyLost}패)`,
    `평균 ACS 비교: 아군일 때 ${player.asAlly > 0 ? player.acsAsAlly.toFixed(0) : '-'} vs 적군일 때 ${player.asEnemy > 0 ? player.acsAsEnemy.toFixed(0) : '-'} (전체 ${player.avgAcs.toFixed(0)})`
  );
  if (player.suspicionReasons?.length) {
    lines.push(`참고 지표 (${player.suspicionScore}/100): ${player.suspicionReasons.join(' · ')}`);
  }
  if (player.encounters?.length) {
    lines.push('--- 관련 매치 (KST 기준) ---');
    for (const enc of player.encounters.slice(0, 15)) {
      const startKst = formatKstDateTime(enc.gameStart);
      const endKst =
        enc.gameStart && enc.gameLength
          ? formatKstDateTime(enc.gameStart + enc.gameLength).slice(11)
          : '';
      const timeRange = endKst ? `${startKst}~${endKst} KST` : `${startKst} KST`;
      const gapStr = enc.gapMinutes != null ? ` [+${enc.gapMinutes}분 뒤 재매칭]` : '';
      const partyStr = enc.sameParty
        ? '동일 파티'
        : `솔로큐(파티ID 상이: ${enc.targetPartyId ? enc.targetPartyId.slice(0, 8) : '-'} vs ${enc.theirPartyId ? enc.theirPartyId.slice(0, 8) : '-'})`;
      const dmgStr = enc.theirDamage ? ` · 피해량 ${enc.theirDamage}` : '';

      lines.push(
        `• ${timeRange}${gapStr} | ${enc.map} (${enc.roundsWon}:${enc.roundsLost}) | ${enc.relation} (${partyStr}) | 내 결과: ${enc.targetResult} | 상대 KDA: ${enc.theirKills}/${enc.theirDeaths}/${enc.theirAssists} (ACS ${enc.theirAcs.toFixed(0)}${dmgStr}) | MatchID: ${enc.matchId}`
      );
    }
  }
  lines.push(`라이엇 공식 고객센터: ${RIOT_SUPPORT_URL}`);
  return lines.join('\n');
}
