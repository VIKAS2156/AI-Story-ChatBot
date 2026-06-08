// ─────────────────────────────────────────────────────────────
// ReqAlign — Chat Route Handler
//
// POST /api/chat
// body: { mode: "next_question" | "generate", problem, profile, fallbackMode }
//
// Implements the Dual-State Dynamic Architecture: the server resolves
// the next highest-priority gap deterministically from the shared
// schema, then asks claude-haiku-4-5 to phrase ONE question (or to
// synthesize the final blueprint). Only the compact discovered/missing
// state is sent to the model — never the entire chat history.
// ─────────────────────────────────────────────────────────────

import { NextResponse } from "next/server";
import { getNextGap, summarizeForModel } from "@/lib/schema";
import {
  buildQuestionSystemPrompt,
  buildQuestionUserPrompt,
  buildGenerationSystemPrompt,
  buildGenerationUserPrompt,
} from "@/lib/prompts";
import { invokeClaude, extractJson, isModelConfigured } from "@/lib/llm";
import {
  nextQuestionOffline,
  generateBlueprintOffline,
} from "@/lib/fallbackEngine";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { mode = "next_question", problem = "", profile = {}, fallbackMode = "default" } =
    payload || {};

  const modelReady = isModelConfigured();

  try {
    if (mode === "next_question") {
      const result = await handleNextQuestion({ problem, profile, modelReady });
      return NextResponse.json(result);
    }

    if (mode === "generate") {
      const result = await handleGenerate({
        problem,
        profile,
        fallbackMode,
        modelReady,
      });
      return NextResponse.json(result);
    }

    return NextResponse.json({ error: "Unknown mode." }, { status: 400 });
  } catch (err) {
    // Config errors get a concise, actionable log instead of a stack dump.
    if (err?.name === "ReqAlignConfigError") {
      console.error(`[/api/chat] configuration issue: ${err.message}`);
    } else {
      const detail = err?.message || String(err);
      console.error(`[/api/chat] LLM call failed: ${detail}`);
    }
    const warning =
      err?.name === "ReqAlignConfigError"
        ? err.message
        : `LLM call failed (${err?.name || "error"}): ${err?.message || ""}`.trim();

    // Graceful degradation: fall back to the deterministic engine.
    if (mode === "generate") {
      return NextResponse.json({
        ...generateBlueprintOffline({ problem, profile, fallbackMode }),
        source: "fallback",
        warning,
      });
    }
    return NextResponse.json({
      ...nextQuestionOffline({ profile }),
      source: "fallback",
      warning,
    });
  }
}

async function handleNextQuestion({ problem, profile, modelReady }) {
  const nextField = getNextGap(profile, { criticalOnly: false });

  // All gaps closed — interview complete.
  if (!nextField) {
    return { question: "", target_field: "", is_complete: true, source: modelReady ? "model" : "fallback" };
  }

  if (!modelReady) {
    return { ...nextQuestionOffline({ profile }), source: "fallback" };
  }

  const { discovered } = summarizeForModel(profile);
  const system = buildQuestionSystemPrompt();
  const user = buildQuestionUserPrompt({ problem, discovered, nextField });

  const raw = await invokeClaude({ system, user, maxTokens: 300, temperature: 0.3 });
  const parsed = extractJson(raw);

  if (!parsed || typeof parsed.question !== "string" || !parsed.question.trim()) {
    // Model returned something unusable — degrade gracefully.
    return { ...nextQuestionOffline({ profile }), source: "fallback" };
  }

  return {
    question: parsed.question,
    target_field: parsed.target_field || nextField.key,
    is_complete: Boolean(parsed.is_complete) || false,
    source: "model",
  };
}

async function handleGenerate({ problem, profile, fallbackMode, modelReady }) {
  if (!modelReady) {
    return { ...generateBlueprintOffline({ problem, profile, fallbackMode }), source: "fallback" };
  }

  const { discovered, missing } = summarizeForModel(profile);
  const system = buildGenerationSystemPrompt(fallbackMode);
  const user = buildGenerationUserPrompt({ problem, discovered, missing });

  const raw = await invokeClaude({ system, user, maxTokens: 1200, temperature: 0.2 });
  const parsed = extractJson(raw);

  if (!parsed || !parsed.user_story) {
    return { ...generateBlueprintOffline({ problem, profile, fallbackMode }), source: "fallback" };
  }

  return { ...parsed, source: "model" };
}
