import { useRef, useState } from 'react';
import './App.css';
import { Footer } from './components/Footer';
import { FrequentStrip } from './components/FrequentStrip';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { SwordsIcon } from './components/Icons';
import { LeaderboardView } from './components/LeaderboardView';
import { LegalModal } from './components/LegalModal';
import { MatchCard } from './components/MatchCard';
import { MemoEditorModal, MemosDrawerModal } from './components/MemoModal';
import { PlayersView } from './components/PlayersView';
import { ProfileCard } from './components/ProfileCard';
import { SearchBar } from './components/SearchBar';
import { Skeletons } from './components/Skeletons';
import { StatsView } from './components/StatsView';
import { StatusBanner } from './components/StatusBanner';
import { SuspectPanel } from './components/SuspectPanel';
import { TabNav } from './components/TabNav';
import { useLeaderboard } from './hooks/useLeaderboard';
import { usePlayerMemos } from './hooks/usePlayerMemos';
import { useValTracker, type TabId } from './hooks/useValTracker';
import type { LeaderboardRegion } from './types';

function App() {
  const tracker = useValTracker();
  const memos = usePlayerMemos();
  const leaderboard = useLeaderboard();

  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | null>(null);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);
  const [showMemosDrawer, setShowMemosDrawer] = useState<boolean>(false);
  const [editingMemo, setEditingMemo] = useState<{ puuid: string; name: string } | null>(null);
  const tabAnchorRef = useRef<HTMLDivElement>(null);

  const hasDashboard = !showLeaderboard && Boolean(tracker.account && tracker.matchesResult);
  const showCompactHeaderSearch = hasDashboard || tracker.isLoading || showLeaderboard;

  const handleSelectTab = (tab: TabId) => {
    tracker.setActiveTab(tab);
    requestAnimationFrame(() => {
      tabAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleJumpToDetail = (puuid: string) => {
    tracker.jumpToPlayerDetail(puuid);
    requestAnimationFrame(() => {
      tabAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const handleSearchFromAny = (name: string, tag: string) => {
    setShowLeaderboard(false);
    tracker.searchPlayer(name, tag);
  };

  const handleSubmitRiotId = () => {
    setShowLeaderboard(false);
    tracker.submitRiotId();
  };

  const handleOpenLeaderboard = () => {
    setShowLeaderboard(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (!leaderboard.data && !leaderboard.isLoading) {
      leaderboard.loadLeaderboard(leaderboard.region, leaderboard.limit);
    }
  };

  const handleLogoClick = () => {
    setShowLeaderboard(false);
    tracker.reset();
  };

  const handleChangeLbRegion = (r: LeaderboardRegion) => {
    leaderboard.loadLeaderboard(r, leaderboard.limit);
  };

  const handleChangeLbLimit = (l: number) => {
    leaderboard.loadLeaderboard(leaderboard.region, l);
  };

  return (
    <div className={`app-shell ${hasDashboard ? 'has-bottom-nav' : ''}`}>
      <div className="app-bg" aria-hidden="true" />

      <Header
        showSearch={showCompactHeaderSearch}
        riotIdInput={tracker.riotIdInput}
        onInputChange={tracker.setRiotIdInput}
        onSubmit={handleSubmitRiotId}
        isLoading={tracker.isLoading}
        onLogoClick={handleLogoClick}
        showLeaderboard={showLeaderboard}
        onOpenLeaderboard={handleOpenLeaderboard}
        memoCount={memos.memosList.length}
        onOpenMemos={() => setShowMemosDrawer(true)}
      />

      <main className="container main-content">
        {showCompactHeaderSearch && (
          <div className="mobile-search-top">
            <SearchBar
              value={tracker.riotIdInput}
              onChange={tracker.setRiotIdInput}
              onSubmit={handleSubmitRiotId}
              isLoading={tracker.isLoading}
              variant="compact"
            />
          </div>
        )}

        {!showLeaderboard && (
          <StatusBanner message={tracker.statusMessage} type={tracker.statusType} />
        )}

        {showLeaderboard ? (
          <LeaderboardView
            region={leaderboard.region}
            limit={leaderboard.limit}
            data={leaderboard.data}
            isLoading={leaderboard.isLoading}
            error={leaderboard.error}
            assets={tracker.assets}
            getMemo={memos.getMemo}
            onChangeRegion={handleChangeLbRegion}
            onChangeLimit={handleChangeLbLimit}
            onSelectPlayer={handleSearchFromAny}
          />
        ) : (
          <>
            {!hasDashboard && !tracker.isLoading && (
              <Hero
                riotIdInput={tracker.riotIdInput}
                onInputChange={tracker.setRiotIdInput}
                onSubmit={handleSubmitRiotId}
                isLoading={tracker.isLoading}
                recentSearches={tracker.recentSearches}
                onSelectRecent={handleSearchFromAny}
                onRemoveRecent={tracker.removeRecentSearch}
                onClearRecent={tracker.clearRecentSearches}
                onOpenLeaderboard={handleOpenLeaderboard}
              />
            )}

            {tracker.isLoading && !tracker.matchesResult && <Skeletons />}

            {tracker.account && tracker.matchesResult && (
              <div className="dashboard">
                <ProfileCard
                  account={tracker.account}
                  previousNames={tracker.targetPreviousNames}
                  matchesCount={tracker.matchesResult.matchesCount}
                  summary={tracker.matchesResult.summary}
                  modeFilter={tracker.modeFilter}
                  isLoading={tracker.isLoading}
                  isRefreshing={tracker.isRefreshing}
                  fromCache={tracker.matchesResult.fromCache}
                  lastSyncedAt={tracker.matchesResult.lastSyncedAt}
                  memo={memos.getMemo(tracker.account.puuid)}
                  onEditMemo={(puuid, name) => setEditingMemo({ puuid, name })}
                  onModeChange={tracker.handleModeChange}
                  onRefresh={tracker.handleRefresh}
                />

                <SuspectPanel
                  players={tracker.suspiciousPlayers}
                  copiedId={tracker.copiedId}
                  getMemo={memos.getMemo}
                  onSearchPlayer={handleSearchFromAny}
                  onJumpToDetail={handleJumpToDetail}
                  onCopyReport={tracker.handleCopyReport}
                />

                <div ref={tabAnchorRef} className="tab-scroll-anchor" />

                <TabNav
                  variant="desktop"
                  activeTab={tracker.activeTab}
                  matchesCount={tracker.matchesResult.matchesCount}
                  playersCount={(tracker.matchesResult.players ?? []).length}
                  onSelectTab={handleSelectTab}
                />

                {tracker.activeTab === 'tracker' && (
                  <section className="tracker-section animate-rise">
                    <FrequentStrip
                      players={tracker.frequentNonPartyPlayers}
                      highlightedPuuid={tracker.highlightedPuuid}
                      onSelect={tracker.selectFrequentPlayer}
                    />

                    {tracker.filteredMatches.length > 0 ? (
                      <div className="match-list">
                        {tracker.filteredMatches.map((m) => (
                          <MatchCard
                            key={m.matchId}
                            match={m}
                            assets={tracker.assets}
                            isExpanded={Boolean(tracker.expandedMatches[m.matchId])}
                            highlightedPuuid={tracker.highlightedPuuid}
                            getMemo={memos.getMemo}
                            onToggle={tracker.toggleMatch}
                            onSearchPlayer={handleSearchFromAny}
                            onJumpToDetail={handleJumpToDetail}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="empty-card">
                        <span className="empty-icon" aria-hidden="true">
                          <SwordsIcon size={28} />
                        </span>
                        <p className="empty-text">조건에 해당하는 매치 기록이 없습니다.</p>
                      </div>
                    )}

                    <div className="load-more-wrap">
                      {tracker.highlightedPuuid ? (
                        <button
                          type="button"
                          className="load-more-hint-btn"
                          onClick={() => tracker.selectFrequentPlayer(null)}
                        >
                          필터 해제하고 전체 매치 · 이전 전적 보기
                        </button>
                      ) : tracker.matchesResult.hasMore ? (
                        <button
                          type="button"
                          className="load-more-btn"
                          disabled={tracker.isLoadingMore}
                          onClick={tracker.handleLoadMore}
                        >
                          {tracker.isLoadingMore ? (
                            <>
                              <span className="btn-spinner" aria-hidden="true" />
                              <span>추가 매치 불러오는 중…</span>
                            </>
                          ) : (
                            <span>
                              이전 전적 더 불러오기 (현재 {tracker.matchesResult.matchesCount}경기)
                            </span>
                          )}
                        </button>
                      ) : tracker.matchesResult.matchesCount > 0 ? (
                        <p className="load-more-end">
                          불러올 수 있는 최근 전적을 모두 확인했습니다. (총{' '}
                          {tracker.matchesResult.matchesCount}경기)
                        </p>
                      ) : null}
                    </div>
                  </section>
                )}

                {tracker.activeTab === 'players' && (
                  <PlayersView
                    players={tracker.filteredPlayers}
                    onlyRepeats={tracker.onlyRepeats}
                    excludeParty={tracker.excludeParty}
                    playerSearch={tracker.playerSearch}
                    expandedPlayer={tracker.expandedPlayer}
                    copiedId={tracker.copiedId}
                    assets={tracker.assets}
                    getMemo={memos.getMemo}
                    onEditMemo={(puuid, name) => setEditingMemo({ puuid, name })}
                    onToggleOnlyRepeats={tracker.setOnlyRepeats}
                    onToggleExcludeParty={tracker.setExcludeParty}
                    onPlayerSearchChange={tracker.setPlayerSearch}
                    onToggleExpand={(puuid) =>
                      tracker.setExpandedPlayer(tracker.expandedPlayer === puuid ? null : puuid)
                    }
                    onSearchPlayer={handleSearchFromAny}
                    onCopyReport={tracker.handleCopyReport}
                  />
                )}

                {tracker.activeTab === 'stats' && (
                  <StatsView
                    agentStats={tracker.agentStats}
                    mapStats={tracker.mapStats}
                    assets={tracker.assets}
                  />
                )}
              </div>
            )}
          </>
        )}
      </main>

      <Footer onOpenLegal={setLegalModal} />

      {hasDashboard && tracker.matchesResult && (
        <TabNav
          variant="mobile"
          activeTab={tracker.activeTab}
          matchesCount={tracker.matchesResult.matchesCount}
          playersCount={(tracker.matchesResult.players ?? []).length}
          onSelectTab={handleSelectTab}
        />
      )}

      <MemoEditorModal
        target={editingMemo}
        existingMemo={editingMemo ? memos.getMemo(editingMemo.puuid) : undefined}
        onSave={memos.saveMemo}
        onDelete={memos.deleteMemo}
        onClose={() => setEditingMemo(null)}
      />

      <MemosDrawerModal
        isOpen={showMemosDrawer}
        memos={memos.memosList}
        onClose={() => setShowMemosDrawer(false)}
        onEdit={(puuid, name) => {
          setShowMemosDrawer(false);
          setEditingMemo({ puuid, name });
        }}
        onDelete={memos.deleteMemo}
        onClearAll={memos.clearMemos}
        onSearchPlayer={handleSearchFromAny}
      />

      <LegalModal type={legalModal} onClose={() => setLegalModal(null)} />
    </div>
  );
}

export default App;
