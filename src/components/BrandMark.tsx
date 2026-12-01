interface BrandMarkProps {
  size?: number;
  animated?: boolean;
  colorOverride?: string;
}

export function BrandMark({ size = 28, animated = false, colorOverride }: BrandMarkProps) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center gap-[3px] rounded-full bg-[var(--luma-lime)] text-[var(--luma-lime-ink)] transition-colors duration-200"
      style={{
        width: size,
        height: size,
        padding: Math.round(size * 0.2),
        backgroundColor: colorOverride || undefined,
        boxShadow: "0 0 18px var(--luma-lime-glow)",
      }}
      aria-hidden="true"
    >
      <span
        className={`block w-[3px] rounded-full bg-current ${animated ? "luma-eq-bar" : ""}`}
        style={{ height: Math.round(size * 0.3) }}
      />
      <span
        className={`block w-[3px] rounded-full bg-current ${animated ? "luma-eq-bar" : ""}`}
        style={{ height: Math.round(size * 0.54) }}
      />
      <span
        className={`block w-[3px] rounded-full bg-current ${animated ? "luma-eq-bar" : ""}`}
        style={{ height: Math.round(size * 0.4) }}
      />
    </span>
  );
}
