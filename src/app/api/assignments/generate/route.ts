import { NextResponse } from "next/server";
import { z } from "zod";
import {
  generateAssignmentResponseSchema,
  buildOpenAiMessages,
  heuristicPlan,
} from "@/lib/ai/planning";

const bodySchema = z.object({
  title: z.string().min(1).max(300),
  subject: z.string().min(1).max(120),
  rawContent: z.string().min(1).max(50000),
  dueDateIso: z
    .string()
    .refine((s) => !Number.isNaN(Date.parse(s)))
    .optional(),
  preferredCompletionDays: z.number().min(1).max(365).optional(),
  userDifficultyHint: z.enum(["easy", "medium", "hard", "unknown"]).optional(),
});

export async function POST(req: Request) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 422 },
    );
  }

  const input = parsed.data;
  const apiKey = process.env.OPENAI_API_KEY;

  const fallbackDue =
    input.dueDateIso ??
    new Date(Date.now() + 7 * 86400000).toISOString();

  if (!apiKey) {
    const result = heuristicPlan({
      title: input.title,
      subject: input.subject,
      rawContent: input.rawContent,
      dueDateIso: fallbackDue,
      preferredCompletionDays: input.preferredCompletionDays,
    });
    return NextResponse.json({
      ...result,
      suggestedDueDate: input.dueDateIso ? undefined : fallbackDue,
      source: "heuristic",
    });
  }

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        temperature: 0.35,
        response_format: { type: "json_object" },
        messages: buildOpenAiMessages({
          title: input.title,
          subject: input.subject,
          rawContent: input.rawContent,
          dueDateIso: input.dueDateIso,
          preferredCompletionDays: input.preferredCompletionDays,
          userDifficultyHint: input.userDifficultyHint,
        }),
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("OpenAI error", res.status, errText);
      const result = heuristicPlan({
        title: input.title,
        subject: input.subject,
        rawContent: input.rawContent,
        dueDateIso: fallbackDue,
        preferredCompletionDays: input.preferredCompletionDays,
      });
      return NextResponse.json({
        ...result,
        suggestedDueDate: input.dueDateIso ? undefined : fallbackDue,
        source: "heuristic_fallback",
        warning: "AI provider unavailable; used offline planner.",
      });
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("Empty completion");
    }

    let rawJson: unknown;
    try {
      rawJson = JSON.parse(content);
    } catch {
      throw new Error("Model returned non-JSON");
    }

    const normalized = {
      plan: (rawJson as { plan?: unknown }).plan ?? rawJson,
      ratings: (rawJson as { ratings?: unknown }).ratings,
      suggestedDueDate: (rawJson as { suggestedDueDate?: string }).suggestedDueDate,
    };

    const merged = {
      ...normalized,
      suggestedDueDate:
        input.dueDateIso !== undefined
          ? undefined
          : normalized.suggestedDueDate ?? fallbackDue,
    };

    const validated = generateAssignmentResponseSchema.safeParse({
      plan: merged.plan,
      ratings: merged.ratings,
      suggestedDueDate: merged.suggestedDueDate,
    });

    if (!validated.success) {
      const result = heuristicPlan({
        title: input.title,
        subject: input.subject,
        rawContent: input.rawContent,
        dueDateIso: fallbackDue,
        preferredCompletionDays: input.preferredCompletionDays,
      });
      return NextResponse.json({
        ...result,
        suggestedDueDate: input.dueDateIso ? undefined : fallbackDue,
        source: "heuristic_fallback",
        warning: "Model output failed validation; used offline planner.",
      });
    }

    return NextResponse.json({
      ...validated.data,
      suggestedDueDate: input.dueDateIso ? undefined : validated.data.suggestedDueDate,
      source: "openai",
    });
  } catch (e) {
    console.error(e);
    const result = heuristicPlan({
      title: input.title,
      subject: input.subject,
      rawContent: input.rawContent,
      dueDateIso: fallbackDue,
      preferredCompletionDays: input.preferredCompletionDays,
    });
    return NextResponse.json({
      ...result,
      suggestedDueDate: input.dueDateIso ? undefined : fallbackDue,
      source: "heuristic_fallback",
      warning: "Unexpected error; used offline planner.",
    });
  }
}
