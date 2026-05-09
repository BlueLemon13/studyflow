"use client";

import Link from "next/link";
import { useMemo } from "react";
import { format } from "date-fns";
import { ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useAppState } from "@/context/app-state-context";
import { RequireOnboarding } from "@/components/require-onboarding";

function SubjectsContent() {
  const { state } = useAppState();

  const grouped = useMemo(() => {
    const map = new Map<
      string,
      { workload: number; nextDue: Date | null; items: typeof state.assignments }
    >();
    for (const a of state.assignments) {
      const cur = map.get(a.subject) ?? {
        workload: 0,
        nextDue: null as Date | null,
        items: [],
      };
      cur.workload += a.ratings.workloadIntensity;
      cur.items.push(a);
      const due = new Date(a.dueDate);
      if (!cur.nextDue || due < cur.nextDue) cur.nextDue = due;
      map.set(a.subject, cur);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [state.assignments]);

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/45">Classes</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Subjects</h1>
        <p className="mt-2 max-w-xl text-sm text-white/55">
          Each lane groups assignments with a quick workload pulse — jump in where pressure is
          highest.
        </p>
      </div>

      {grouped.length === 0 ? (
        <Card className="py-16 text-center text-sm text-white/55">
          No subjects yet. Add an assignment to see grouping.
        </Card>
      ) : (
        <div className="grid gap-4">
          {grouped.map(([subject, meta]) => (
            <Card key={subject} className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold tracking-tight">{subject}</h2>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs text-white/45">
                    <Badge>{meta.items.length} assignments</Badge>
                    <Badge>
                      Combined workload signal · {Math.min(10, Math.round(meta.workload / meta.items.length))}
                      /10 avg intensity
                    </Badge>
                    {meta.nextDue && (
                      <Badge>Next due {format(meta.nextDue, "MMM d")}</Badge>
                    )}
                  </div>
                </div>
              </div>
              <ul className="divide-y divide-white/[0.06] rounded-2xl border border-white/[0.06] bg-black/20">
                {meta.items.map((a) => (
                  <li key={a.id}>
                    <Link
                      href={`/assignments/${a.id}`}
                      className="flex items-center justify-between gap-4 px-4 py-3 text-sm hover:bg-white/[0.03]"
                    >
                      <span className="font-medium text-white/85">{a.title}</span>
                      <span className="flex items-center gap-2 text-xs text-white/45">
                        {a.progressPercent}% · due {format(new Date(a.dueDate), "MMM d")}
                        <ChevronRight className="h-4 w-4" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SubjectsPage() {
  return (
    <RequireOnboarding>
      <SubjectsContent />
    </RequireOnboarding>
  );
}
