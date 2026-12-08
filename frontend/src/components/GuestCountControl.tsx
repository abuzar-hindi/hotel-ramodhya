"use client";

interface GuestCountControlProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  className?: string;
}

export default function GuestCountControl({
  label,
  value,
  min,
  max,
  onChange,
  className = "",
}: GuestCountControlProps) {
  const guestName = label.toLowerCase();

  return (
    <div className={`guest-counter ${className}`.trim()}>
      <span className="guest-counter__label">{label}</span>
      <div className="guest-counter__controls" role="group" aria-label={`${label} count`}>
        <button
          type="button"
          className="guest-counter__button"
          aria-label={`Decrease ${guestName}`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
        >
          −
        </button>
        <output className="guest-counter__value" aria-label={`${label} count`} aria-live="polite">
          {value}
        </output>
        <button
          type="button"
          className="guest-counter__button"
          aria-label={`Increase ${guestName}`}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
        >
          +
        </button>
      </div>
    </div>
  );
}
