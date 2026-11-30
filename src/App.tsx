import { useRef, useState } from 'react';
import './App.css';
import { Footer } from './components/Footer';
import { FrequentStrip } from './components/FrequentStrip';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { SwordsIcon } from './components/Icons';
import { LegalModal } from './components/LegalModal';
import { MatchCard } from './components/MatchCard';
import { PlayersView } from './components/PlayersView';
import { ProfileCard } from './components/ProfileCard';
import { SearchBar } from './components/SearchBar';
import { Skeletons } from './components/Skeletons';
import { StatsView } from './components/StatsView';
import { StatusBanner } from './components/StatusBanner';
import { SuspectPanel } from './components/SuspectPanel';
import { TabNav } from './components/TabNav';
import { useValTracker, type TabId } from './hooks/useValTracker';

function App() {
  const tracker = useValTracker();
  const [legalModal, setLegalModal] = useState<'terms' | 'privacy' | null>(null);
  const tabAnchorRef = useRef<HTMLDivElement>(null);

  const hasDashboard = Boolean(tracker.account && tracker.matchesResult);
  const showCompactHeaderSearch = hasDashboard || tracker.isLoading;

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

  return (
    <div className={`app-shell ${hasDashboard ? 'has-bottom-nav' : ''}`}>
      <div className="app-bg" aria-hidden="true" />

      <Header
        showSearch={showCompactHeaderSearch}
        riotIdInput={tracker.riotIdInput}
        onInputChange={tracker.setRiotIdInput}
        onSubmit={() => tracker.submitRiotId()}
        isLoading={tracker.isLoading}
        onLogoClick={tracker.reset}
      />

      <main className="container main-content">
        {showCompactHeaderSearch && (
          <div className="mobile-search-top">
            <SearchBar
              value={tracker.riotIdInput}
              onChange={tracker.setRiotIdInput}
              onSubmit={() => tracker.submitRiotId()}
              isLoading={tracker.isLoading}
              variant="compact"
            />
          </div>
        )}

        <StatusBanner message={tracker.statusMessage} type={tracker.statusType} />

        {!hasDashboard && !tracker.isLoading && (
          <Hero
            riotIdInput={tracker.riotIdInput}
            onInputChange={tracker.setRiotIdInput}
            onSubmit={() => tracker.submitRiotId()}
            isLoading={tracker.isLoading}
            recentSearches={tracker.recentSearches}
            onSelectRecent={(name, tag) => tracker.searchPlayer(name, tag)}
            onRemoveRecent={tracker.removeRecentSearch}
            onClearRecent={tracker.clearRecentSearches}
          />
        )}

        {tracker.isLoading && !tracker.matchesResult && <Skeletons />}

        {tracker.account && tracker.matchesResult && (
          <div className="dashboard">
            <ProfileCard
              account={tracker.account}
              matchesCount={tracker.matchesResult.matchesCount}
              summary={tracker.matchesResult.summary}
              modeFilter={tracker.modeFilter}
              isLoading={tracker.isLoading}
              onModeChange={tracker.handleModeChange}
            />

            <SuspectPanel
              players={tracker.suspiciousPlayers}
              copiedId={tracker.copiedId}
              onSearchPlayer={(name, tag) => tracker.searchPlayer(name, tag)}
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
                        onToggle={tracker.toggleMatch}
                        onSearchPlayer={(name, tag) => tracker.searchPlayer(name, tag)}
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

                {tracker.matchesResult.hasMore && !tracker.highlightedPuuid && (
                  <div className="load-more-wrap">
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
                  </div>
                )}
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
                onToggleOnlyRepeats={tracker.setOnlyRepeats}
                onToggleExcludeParty={tracker.setExcludeParty}
                onPlayerSearchChange={tracker.setPlayerSearch}
                onToggleExpand={(puuid) =>
                  tracker.setExpandedPlayer(tracker.expandedPlayer === puuid ? null : puuid)
                }
                onSearchPlayer={(name, tag) => tracker.searchPlayer(name, tag)}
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

      <LegalModal type={legalModal} onClose={() => setLegalModal(null)} />
    </div>
  );
}

export default App;
