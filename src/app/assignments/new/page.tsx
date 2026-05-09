"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAppState } from "@/context/app-state-context";
import { RequireOnboarding } from "@/components/require-onboarding";
import { createId } from "@/lib/ids";
import { derivePriority, progressFromSteps } from "@/lib/assignment-utils";
import {
  assignmentSchema,
  type Assignment,
} from "@/types/models";

const SUBJECT_PRESETS = [
  "Math",
  "English",
  "History",
  "Science",
  "Language",
  "Art",
  "CS",
  "Other",
];

function NewAssignmentContent() {
  const router = useRouter();
  const { addAssignment } = useAppState();
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("English");
  const [customSubject, setCustomSubject] = useState("");
  const [due, setDue] = useState("");
  const [preferredDays, setPreferredDays] = useState("7");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard" | "unknown">(
    "unknown",
  );
  const [raw, setRaw] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const resolvedSubject =
    subject === "Other" ? customSubject.trim() || "General" : subject;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!title.trim() || !raw.trim()) {
      setError("Title and instructions are required.");
      return;
    }

    let dueIso: string | undefined;
    if (due) {
      const d = new Date(due);
      if (!Number.isFinite(d.getTime())) {
        setError("Due date is invalid.");
        return;
      }
      dueIso = d.toISOString();
    }

    const prefDays = Number(preferredDays);
    if (!Number.isFinite(prefDays) || prefDays < 1 || prefDays > 365) {
      setError("Preferred completion window must be 1–365 days.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/assignments/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          subject: resolvedSubject,
          rawContent: raw,
          dueDateIso: dueIso,
          preferredCompletionDays: prefDays,
          userDifficultyHint: difficulty,
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload?.error ?? "Could not generate plan");
      }

      const finalDue =
        dueIso ??
        (payload.suggestedDueDate as string | undefined) ??
        new Date(Date.now() + prefDays * 86400000).toISOString();

      const ratings = payload.ratings;
      const plan = payload.plan;
      const stepIds = plan.steps.map((s: { id: string }) => s.id);

      const assignmentCandidate: Assignment = {
        id: createId("asg"),
        title: title.trim(),
        subject: resolvedSubject,
        rawInput: raw,
        dueDate: finalDue,
        preferredCompletionDays: prefDays,
        userDifficultyHint: difficulty,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ratings,
        priority: derivePriority(ratings, new Date(finalDue).getTime()),
        progressPercent: progressFromSteps([], stepIds),
        plan,
        completedStepIds: [],
      };

      const validated = assignmentSchema.safeParse(assignmentCandidate);
      if (!validated.success) {
        console.error(validated.error);
        throw new Error("Saved plan failed validation.");
      }

      addAssignment(validated.data);
      router.replace(`/assignments/${validated.data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 animate-fade-in">
      <div>
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/45">
          Smart intake
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">New assignment plan</h1>
        <p className="mt-2 text-sm text-white/55">
          Paste your brief — StudyFlow returns steps, milestones, and pacing only. It will not
          complete the work for you.
        </p>
      </div>

      <Card>
        <form onSubmit={onSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-medium text-white/55" htmlFor="title">
                Title
              </label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Romanticism essay — close reading"
                required
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-white/55" htmlFor="subject">
                Subject / class
              </label>
              <select
                id="subject"
                className="w-full rounded-xl border border-white/[0.1] bg-black/25 px-3 py-2.5 text-sm text-white/90"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              >
                {SUBJECT_PRESETS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            {subject === "Other" && (
              <div className="space-y-2">
                <label className="text-xs font-medium text-white/55" htmlFor="customSubject">
                  Custom subject
                </label>
                <Input
                  id="customSubject"
                  value={customSubject}
                  onChange={(e) => setCustomSubject(e.target.value)}
                  placeholder="e.g. Psychology"
                />
              </div>
            )}
            <div className="space-y-2">
              <label className="text-xs font-medium text-white/55" htmlFor="due">
                Due date (optional)
              </label>
              <Input
                id="due"
                type="datetime-local"
                value={due}
                onChange={(e) => setDue(e.target.value)}
              />
              <p className="text-[11px] text-white/40">
                If empty, we estimate from your pacing window (and refine with AI when configured).
              </p>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-medium text-white/55" htmlFor="pref">
                Preferred completion timeframe (days)
              </label>
              <Input
                id="pref"
                inputMode="numeric"
                value={preferredDays}
                onChange={(e) => setPreferredDays(e.target.value)}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-medium text-white/55" htmlFor="diff">
                How it feels (optional)
              </label>
              <select
                id="diff"
                className="w-full rounded-xl border border-white/[0.1] bg-black/25 px-3 py-2.5 text-sm text-white/90"
                value={difficulty}
                onChange={(e) =>
                  setDifficulty(e.target.value as typeof difficulty)
                }
              >
                <option value="unknown">Not sure</option>
                <option value="easy">Should be quick</option>
                <option value="medium">Moderate</option>
                <option value="hard">Heavy lift</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-medium text-white/55" htmlFor="raw">
              Instructions / paste / reading
            </label>
            <Textarea
              id="raw"
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              placeholder="Paste the assignment sheet, project brief, or your notes…"
              required
            />
          </div>

          {error && (
            <p className="rounded-xl border border-rose-400/25 bg-rose-500/10 px-3 py-2 text-sm text-rose-100">
              {error}
            </p>
          )}

          <Button type="submit" disabled={loading} className="w-full sm:w-auto">
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Building plan…
              </>
            ) : (
              "Generate structured plan"
            )}
          </Button>
        </form>
      </Card>
    </div>
  );
}

export default function NewAssignmentPage() {
  return (
    <RequireOnboarding>
      <NewAssignmentContent />
    </RequireOnboarding>
  );
}
