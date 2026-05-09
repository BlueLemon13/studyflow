"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { format, isPast } from "date-fns";
import { Filter, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAppState } from "@/context/app-state-context";
import { useSmartReminders } from "@/hooks/use-smart-reminders";
import type { Assignment } from "@/types/models";
import { cn } from "@/lib/cn";
import { RequireOnboarding } from "@/components/require-onboarding";

type SortKey = "due" | "priority" | "stress" | "subject";

const PRIORITY_ORDER: Assignment["priority"][] = ["critical", "high", "medium", "low"];

function DashboardContent() {
  const { state, hydrated } = useAppState();
  useSmartReminders(state.assignments, state.prefs.notificationPrefs, hydrated);

  const [subjectFilter, setSubjectFilter] = useState<string>("all");
  const [sortKey, setSortKey] = useState<SortKey>("due");

  const subjects = useMemo(() => {
    const s = new Set(state.assignments.map((a) => a.subject));
    return ["all", ...Array.from(s).sort()];
  }, [state.assignments]);

  const filtered = useMemo(() => {
    let list =
      subjectFilter === "all"
        ? state.assignments
        : state.assignments.filter((a) => a.subject === subjectFilter);

    list = [...list];
    if (sortKey === "due") list.sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate));
    if (sortKey === "stress")
      list.sort((a, b) => b.ratings.stressLevel - a.ratings.stressLevel);
    if (sortKey === "priority")
      list.sort(
        (a, b) =>
          PRIORITY_ORDER.indexOf(a.priority) - PRIORITY_ORDER.indexOf(b.priority),
      );
    if (sortKey === "subject") list.sort((a, b) => a.subject.localeCompare(b.subject));

    return list;
  }, [state.assignments, subjectFilter, sortKey]);

  const greeting = state.prefs.displayName?.trim()
    ? `Hey, ${state.prefs.displayName}`
    : "Your assignments";

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/45">
            Dashboard
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">{greeting}</h1>
          <p className="mt-2 max-w-xl text-sm text-white/55">
            Sorted for clarity — due dates, workload signals, and steady pacing.
          </p>
        </div>
        <Link href="/assignments/new">
          <Button className="w-full md:w-auto">
            <Plus className="h-4 w-4" />
            Add assignment
          </Button>
        </Link>
      </div>

      <Card className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2 text-xs text-white/55">
          <Filter className="h-4 w-4" />
          <span>Filters</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            className="rounded-xl border border-white/[0.1] bg-black/30 px-3 py-2 text-xs text-white/85"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
          >
            {subjects.map((s) => (
              <option key={s} value={s}>
                {s === "all" ? "All subjects" : s}
              </option>
            ))}
          </select>
          <select
            className="rounded-xl border border-white/[0.1] bg-black/30 px-3 py-2 text-xs text-white/85"
            value={sortKey}
            onChange={(e) => setSortKey(e.target.value as SortKey)}
          >
            <option value="due">Sort · due date</option>
            <option value="priority">Sort · priority</option>
            <option value="stress">Sort · stress</option>
            <option value="subject">Sort · subject</option>
          </select>
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card className="py-16 text-center">
          <p className="text-sm text-white/55">No assignments yet — add one to generate a plan.</p>
          <Link href="/assignments/new" className="mt-4 inline-block">
            <Button>Create first plan</Button>
          </Link>
        </Card>
      ) : (
        <div className="grid gap-4">
          {filtered.map((a) => (
            <AssignmentRow key={a.id} assignment={a} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <RequireOnboarding>
      <DashboardContent />
    </RequireOnboarding>
  );
}

function AssignmentRow({ assignment: a }: { assignment: Assignment }) {
  const overdue = isPast(new Date(a.dueDate)) && a.progressPercent < 100;
  return (
    <Link href={`/assignments/${a.id}`}>
      <Card className="transition hover:bg-white/[0.03]">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{a.subject}</Badge>
              <Badge
                className={cn(
                  a.priority === "critical" && "border-rose-400/30 bg-rose-500/10 text-rose-100",
                  a.priority === "high" && "border-amber-400/25 bg-amber-500/10 text-amber-100",
                )}
              >
                {a.priority}
              </Badge>
              {overdue && (
                <Badge className="border-white/15 bg-white/[0.06] text-white/75">
                  overdue
                </Badge>
              )}
            </div>
            <h2 className="text-lg font-semibold tracking-tight text-white/95">{a.title}</h2>
            <p className="line-clamp-2 text-sm text-white/55">{a.plan.summary}</p>
          </div>
          <div className="shrink-0 text-right text-xs text-white/45 md:pl-8">
            <div className="font-medium text-white/75">
              Due {format(new Date(a.dueDate), "MMM d, yyyy")}
            </div>
            <div className="mt-2 flex items-center justify-end gap-2">
              <span className="text-white/45">Progress</span>
              <span className="tabular-nums text-white/85">{a.progressPercent}%</span>
            </div>
            <div className="mt-2 h-1.5 w-36 overflow-hidden rounded-full bg-white/[0.06] md:ml-auto">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[color:var(--accent-2)] to-[color:var(--accent)]"
                style={{ width: `${a.progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
}
