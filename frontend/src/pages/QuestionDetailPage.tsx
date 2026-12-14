import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import confetti from "canvas-confetti";
import { api, type SubmitResult } from "../api";
import { useAuth } from "../auth/AuthContext";
import { CodeBlock } from "../components/CodeBlock";
import { CommentsSection } from "../components/CommentsSection";
import { Markdown } from "../components/Markdown";

const LETTERS = ["A", "B", "C", "D", "E", "F"];

export function QuestionDetailPage() {
  const { user } = useAuth();
  const { id } = useParams();
  const questionId = Number(id);
  const { data: q, isLoading, isError } = useQuery({
    queryKey: ["question", questionId],
    queryFn: () => api.question(questionId),
    enabled: Number.isFinite(questionId),
  });
  const [selected, setSelected] = useState<number[]>([]);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [prevLevel, setPrevLevel] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [pressed, setPressed] = useState<number | null>(null);
  const startRef = useRef(Date.now());
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (result) return;
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - startRef.current) / 1000)), 1000);
    return () => clearInterval(t);
  }, [result]);

  useEffect(() => {
    if (result?.is_correct) {
      confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });
    }
  }, [result]);

  if (isLoading) return <QuestionSkeleton />;
  if (isError || !q)
    return (
      <p className="text-sm text-error-500">
        Question not found. <Link to="/" className="underline">Back home</Link>
      </p>
    );

  const multi = q.type === "mcq_multi";

  function toggle(optId: number) {
    setPressed(optId);
    setTimeout(() => setPressed(null), 150);
    setSelected((prev) =>
      multi
        ? prev.includes(optId)
          ? prev.filter((x) => x !== optId)
          : [...prev, optId]
        : [optId],
    );
  }

  async function onSubmit() {
    setSubmitting(true);
    setSubmitError("");
    try {
      setPrevLevel(user?.level ?? null);
      const res = await api.submitAnswer(questionId, selected, Date.now() - startRef.current);
      setResult(res);
    } catch (e) {
      const msg = (e as { response?: { status?: number } }).response?.status;
      setSubmitError(msg === 409 ? "You already answered this one." : "Submit failed — try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const mm = String(Math.floor(elapsed / 60)).padStart(2, "0");
  const ss = String(elapsed % 60).padStart(2, "0");

  return (
    <article className="mx-auto max-w-2xl space-y-5 pb-28 sm:pb-8">
      <div className="flex items-center justify-between text-sm">
        <span className="rounded-full bg-primary-50 px-3 py-1 font-semibold text-primary-700 dark:bg-primary-900/40 dark:text-primary-300">
          {q.topic.name}
        </span>
        <span className="flex items-center gap-3 font-semibold text-surface-800/60 dark:text-dark-muted">
          <span className="tabular-nums rounded-full bg-surface-100 px-2.5 py-1 font-mono text-xs dark:bg-dark-border" aria-label="Elapsed time">
            ⏱ {mm}:{ss}
          </span>
          <span className="capitalize">{q.difficulty} · {q.base_points} pts</span>
        </span>
      </div>

      <h1 className="font-display text-2xl font-extrabold leading-snug sm:text-3xl">{q.title}</h1>
      <Markdown text={q.body_markdown} />
      {q.code_snippet && <CodeBlock code={q.code_snippet} />}

      {result && <CommentsSection questionId={questionId} />}

      {result && prevLevel !== null && result.new_level > prevLevel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="animate-pop w-full max-w-sm rounded-3xl bg-white dark:bg-dark-card p-8 text-center shadow-2xl dark:bg-dark-card">
            <p className="text-5xl">🎉</p>
            <h2 className="mt-3 font-display text-2xl font-extrabold">Level up!</h2>
            <p className="mt-1 text-surface-800/70 dark:text-dark-muted">
              You're now <strong>Level {result.new_level} — {result.level_name}</strong>
            </p>
            <button
              onClick={() => setPrevLevel(result.new_level)}
              className="tap-target mt-5 w-full rounded-xl bg-primary-600 font-bold text-white transition-transform hover:scale-[1.02] active:scale-95"
            >
              Keep going
            </button>
          </div>
        </div>
      )}

      {result ? (
        <ResultPanel result={result} />
      ) : (
        <>
          <div className="space-y-3" role="radiogroup" aria-label="Answer options">
            {q.options.map((opt, i) => {
              const isSel = selected.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  onClick={() => toggle(opt.id)}
                  aria-pressed={isSel}
                  className={`tap-target flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-4 text-left text-[15px] font-medium transition-all duration-150 active:scale-[0.98] ${
                    isSel
                      ? "border-primary-500 bg-primary-50 shadow-[var(--shadow-glow)] dark:bg-primary-900/30"
                      : "border-surface-200 bg-white dark:bg-dark-card hover:border-primary-300 dark:border-dark-border dark:bg-dark-card"
                  } ${pressed === opt.id ? "scale-[0.98]" : ""}`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-extrabold ${
                      isSel
                        ? "bg-primary-600 text-white"
                        : "bg-surface-100 text-surface-800/60 dark:bg-dark-border dark:text-dark-muted"
                    }`}
                  >
                    {LETTERS[i] ?? i + 1}
                  </span>
                  <span className="flex-1">{opt.text}</span>
                  {multi && isSel && <span className="text-primary-600 dark:text-primary-400">✓</span>}
                </button>
              );
            })}
          </div>
          {multi && <p className="text-center text-xs font-medium text-surface-800/50 dark:text-dark-muted">Select all that apply</p>}
          {submitError && <p className="text-sm font-semibold text-error-500">{submitError}</p>}

          {/* Sticky submit bar on mobile */}
          <div className="fixed inset-x-0 bottom-16 z-30 border-t border-surface-200/60 bg-white dark:bg-dark-card/90 px-4 py-3 backdrop-blur-md dark:border-dark-border dark:bg-dark-card/90 lg:bottom-0">
            <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
              <span className="text-sm font-semibold text-surface-800/60 dark:text-dark-muted">
                {selected.length === 0 ? "Pick an answer" : `${selected.length} selected`}
              </span>
              <button
                onClick={onSubmit}
                disabled={selected.length === 0 || submitting}
                className="tap-target rounded-xl bg-primary-600 px-8 font-bold text-white shadow-[var(--shadow-pop)] transition-all hover:bg-primary-700 active:scale-95 disabled:opacity-40 disabled:shadow-none"
              >
                {submitting ? "…" : "Submit ⚡"}
              </button>
            </div>
          </div>
        </>
      )}
    </article>
  );
}

function QuestionSkeleton() {
  return (
    <article className="mx-auto max-w-2xl space-y-5">
      <div className="skeleton h-6 w-32" />
      <div className="skeleton h-9 w-3/4" />
      <div className="skeleton h-24 w-full" />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="skeleton h-16 w-full" />
      ))}
    </article>
  );
}

function ResultPanel({ result }: { result: SubmitResult }) {
  return (
    <div
      className={`animate-float space-y-4 rounded-3xl border-2 p-5 shadow-[var(--shadow-card)] ${
        result.is_correct
          ? "border-success-500/40 bg-success-500/5 dark:bg-success-500/10"
          : "border-error-500/30 bg-error-500/5 dark:bg-error-500/10"
      }`}
    >
      <div className="flex items-center justify-between">
        <p className={`font-display text-2xl font-extrabold ${result.is_correct ? "text-success-500" : "text-error-500"}`}>
          {result.is_correct ? "✅ Correct!" : result.is_late ? "📝 Practice answer" : "❌ Not quite"}
        </p>
        <p className="text-sm font-semibold text-surface-800/60 dark:text-dark-muted">
          +{result.points_awarded} pts · XP {result.new_xp} · L{result.new_level}
        </p>
      </div>
      {result.is_late && (
        <p className="rounded-xl bg-accent-400/20 px-3 py-2 text-sm font-medium">
          This question's window closed — it counted as practice (no points).
        </p>
      )}
      {result.streak > 0 && (
        <p className="text-sm font-bold text-warning-500">🔥 {result.streak}-day streak — keep it alive!</p>
      )}
      {result.badges_earned.length > 0 && (
        <p className="animate-pop text-sm font-bold text-accent-500">
          🏅 Badge earned: {result.badges_earned.join(", ")}
        </p>
      )}
      {result.explanation && (
        <div className="rounded-2xl bg-white dark:bg-dark-card/70 p-4 dark:bg-dark-bg/50">
          <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-surface-800/50 dark:text-dark-muted">
            Why? 💡
          </h3>
          <Markdown text={result.explanation} />
        </div>
      )}
      <Link
        to="/"
        className="tap-target inline-flex items-center rounded-xl bg-primary-600 px-6 font-bold text-white transition-transform hover:scale-[1.02] active:scale-95"
      >
        Next question →
      </Link>
    </div>
  );
}
