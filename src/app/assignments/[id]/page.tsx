"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Trash2,
  CalendarClock,
  ListTodo,
  Milestone,
  BookOpenCheck,
} from "lucide-react";
import { RatingOverview } from "@/components/rating-dial";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAppState } from "@/context/app-state-context";
import { progressFromSteps } from "@/lib/assignment-utils";
import { cn } from "@/lib/cn";
import { RequireOnboarding } from "@/components/require-onboarding";

function AssignmentDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { state, updateAssignment, removeAssignment } = useAppState();
  const assignment = state.assignments.find((a) => a.id === params.id);

  const [tab, setTab] = useState<"plan" | "timeline" | "intel">("plan");

  const stepIds = useMemo(
    () => assignment?.plan.steps.map((s) => s.id) ?? [],
    [assignment],
  );

  if (!assignment) {
    return (
      <Card className="py-16 text-center">
        <p className="text-sm text-white/55">Assignment not found.</p>
        <Link href="/dashboard" className="mt-4 inline-block">
          <Button variant="ghost">Back to dashboard</Button>
        </Link>
      </Card>
    );
  }

  const currentAssignment = assignment;

  function toggleStep(id: string) {
    const completed = new Set(currentAssignment.completedStepIds);
    if (completed.has(id)) completed.delete(id);
    else completed.add(id);
    const list = Array.from(completed);
    updateAssignment(currentAssignment.id, {
      completedStepIds: list,
      progressPercent: progressFromSteps(list, stepIds),
    });
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-3">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-xs text-white/45 hover:text-white/75"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Dashboard
          </Link>
          <div className="flex flex-wrap gap-2">
            <Badge>{currentAssignment.subject}</Badge>
            <Badge>{currentAssignment.priority} priority</Badge>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">{currentAssignment.title}</h1>
          <p className="max-w-2xl text-sm text-white/60">{currentAssignment.plan.summary}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="danger"
            onClick={() => {
              removeAssignment(currentAssignment.id);
              router.replace("/dashboard");
            }}
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-white/[0.06] pb-3">
        {(
          [
            ["plan", "Plan & checklist"],
            ["timeline", "Timeline"],
            ["intel", "Workload"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "rounded-xl px-3 py-2 text-xs font-medium transition",
              tab === id ? "bg-white/[0.1] text-white" : "text-white/45 hover:text-white/75",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "intel" && (
        <Card className="space-y-4">
          <div className="flex items-center gap-2 text-sm font-medium text-white/85">
            <BookOpenCheck className="h-4 w-4" />
            Assignment intelligence
          </div>
          <RatingOverview ratings={currentAssignment.ratings} />
          <p className="text-xs text-white/45">
            Ratings are estimates to help you pace — adjust sessions to how you actually work.
          </p>
        </Card>
      )}

      {tab === "plan" && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-white/85">
              <ListTodo className="h-4 w-4" />
              Step-by-step checklist
            </div>
            <ul className="space-y-3">
              {currentAssignment.plan.steps.map((step) => {
                const done = currentAssignment.completedStepIds.includes(step.id);
                return (
                  <li key={step.id}>
                    <button
                      type="button"
                      onClick={() => toggleStep(step.id)}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-2xl border px-4 py-3 text-left transition",
                        done
                          ? "border-emerald-400/20 bg-emerald-500/5"
                          : "border-white/[0.08] bg-black/20 hover:bg-white/[0.04]",
                      )}
                    >
                      {done ? (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
                      ) : (
                        <Circle className="mt-0.5 h-5 w-5 shrink-0 text-white/35" />
                      )}
                      <span>
                        <span className="block text-sm font-semibold text-white/90">
                          {step.title}
                        </span>
                        <span className="mt-1 block text-xs leading-relaxed text-white/55">
                          {step.description}
                        </span>
                        <span className="mt-2 inline-flex flex-wrap gap-2 text-[11px] text-white/40">
                          <span>~{step.suggestedMinutes} min</span>
                          {step.checkpoint && <Badge>checkpoint</Badge>}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>

          <div className="space-y-4">
            <Card className="space-y-3">
              <div className="text-xs font-medium uppercase tracking-wide text-white/45">
                Due
              </div>
              <div className="flex items-center gap-2 text-sm text-white/85">
                <CalendarClock className="h-4 w-4 text-[color:var(--accent)]" />
                {format(new Date(currentAssignment.dueDate), "PPpp")}
              </div>
              <p className="text-xs text-white/45">{currentAssignment.plan.timelineEndHint}</p>
            </Card>

            <Card className="space-y-3">
              <div className="text-xs font-medium uppercase tracking-wide text-white/45">
                Research angles
              </div>
              <ul className="space-y-2 text-sm text-white/70">
                {currentAssignment.plan.researchTopics.map((t) => (
                  <li key={t} className="flex gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[color:var(--accent)]" />
                    {t}
                  </li>
                ))}
              </ul>
            </Card>

            {currentAssignment.plan.essayStructureHint && (
              <Card className="space-y-2">
                <div className="text-xs font-medium uppercase tracking-wide text-white/45">
                  Outline hint (headings only)
                </div>
                <p className="text-sm leading-relaxed text-white/70">
                  {currentAssignment.plan.essayStructureHint}
                </p>
              </Card>
            )}

            <Card>
              <p className="text-xs leading-relaxed text-white/50">{currentAssignment.plan.planningNotes}</p>
            </Card>
          </div>
        </div>
      )}

      {tab === "timeline" && (
        <Card className="space-y-6">
          <div className="flex items-center gap-2 text-sm font-medium text-white/85">
            <Milestone className="h-4 w-4" />
            Timeline & study sessions
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <div className="text-xs font-medium uppercase tracking-wide text-white/45">
                Milestones
              </div>
              <ol className="mt-3 space-y-3">
                {currentAssignment.plan.milestones.map((m, i) => (
                  <li key={m} className="flex gap-3 text-sm text-white/75">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/[0.1] text-[11px] text-white/55">
                      {i + 1}
                    </span>
                    {m}
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <div className="text-xs font-medium uppercase tracking-wide text-white/45">
                Suggested study sessions
              </div>
              <ul className="mt-3 space-y-3">
                {currentAssignment.plan.studySessions.map((s) => (
                  <li
                    key={s.id}
                    className="rounded-2xl border border-white/[0.08] bg-black/25 px-4 py-3 text-sm"
                  >
                    <div className="font-medium text-white/90">{s.label}</div>
                    <div className="mt-1 text-xs text-white/50">
                      {s.durationMinutes} min · start +{s.offsetDaysFromStart} day(s)
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

export default function AssignmentDetailPage() {
  return (
    <RequireOnboarding>
      <AssignmentDetailContent />
    </RequireOnboarding>
  );
}
