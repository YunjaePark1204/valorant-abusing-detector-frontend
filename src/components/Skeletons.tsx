export function Skeletons() {
  return (
    <div className="skeleton-stack animate-rise" aria-label="전적 불러오는 중">
      <div className="skeleton-card skeleton-profile">
        <div className="skeleton-line lg shimmer" />
        <div className="skeleton-line sm shimmer" />
        <div className="skeleton-kpi-grid">
          <div className="skeleton-box shimmer" />
          <div className="skeleton-box shimmer" />
          <div className="skeleton-box shimmer" />
          <div className="skeleton-box shimmer" />
        </div>
      </div>

      {Array.from({ length: 6 }).map((_, idx) => (
        <div key={idx} className="skeleton-card skeleton-match">
          <div className="skeleton-avatar shimmer" />
          <div className="skeleton-match-mid">
            <div className="skeleton-line md shimmer" />
            <div className="skeleton-line sm shimmer" />
          </div>
          <div className="skeleton-line xs shimmer" />
        </div>
      ))}
    </div>
  );
}
