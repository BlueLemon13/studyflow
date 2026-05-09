import { z } from "zod";

export const themeIdSchema = z.enum([
  "cozy_study",
  "dark_academia",
  "neon_future",
  "minimal_clean",
  "soft_aesthetic",
  "personalized_warm",
  "personalized_cool",
]);

export type ThemeId = z.infer<typeof themeIdSchema>;

export const assignmentRatingsSchema = z.object({
  difficulty: z.coerce.number().min(1).max(10),
  timeRequiredHours: z.coerce.number().min(0).max(500),
  urgency: z.coerce.number().min(1).max(10),
  workloadIntensity: z.coerce.number().min(1).max(10),
  stressLevel: z.coerce.number().min(1).max(10),
});

export type AssignmentRatings = z.infer<typeof assignmentRatingsSchema>;

export const aiPlanStepSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  suggestedMinutes: z.coerce.number().min(0),
  dueOffsetDays: z.coerce.number(),
  checkpoint: z.preprocess((v) => {
    if (typeof v === "boolean") return v;
    if (v === "true" || v === 1) return true;
    if (v === "false" || v === 0) return false;
    return Boolean(v);
  }, z.boolean()),
});

export const aiStudySessionSchema = z.object({
  id: z.string(),
  label: z.string(),
  durationMinutes: z.coerce.number().min(5).max(480),
  offsetDaysFromStart: z.coerce.number(),
});

export const aiAssignmentPlanSchema = z.object({
  summary: z.string(),
  steps: z.array(aiPlanStepSchema).min(1),
  timelineEndHint: z.string(),
  researchTopics: z.array(z.string()),
  milestones: z.array(z.string()),
  studySessions: z.array(aiStudySessionSchema),
  essayStructureHint: z.string().nullable(),
  planningNotes: z.string(),
});

export type AiAssignmentPlan = z.infer<typeof aiAssignmentPlanSchema>;

export const assignmentSchema = z.object({
  id: z.string(),
  title: z.string().min(1).max(300),
  subject: z.string().min(1).max(120),
  rawInput: z.string().max(50000),
  dueDate: z.string().refine((s) => !Number.isNaN(Date.parse(s)), "Invalid due date"),
  preferredCompletionDays: z.number().min(1).max(365).optional(),
  userDifficultyHint: z.enum(["easy", "medium", "hard", "unknown"]).optional(),
  createdAt: z.string().refine((s) => !Number.isNaN(Date.parse(s))),
  updatedAt: z.string().refine((s) => !Number.isNaN(Date.parse(s))),
  ratings: assignmentRatingsSchema,
  priority: z.enum(["low", "medium", "high", "critical"]),
  progressPercent: z.number().min(0).max(100),
  plan: aiAssignmentPlanSchema,
  completedStepIds: z.array(z.string()),
});

export type Assignment = z.infer<typeof assignmentSchema>;

export const notificationPrefsSchema = z.object({
  deadlines: z.boolean(),
  studyReminders: z.boolean(),
  overdue: z.boolean(),
  milestones: z.boolean(),
  escalation: z.boolean(),
});

export type NotificationPrefs = z.infer<typeof notificationPrefsSchema>;

export const userPrefsSchema = z.object({
  onboardingComplete: z.boolean(),
  themeId: themeIdSchema,
  displayName: z.string().max(80).optional(),
  notificationPrefs: notificationPrefsSchema,
});

export type UserPrefs = z.infer<typeof userPrefsSchema>;

export const appStateSchema = z.object({
  version: z.literal(1),
  prefs: userPrefsSchema,
  assignments: z.array(assignmentSchema),
});

export type AppState = z.infer<typeof appStateSchema>;
