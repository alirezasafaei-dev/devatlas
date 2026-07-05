"use client";

type ScoreGaugeProps = {
  score: number;
  size?: "sm" | "md";
};

const sizeMap = {
  sm: { w: 80, h: 40, r: 16, stroke: 4 },
  md: { w: 120, h: 60, r: 24, stroke: 6 },
};

export function ScoreGauge({ score, size = "sm" }: ScoreGaugeProps) {
  const cfg = sizeMap[size];
  const normalized = Math.min(100, Math.max(0, score));
  const circumference = 2 * Math.PI * cfg.r;
  const offset = circumference - (normalized / 100) * circumference;

  const color =
    normalized >= 80
      ? "stroke-green-500"
      : normalized >= 50
        ? "stroke-yellow-500"
        : "stroke-red-500";

  return (
    <div className="inline-flex flex-col items-center">
      <svg
        width={cfg.w}
        height={cfg.h}
        className="-rotate-90"
        viewBox={`0 0 ${cfg.w} ${cfg.h}`}
      >
        <circle
          cx={cfg.w / 2}
          cy={cfg.h}
          r={cfg.r}
          fill="none"
          stroke="currentColor"
          strokeWidth={cfg.stroke}
          className="stroke-muted"
        />
        <circle
          cx={cfg.w / 2}
          cy={cfg.h}
          r={cfg.r}
          fill="none"
          strokeWidth={cfg.stroke}
          strokeLinecap="round"
          className={color}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <span className="mt-1 text-lg font-bold">{normalized}</span>
    </div>
  );
}
