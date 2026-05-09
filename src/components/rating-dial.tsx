import { cn } from "@/lib/cn";
import type { AssignmentRatings } from "@/types/models";

const LABELS: (keyof AssignmentRatings)[] = [
  "difficulty",
  "timeRequiredHours",
  "urgency",
  "workloadIntensity",
  "stressLevel",
];

const DISPLAY: Record<keyof AssignmentRatings, string> = {
  difficulty: "Difficulty",
  timeRequiredHours: "Est. hours",
  urgency: "Urgency",
  workloadIntensity: "Workload",
  stressLevel: "Stress",
};

export function RatingOverview({ ratings }: { ratings: AssignmentRatings }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {LABELS.map((key) => {
        const raw = ratings[key];
        const isHours = key === "timeRequiredHours";
        const pct = isHours ? Math.min(100, (raw / 40) * 100) : (raw / 10) * 100;
        return (
          <div key={key} className="rounded-xl border border-white/[0.06] bg-black/20 p-3">
            <div className="flex items-center justify-between text-xs text-white/55">
              <span>{DISPLAY[key]}</span>
              <span className="tabular-nums text-white/85">
                {isHours ? `${raw}h` : `${raw}/10`}
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className={cn(
                  "h-full rounded-full bg-gradient-to-r from-[color:var(--accent-2)] to-[color:var(--accent)] transition-[width] duration-500",
                )}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
