import type { Assignment, AssignmentRatings } from "@/types/models";

export function derivePriority(ratings: AssignmentRatings, dueMs: number): Assignment["priority"] {
  const now = Date.now();
  const days = (dueMs - now) / 86400000;
  const score = ratings.urgency * 1.2 + ratings.stressLevel * 0.8 + ratings.workloadIntensity * 0.5;
  if (days < 0) return "critical";
  if (days <= 1 && score >= 12) return "critical";
  if (days <= 3 || score >= 18) return "high";
  if (days <= 7 || score >= 14) return "medium";
  return "low";
}

export function progressFromSteps(completed: string[], totalStepIds: string[]): number {
  if (totalStepIds.length === 0) return 0;
  const done = totalStepIds.filter((id) => completed.includes(id)).length;
  return Math.round((done / totalStepIds.length) * 100);
}
