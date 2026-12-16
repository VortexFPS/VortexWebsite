import { cn } from "@/lib/utils";

/** A registration crosshair. Position and colour come from className. */
export function Crosshair({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.2}
      className={cn("pointer-events-none size-5 select-none", className)}
    >
      <path d="M10 0v20M0 10h20" />
    </svg>
  );
}

/** Registration marks in the four corners of a `relative` parent. */
export function Crosshairs() {
  const corners = [
    "top-6 left-6",
    "top-6 right-6",
    "bottom-6 left-6",
    "bottom-6 right-6",
  ];
  return corners.map((pos) => (
    <Crosshair
      key={pos}
      className={cn("absolute z-10 hidden text-bone-muted sm:block", pos)}
    />
  ));
}

/** A run of skewed hazard bars (`/////`). Colour follows currentColor. */
export function Slashes({
  count = 5,
  className,
}: {
  count?: number;
  className?: string;
}) {
  return (
    <span aria-hidden="true" className={cn("flex h-4 gap-1.5", className)}>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="w-2.5 -skew-x-[30deg] bg-current" />
      ))}
    </span>
  );
}
