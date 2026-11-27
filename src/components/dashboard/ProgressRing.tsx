import { useId } from "react";

export type ProgressRingTone = "overall" | "theory" | "practical" | "bridge";

export interface ProgressRingProps {
  readonly value: number;
  readonly label: string;
  readonly sublabel?: string;
  readonly tone?: ProgressRingTone;
  readonly size?: number;
  readonly strokeWidth?: number;
}

const TONE_STROKE_CLASS: Record<ProgressRingTone, string> = {
  overall: "stroke-accentTheory",
  theory: "stroke-accentTheory",
  practical: "stroke-accentPractical",
  bridge: "stroke-accentBridge",
};

export function ProgressRing({
  value,
  label,
  sublabel,
  tone = "overall",
  size = 120,
  strokeWidth = 10,
}: ProgressRingProps) {
  const labelId = useId();
  const clamped = Math.min(100, Math.max(0, Number.isFinite(value) ? value : 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex shrink-0 items-center justify-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="progressbar"
        aria-labelledby={labelId}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuetext={`${clamped}%`}
        className="-rotate-90"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-elevated"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          className={`${TONE_STROKE_CLASS[tone]} transition-[stroke-dashoffset] duration-500 ease-out`}
        />
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-2 text-center">
        <span id={labelId} className="sr-only">
          {label}
        </span>
        <span className="font-mono text-xl font-bold tracking-tight text-textPrimary">
          {clamped}%
        </span>
        {sublabel && (
          <span className="mt-0.5 text-[11px] font-medium text-textMuted">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
