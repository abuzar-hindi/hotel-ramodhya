import Image from "next/image";

export default function BrandedLoader({
  label,
  compact = false,
}: {
  label: string;
  compact?: boolean;
}) {
  return (
    <div
      className={`branded-loader${compact ? " branded-loader--compact" : ""}`}
      role="status"
      aria-live="polite"
    >
      <Image
        src="/images/uploads/s_4931/ramodhya-logo-1.webp"
        alt=""
        aria-hidden="true"
        width={compact ? 36 : 58}
        height={compact ? 36 : 58}
        className="branded-loader__logo"
      />
      <span>{label}</span>
    </div>
  );
}
