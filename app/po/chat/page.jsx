"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import Logo from "@/components/Logo";
import BlueprintView from "@/components/BlueprintView";
import {
  createEmptyProfile,
  getProgress,
  getNextGap,
  PILLARS,
} from "@/lib/schema";
import { DEFAULT_FALLBACK, SYSTEM_DEFAULTS } from "@/lib/config";
import {
  Send,
  Sparkles,
  HelpCircle,
  Loader2,
  CheckCircle2,
  ArrowLeft,
  RotateCcw,
  Bot,
  User,
  Wand2,
  Circle,
} from "lucide-react";

const STAGE = {
  INTAKE: "intake",
  INTERVIEW: "interview",
  GENERATING: "generating",
  RESULT: "result",
};

const SAMPLE =
  "We need to handle customer complaints coming via a new regional email address for our French team. Right now they get lost in a shared inbox and nobody owns them.";

export default function POChatPage() {
  const [stage, setStage] = useState(STAGE.INTAKE);
  const [problem, setProblem] = useState("");
  const [profile, setProfile] = useState(() => createEmptyProfile());
  const [messages, setMessages] = useState([]); // {role, text, field}
  const [currentField, setCurrentField] = useState(null);
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [blueprint, setBlueprint] = useState(null);
  const [fallbackMode, setFallbackMode] = useState(DEFAULT_FALLBACK);

  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  // Load admin-configured fallback policy (simulated via localStorage).
  useEffect(() => {
    try {
      const stored = localStorage.getItem("reqalign_fallback_mode");
      if (stored) setFallbackMode(stored);
    } catch {
      /* ignore */
    }
  }, []);

  const progress = getProgress(profile);
  const activePillar =
    currentField &&
    progress.pillars.find((p) => p.id === currentField.pillarId);

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, busy, scrollToBottom]);

  async function fetchNextQuestion(nextProfile, baseProblem) {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "next_question",
        problem: baseProblem,
        profile: nextProfile,
      }),
    });
    return res.json();
  }

  async function generateBlueprint(finalProfile, baseProblem) {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "generate",
        problem: baseProblem,
        profile: finalProfile,
        fallbackMode,
      }),
    });
    return res.json();
  }

  // Maps a returned target_field key back to a schema field object.
  function fieldFromKey(key) {
    for (const pillar of PILLARS) {
      const f = pillar.fields.find((x) => x.key === key);
      if (f) return { ...f, pillarId: pillar.id, pillarLabel: pillar.label };
    }
    return getNextGap(profile, {});
  }

  async function startInterview() {
    if (!problem.trim() || busy) return;
    setBusy(true);
    const fresh = createEmptyProfile();
    setProfile(fresh);
    setStage(STAGE.INTERVIEW);
    setMessages([
      {
        role: "assistant",
        text: "Thanks — I've read your request. I'll ask one quick question at a time to lock down the details. Let's begin.",
      },
    ]);
    try {
      const data = await fetchNextQuestion(fresh, problem);
      if (data.is_complete) {
        await runGeneration(fresh);
      } else {
        const field = fieldFromKey(data.target_field);
        setCurrentField(field);
        setMessages((m) => [
          ...m,
          { role: "assistant", text: data.question, field: data.target_field },
        ]);
      }
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", text: "Something went wrong reaching the interviewer. Please try again." },
      ]);
    } finally {
      setBusy(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }

  async function submitAnswer(skipped = false) {
    if (busy) return;
    if (!skipped && !answer.trim()) return;
    if (!currentField) return;

    const userText = skipped ? "I don't know" : answer.trim();
    setMessages((m) => [...m, { role: "user", text: userText }]);
    setAnswer("");

    const nextProfile = {
      ...profile,
      [currentField.key]: {
        value: skipped ? "" : userText,
        status: skipped ? "skipped" : "filled",
      },
    };
    setProfile(nextProfile);
    setBusy(true);

    try {
      const data = await fetchNextQuestion(nextProfile, problem);
      if (data.is_complete) {
        await runGeneration(nextProfile);
      } else {
        const field = fieldFromKey(data.target_field);
        setCurrentField(field);
        setMessages((m) => [
          ...m,
          { role: "assistant", text: data.question, field: data.target_field },
        ]);
      }
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", text: "Connection issue — please resend your answer." },
      ]);
    } finally {
      setBusy(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }

  async function runGeneration(finalProfile) {
    setStage(STAGE.GENERATING);
    try {
      const data = await generateBlueprint(finalProfile, problem);
      setBlueprint(data);
      logSession(data);
    } catch {
      setBlueprint(null);
    } finally {
      setStage(STAGE.RESULT);
    }
  }

  // Record a lightweight audit entry the Admin dashboard can read.
  function logSession(bp) {
    try {
      const entry = {
        id: `S-${Date.now().toString().slice(-6)}`,
        at: new Date().toISOString(),
        problem: problem.slice(0, 120),
        ready: bp?.ready ?? false,
        points: bp?.story_points ?? null,
        fallbackMode,
        source: bp?.source || "model",
      };
      const prev = JSON.parse(localStorage.getItem("reqalign_audit") || "[]");
      localStorage.setItem("reqalign_audit", JSON.stringify([entry, ...prev].slice(0, 25)));
    } catch {
      /* ignore */
    }
  }

  function reset() {
    setStage(STAGE.INTAKE);
    setProblem("");
    setProfile(createEmptyProfile());
    setMessages([]);
    setCurrentField(null);
    setAnswer("");
    setBlueprint(null);
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b border-zinc-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <Logo />
            <span className="hidden h-5 w-px bg-zinc-200 sm:block" />
            <span className="hidden text-sm font-semibold text-zinc-500 sm:block">
              Product Owner Workspace
            </span>
          </div>
          <div className="flex items-center gap-2">
            {stage !== STAGE.INTAKE && (
              <button onClick={reset} className="btn-secondary py-2 text-xs">
                <RotateCcw className="h-4 w-4" /> New interview
              </button>
            )}
            <Link href="/" className="btn-secondary py-2 text-xs">
              <ArrowLeft className="h-4 w-4" /> Home
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
        {stage === STAGE.INTAKE && (
          <IntakeStep
            problem={problem}
            setProblem={setProblem}
            onStart={startInterview}
            busy={busy}
          />
        )}

        {(stage === STAGE.INTERVIEW || stage === STAGE.GENERATING) && (
          <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
            <ChatPanel
              messages={messages}
              busy={busy}
              answer={answer}
              setAnswer={setAnswer}
              onSubmit={() => submitAnswer(false)}
              onSkip={() => submitAnswer(true)}
              inputRef={inputRef}
              scrollRef={scrollRef}
              activePillar={activePillar}
              progress={progress}
              generating={stage === STAGE.GENERATING}
              fallbackMode={fallbackMode}
            />
            <ProgressRail progress={progress} activePillarId={currentField?.pillarId} />
          </div>
        )}

        {stage === STAGE.RESULT && (
          <div className="mx-auto max-w-3xl">
            {blueprint ? (
              <BlueprintView blueprint={blueprint} fallbackMode={fallbackMode} />
            ) : (
              <div className="card p-8 text-center text-zinc-600">
                We couldn&apos;t generate the blueprint. Please start a new interview.
              </div>
            )}
            <div className="mt-6 flex justify-center">
              <button onClick={reset} className="btn-primary">
                <RotateCcw className="h-4 w-4" /> Start another interview
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

/* ───────────────────────── Intake ───────────────────────── */
function IntakeStep({ problem, setProblem, onStart, busy }) {
  return (
    <div className="mx-auto max-w-2xl animate-fade-in-up pt-6">
      <div className="mb-8 text-center">
        <span className="chip mx-auto mb-4 border-brand-200 bg-brand-50 text-brand-700">
          <Sparkles className="h-3.5 w-3.5" /> Step 1 · Intake
        </span>
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900">
          Describe the business problem
        </h1>
        <p className="mt-3 text-zinc-600">
          In plain, everyday language — no technical terms needed. We&apos;ll handle the
          translation into a {SYSTEM_DEFAULTS.targetSystem} blueprint.
        </p>
      </div>

      <div className="card p-6">
        <textarea
          value={problem}
          onChange={(e) => setProblem(e.target.value)}
          rows={6}
          placeholder="e.g. We need to handle customer complaints coming via a new regional email address for our French team..."
          className="w-full resize-none rounded-xl border border-zinc-200 bg-white p-4 text-zinc-900 placeholder-zinc-400 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
        />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setProblem(SAMPLE)}
            className="text-sm font-medium text-brand-600 transition hover:text-brand-700"
          >
            Use an example
          </button>
          <button onClick={onStart} disabled={!problem.trim() || busy} className="btn-primary">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
            Start interview
          </button>
        </div>
      </div>

      <p className="mt-4 text-center text-xs text-zinc-400">
        The interviewer asks one question at a time and never invents architecture.
      </p>
    </div>
  );
}

/* ───────────────────────── Chat panel ───────────────────────── */
function ChatPanel({
  messages,
  busy,
  answer,
  setAnswer,
  onSubmit,
  onSkip,
  inputRef,
  scrollRef,
  activePillar,
  progress,
  generating,
  fallbackMode,
}) {
  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="card flex h-[calc(100vh-220px)] min-h-[480px] flex-col overflow-hidden">
      {/* Progress strip */}
      <div className="border-b border-zinc-100 px-5 py-3">
        <div className="flex items-center justify-between text-xs font-semibold">
          <span className="flex items-center gap-2 text-zinc-900">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
            </span>
            {activePillar
              ? `Analyzing Pillar ${activePillar.index} of ${progress.totalPillars}: ${activePillar.label}`
              : "Synthesizing requirements"}
          </span>
          <span className="text-zinc-400">{progress.percent}%</span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
          <div
            className="h-full rounded-full bg-brand-500 transition-all duration-500"
            style={{ width: `${progress.percent}%` }}
          />
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-6">
        {messages.map((m, i) => (
          <Bubble key={i} role={m.role} text={m.text} />
        ))}
        {busy && <TypingBubble />}
        {generating && (
          <div className="flex items-center justify-center gap-2 py-8 text-sm font-medium text-brand-600">
            <Loader2 className="h-5 w-5 animate-spin" />
            Generating your backlog-ready blueprint…
          </div>
        )}
      </div>

      {/* Composer */}
      {!generating && (
        <div className="border-t border-zinc-100 p-4">
          <div className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              onKeyDown={handleKey}
              rows={1}
              disabled={busy}
              placeholder="Type your answer…"
              className="max-h-32 flex-1 resize-none rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 placeholder-zinc-400 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:opacity-60"
            />
            <button onClick={onSubmit} disabled={busy || !answer.trim()} className="btn-primary px-4 py-3">
              <Send className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <button
              onClick={onSkip}
              disabled={busy}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition hover:text-brand-600 disabled:opacity-50"
            >
              <HelpCircle className="h-3.5 w-3.5" /> I don&apos;t know
            </button>
            <span className="text-[11px] text-zinc-400">
              Fallback policy: <span className="font-semibold text-zinc-600">{fallbackMode}</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function Bubble({ role, text }) {
  const isUser = role === "user";
  return (
    <div className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : ""} animate-fade-in-up`}>
      <span
        className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg ${
          isUser ? "bg-zinc-900 text-white" : "bg-brand-500 text-white"
        }`}
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </span>
      <div
        className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
          isUser
            ? "rounded-tr-sm bg-zinc-900 text-white"
            : "rounded-tl-sm border border-zinc-200 bg-white text-zinc-800"
        }`}
      >
        {text}
      </div>
    </div>
  );
}

function TypingBubble() {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-brand-500 text-white">
        <Bot className="h-4 w-4" />
      </span>
      <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-zinc-200 bg-white px-4 py-3.5">
        <span className="h-2 w-2 animate-pulse-dot rounded-full bg-brand-400" />
        <span className="h-2 w-2 animate-pulse-dot rounded-full bg-brand-400 [animation-delay:0.2s]" />
        <span className="h-2 w-2 animate-pulse-dot rounded-full bg-brand-400 [animation-delay:0.4s]" />
      </div>
    </div>
  );
}

/* ───────────────────────── Progress rail ───────────────────────── */
function ProgressRail({ progress, activePillarId }) {
  return (
    <aside className="hidden lg:block">
      <div className="card sticky top-24 p-5">
        <h3 className="mb-4 text-xs font-bold uppercase tracking-wide text-zinc-400">
          Requirement Pillars
        </h3>
        <ol className="space-y-3">
          {progress.pillars.map((p) => {
            const active = p.id === activePillarId;
            return (
              <li key={p.id} className="flex items-start gap-3">
                <span className="mt-0.5">
                  {p.complete ? (
                    <CheckCircle2 className="h-5 w-5 text-brand-500" />
                  ) : active ? (
                    <span className="relative flex h-5 w-5 items-center justify-center">
                      <Circle className="h-5 w-5 text-brand-500" />
                      <span className="absolute h-2 w-2 animate-pulse rounded-full bg-brand-500" />
                    </span>
                  ) : (
                    <Circle className="h-5 w-5 text-zinc-300" />
                  )}
                </span>
                <div>
                  <p
                    className={`text-sm font-semibold ${
                      active ? "text-brand-600" : p.complete ? "text-zinc-900" : "text-zinc-500"
                    }`}
                  >
                    {p.label}
                  </p>
                  <p className="text-xs text-zinc-400">
                    {p.done}/{p.total} captured{p.critical ? "" : " · optional"}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
        <div className="mt-5 border-t border-zinc-100 pt-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-zinc-500">Overall</span>
            <span className="font-bold text-brand-600">{progress.percent}%</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
