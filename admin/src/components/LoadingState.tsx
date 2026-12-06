export function SectionLoader({
  label = "Loading data...",
  rows = 4,
}: {
  label?: string;
  rows?: number;
}) {
  return (
    <div className="section-loader" role="status" aria-live="polite">
      <div className="section-loader__head">
        <span className="spinner-ring" aria-hidden="true" />
        <span>{label}</span>
      </div>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="skeleton-row" aria-hidden="true">
          <div className="skeleton-line" style={{ width: "78%" }} />
          <div className="skeleton-line" style={{ width: "64%" }} />
          <div className="skeleton-line" style={{ width: "48%" }} />
        </div>
      ))}
    </div>
  );
}

export function RefreshingIndicator({ label = "Syncing..." }: { label?: string }) {
  return (
    <span className="refreshing-pill" role="status" aria-live="polite">
      <span className="spinner-ring" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
