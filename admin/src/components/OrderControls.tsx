export default function OrderControls({
  position,
  count,
  label,
  disabled = false,
  onMove,
}: {
  position: number;
  count: number;
  label: string;
  disabled?: boolean;
  onMove: (direction: -1 | 1) => void;
}) {
  return (
    <div
      className="order-controls"
      role="group"
      aria-label={`Order controls for ${label}`}
    >
      <span className="cell-primary order-controls__position">#{position}</span>
      <button
        type="button"
        className="order-control"
        aria-label={`Move ${label} up`}
        title={`Move ${label} up`}
        disabled={disabled || position === 1}
        onClick={() => onMove(-1)}
      >
        ↑
      </button>
      <button
        type="button"
        className="order-control"
        aria-label={`Move ${label} down`}
        title={`Move ${label} down`}
        disabled={disabled || position === count}
        onClick={() => onMove(1)}
      >
        ↓
      </button>
    </div>
  );
}
