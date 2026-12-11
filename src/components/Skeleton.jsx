export function CardSkeletons({ n = 6 }) {
  return (
    <div className="grid" aria-hidden="true">
      {Array.from({ length: n }).map((_, i) => (
        <div className="food skeleton-card" key={i}>
          <div className="skeleton tile-sk" />
          <div className="skeleton line" />
          <div className="skeleton line short" />
        </div>
      ))}
    </div>
  );
}
export function PageSkeleton() {
  return (
    <div className="container section" aria-busy="true" aria-label="Loading">
      <div className="skeleton line wide" />
      <CardSkeletons n={3} />
    </div>
  );
}
