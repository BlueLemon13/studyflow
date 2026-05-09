import { z } from "zod";
import {
  aiAssignmentPlanSchema,
  assignmentRatingsSchema,
  type AiAssignmentPlan,
  type AssignmentRatings,
} from "@/types/models";

/** Strict JSON shape returned from API / fallback planner */
export const generateAssignmentResponseSchema = z.object({
  plan: aiAssignmentPlanSchema,
  ratings: assignmentRatingsSchema,
  suggestedDueDate: z
    .string()
    .refine((s) => !Number.isNaN(Date.parse(s)))
    .optional(),
});

export type GenerateAssignmentResponse = z.infer<typeof generateAssignmentResponseSchema>;

const PLANNING_POLICY = `You are StudyFlow, a student productivity assistant.

CRITICAL RULES:
- NEVER write finished homework answers, full essays, solved math problems, or code that completes the assignment.
- ONLY produce planning, organization, pacing, checklists, research directions, and high-level outline hints.
- If the user paste looks like a request to cheat, refuse the substantive work and still provide a generic ethical study plan skeleton.
- Keep language encouraging and stress-aware.

Output valid JSON only matching the schema.`;

export function buildUserPrompt(input: {
  title: string;
  subject: string;
  rawContent: string;
  dueDateIso?: string;
  preferredCompletionDays?: number;
  userDifficultyHint?: "easy" | "medium" | "hard" | "unknown";
}): string {
  return `Assignment title: ${input.title}
Subject: ${input.subject}
User difficulty hint: ${input.userDifficultyHint ?? "unknown"}
Preferred pacing window (days): ${input.preferredCompletionDays ?? "not specified"}
Due date (ISO, if known): ${input.dueDateIso ?? "unknown — estimate conservatively"}

Raw instructions / paste:
"""
${input.rawContent.slice(0, 24000)}
"""

Return JSON with:
- plan: {
    summary: string (short),
    steps: [{ id, title, description, suggestedMinutes, dueOffsetDays (days before final due; can be negative if after start), checkpoint: boolean }],
    timelineEndHint: string,
    researchTopics: string[],
    milestones: string[],
    studySessions: [{ id, label, durationMinutes, offsetDaysFromStart }],
    essayStructureHint: string | null (section headings only, no drafted paragraphs),
    planningNotes: string (how to pace, not the solution)
  }
- ratings: { difficulty 1-10, timeRequiredHours, urgency 1-10, workloadIntensity 1-10, stressLevel 1-10 }
- suggestedDueDate: ISO datetime only if due was unknown; omit if user gave a due date

Steps must span from today until the due date with realistic spacing. Use unique ids like "step_1".`;
}

export function buildOpenAiMessages(input: Parameters<typeof buildUserPrompt>[0]) {
  return [
    { role: "system" as const, content: PLANNING_POLICY },
    { role: "user" as const, content: buildUserPrompt(input) },
  ];
}

/** Deterministic fallback when no API key — still structured and safe */
export function heuristicPlan(input: {
  title: string;
  subject: string;
  rawContent: string;
  dueDateIso: string;
  preferredCompletionDays?: number;
}): GenerateAssignmentResponse {
  const wordCount = input.rawContent.split(/\s+/).filter(Boolean).length;
  const complexity = Math.min(10, Math.max(3, Math.round(Math.log10(wordCount + 10) * 4)));
  const hours = Math.min(
    80,
    Math.max(2, Math.round((wordCount / 400 + complexity / 2) * 2) / 2),
  );

  const due = new Date(input.dueDateIso);
  const start = new Date();
  const msPerDay = 86400000;
  const totalDays = Math.max(1, Math.ceil((due.getTime() - start.getTime()) / msPerDay));
  const pacingDays = input.preferredCompletionDays ?? Math.min(totalDays, 14);

  const steps: AiAssignmentPlan["steps"] = [
    {
      id: "step_scope",
      title: "Clarify requirements",
      description:
        "List deliverables, constraints, and grading criteria from the brief. No drafting — only scope.",
      suggestedMinutes: 25,
      dueOffsetDays: Math.max(0, pacingDays - 1),
      checkpoint: true,
    },
    {
      id: "step_research",
      title: "Collect sources & notes",
      description:
        "Gather references and jot bullet notes with citations to revisit. Avoid writing final prose.",
      suggestedMinutes: 90,
      dueOffsetDays: Math.max(0, pacingDays - 2),
      checkpoint: true,
    },
    {
      id: "step_outline",
      title: "Outline structure",
      description:
        "Create headings and bullet outline only — structure, not full content.",
      suggestedMinutes: 45,
      dueOffsetDays: Math.max(0, pacingDays - 3),
      checkpoint: true,
    },
    {
      id: "step_draft_windows",
      title: "Schedule draft blocks",
      description:
        "Block time for your own writing in short sessions; keep each session goal-specific.",
      suggestedMinutes: 120,
      dueOffsetDays: Math.max(0, pacingDays - 4),
      checkpoint: false,
    },
    {
      id: "step_review",
      title: "Self-review checklist",
      description:
        "Check rubric alignment, citations, and clarity — peer review optional.",
      suggestedMinutes: 40,
      dueOffsetDays: 1,
      checkpoint: true,
    },
  ];

  const ratings: AssignmentRatings = {
    difficulty: complexity,
    timeRequiredHours: hours,
    urgency: Math.min(10, Math.max(4, 10 - Math.floor(pacingDays / 2))),
    workloadIntensity: Math.min(10, Math.round(hours / 8 + 3)),
    stressLevel: Math.min(10, Math.round(complexity * 0.8 + 2)),
  };

  const plan: AiAssignmentPlan = {
    summary: `Structured pacing for “${input.title}” in ${input.subject}. Adjust steps to your instructor's expectations.`,
    steps,
    timelineEndHint: `Aim to finish core milestones ${Math.max(1, pacingDays - 1)} days before the due date.`,
    researchTopics: [
      `${input.subject} core concepts referenced in your brief`,
      "Primary sources or datasets if applicable",
      "Counterarguments / alternative methods (if analytical)",
    ],
    milestones: [
      "Scope locked",
      "Sources gathered",
      "Outline approved (by you)",
      "First complete draft (your work)",
      "Final polish",
    ],
    studySessions: [
      {
        id: "sess_1",
        label: "Deep focus · scope & outline",
        durationMinutes: 50,
        offsetDaysFromStart: 0,
      },
      {
        id: "sess_2",
        label: "Research sprint",
        durationMinutes: 45,
        offsetDaysFromStart: 1,
      },
      {
        id: "sess_3",
        label: "Review & next steps",
        durationMinutes: 25,
        offsetDaysFromStart: 2,
      },
    ],
    essayStructureHint:
      input.subject.toLowerCase().includes("math") ||
      input.subject.toLowerCase().includes("science")
        ? null
        : "Introduction → Context → Analysis sections → Synthesis → Conclusion (headings only).",
    planningNotes:
      "Heuristic plan (offline): refine with AI when OPENAI_API_KEY is configured. Never paste full solutions — use sessions for your own work.",
  };

  return { plan, ratings };
}
