type DividerVariant = "wave-up" | "wave-up-alt" | "wave-down";

interface SectionDividerProps {
  variant?: DividerVariant;
  fill: string;
  bgClassName?: string;
}

/**
 * Sweeping curved SVG divider matching the Stitch Sampoorna Editorial Care design system.
 */
export function SectionDivider({
  variant = "wave-up",
  fill,
  bgClassName = "",
}: SectionDividerProps) {
  const path =
    variant === "wave-up"
      ? "M0,32 C360,96 1080,0 1440,64 L1440,96 L0,96 Z"
      : variant === "wave-up-alt"
        ? "M0,64 C480,0 960,96 1440,32 L1440,96 L0,96 Z"
        : "M0,0 L1440,0 L1440,48 C1080,96 360,0 0,64 Z";

  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden leading-none select-none ${bgClassName}`}
    >
      <svg
        className="relative block w-full h-12 md:h-20"
        preserveAspectRatio="none"
        viewBox="0 0 1440 96"
      >
        <path d={path} fill={fill} />
      </svg>
    </div>
  );
}
