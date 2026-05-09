"use client";

import { useEffect, useRef } from "react";
import { differenceInHours, isPast } from "date-fns";
import type { Assignment } from "@/types/models";

/**
 * Browser Notification API — schedules lightweight reminders from client state.
 * Does not replace server push; avoids spam via dedupe keys per assignment/event.
 */
export function useSmartReminders(
  assignments: Assignment[],
  prefs: {
    deadlines: boolean;
    studyReminders: boolean;
    overdue: boolean;
    milestones: boolean;
    escalation: boolean;
  },
  hydrated: boolean,
) {
  const notified = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;
    if (!("Notification" in window)) return;

    const tick = async () => {
      if (Notification.permission === "default") {
        /* user must opt in elsewhere */
        return;
      }
      if (Notification.permission !== "granted") return;

      const now = Date.now();

      for (const a of assignments) {
        const due = new Date(a.dueDate).getTime();
        const hoursToDue = differenceInHours(new Date(a.dueDate), new Date());

        const keyDue24 = `${a.id}:due24`;
        if (
          prefs.deadlines &&
          hoursToDue <= 24 &&
          hoursToDue > 0 &&
          !notified.current.has(keyDue24)
        ) {
          notified.current.add(keyDue24);
          new Notification("Deadline approaching", {
            body: `${a.title} · ${a.subject} — due soon.`,
            tag: keyDue24,
          });
        }

        const keyOverdue = `${a.id}:overdue`;
        if (prefs.overdue && isPast(new Date(a.dueDate)) && a.progressPercent < 100) {
          const escalate = prefs.escalation && due < now - 86400000;
          if (!notified.current.has(keyOverdue) || escalate) {
            notified.current.add(keyOverdue);
            new Notification(escalate ? "Needs attention" : "Past due", {
              body: `${a.title} — consider rescheduling remaining steps.`,
              tag: keyOverdue,
            });
          }
        }

        if (prefs.milestones && a.plan.steps.length > 0) {
          const nextIncomplete = a.plan.steps.find((s) => !a.completedStepIds.includes(s.id));
          if (nextIncomplete?.checkpoint) {
            const keyM = `${a.id}:mile:${nextIncomplete.id}`;
            if (!notified.current.has(keyM) && hoursToDue <= 72 && hoursToDue > 0) {
              notified.current.add(keyM);
              new Notification("Checkpoint", {
                body: `Next: ${nextIncomplete.title} (${a.title})`,
                tag: keyM,
              });
            }
          }
        }

        if (prefs.studyReminders && a.plan.studySessions.length > 0) {
          const sess = a.plan.studySessions[0];
          const keyS = `${a.id}:study:${sess.id}`;
          if (!notified.current.has(keyS) && hoursToDue <= 48 && hoursToDue > 0) {
            notified.current.add(keyS);
            new Notification("Study session idea", {
              body: `${sess.label} · ~${sess.durationMinutes} min for ${a.title}`,
              tag: keyS,
            });
          }
        }
      }
    };

    const id = window.setInterval(tick, 60_000);
    void tick();
    return () => window.clearInterval(id);
  }, [assignments, prefs, hydrated]);
}
