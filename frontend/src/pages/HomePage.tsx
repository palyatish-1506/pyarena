import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api, type StudentQuestion } from "../api";
import { useAuth } from "../auth/AuthContext";

const difficultyColor: Record<string, string> = {
  easy: "bg-success-500/15 text-success-500",
  medium: "bg-accent-400/30 text-surface-900 dark:text-surface-900",
  hard: "bg-error-500/15 text-error-500",
};

const LEVEL_TITLES = [
  "Print Padawan", "Variable Voyager", "Loop Learner", "Function Master", "Data Wizard", "Pythonista",
];

function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return "Up late, night owl 🦉";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  if (h < 21) return "Good evening";
  return "Burning the midnight oil? 🌙";
}

function QuestionCard({ q }: { q: StudentQuestion }) {
  return (
    <Link
      to={`/questions/${q.id}`}
      className="group animate-float block rounded-2xl border border-surface-200 bg-white dark:bg-dark-card p-4 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-400 hover:shadow-[var(--shadow-pop)] dark:border-dark-border dark:bg-dark-card"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-700 dark:bg-primary-900/40 dark:text-primary-300">
          {q.topic.name}
        </span>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${difficultyColor[q.difficulty]}`}>
          {q.difficulty} · {q.base_points} pts
        </span>
      </div>
      <h3 className="mt-2.5 font-bold leading-snug group-hover:text-primary-600 dark:group-hover:text-primary-400">{q.title}</h3>
      <p className="mt-1 line-clamp-2 text-sm text-surface-800/60 dark:text-dark-muted">{q.body_markdown}</p>
      <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary-600 dark:text-primary-400">
        Answer now →
      </span>
    </Link>
  );
}

function SkeletonCard() {
  return <div className="skeleton h-32" />;
}

function StatPill({ emoji, value, label, color }: { emoji: string; value: string | number; label: string; color: string }) {
  return (
    <div className={`flex flex-1 items-center gap-2.5 rounded-2xl border border-surface-200 bg-white dark:bg-dark-card px-4 py-3 shadow-[var(--shadow-card)] dark:border-dark-border dark:bg-dark-card ${color}`}>
      <span className="text-xl">{emoji}</span>
      <div className="leading-tight">
        <p className="text-lg font-extrabold">{value}</p>
        <p className="text-[11px] font-medium opacity-70">{label}</p>
      </div>
    </div>
  );
}

export function HomePage() {
  const { user } = useAuth();
  const { data: health } = useQuery({ queryKey: ["health"], queryFn: api.health });
  const { data: questions, isLoading } = useQuery({
    queryKey: ["today-questions"],
    queryFn: api.todayQuestions,
    enabled: !!user,
  });

  if (!user) {
    return (
      <section className="mx-auto max-w-lg space-y-6 py-10 text-center">
        <div className="animate-pop text-6xl">🐍</div>
        <h1 className="font-display text-4xl font-extrabold tracking-tight">
          Py<span className="text-accent-500">Arena</span>
        </h1>
        <p className="text-lg text-surface-800/70 dark:text-dark-muted">
          Daily Python quizzes, code problems and live battles. Compete with your college.
        </p>
        <div className="flex justify-center gap-3">
          <Link to="/register" className="rounded-xl bg-primary-600 px-6 py-3 font-bold text-white shadow-[var(--shadow-pop)] transition-transform hover:scale-[1.03] active:scale-95">
            Start playing
          </Link>
          <Link to="/login" className="rounded-xl border border-surface-200 px-6 py-3 font-bold dark:border-dark-border">
            Log in
          </Link>
        </div>
        {health && (
          <p className="text-xs text-surface-800/40 dark:text-dark-muted">
            Backend {health.db === "ok" ? "online ✓" : "degraded"}
          </p>
        )}
      </section>
    );
  }

  const levelTitle = LEVEL_TITLES[Math.min((user.level ?? 1) - 1, LEVEL_TITLES.length - 1)];
  const xpInLevel = (user.xp ?? 0) % 100;

  return (
    <section className="space-y-6">
      {/* Greeting + stats */}
      <div>
        <p className="text-sm font-semibold uppercase tracking-widest text-primary-600 dark:text-primary-400">
          {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "short" })}
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          {greeting()}, {user.full_name?.split(" ")[0] || "champ"}!
        </h1>
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <StatPill emoji="🔥" value={user.current_streak ?? 0} label="day streak" color="text-warning-500" />
        <StatPill emoji="⚡" value={user.xp ?? 0} label="XP total" color="text-primary-600 dark:text-primary-400" />
        <StatPill emoji="🏆" value={`L${user.level ?? 1}`} label={levelTitle} color="text-accent-500" />
      </div>

      {/* Level progress */}
      <div className="rounded-2xl border border-surface-200 bg-white dark:bg-dark-card p-4 shadow-[var(--shadow-card)] dark:border-dark-border dark:bg-dark-card">
        <div className="flex items-center justify-between text-sm">
          <span className="font-bold">{levelTitle}</span>
          <span className="font-semibold text-surface-800/50 dark:text-dark-muted">{xpInLevel}/100 XP to next</span>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-surface-100 dark:bg-dark-border" role="progressbar" aria-valuenow={xpInLevel} aria-valuemin={0} aria-valuemax={100}>
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary-500 to-accent-400 transition-all duration-500"
            style={{ width: `${xpInLevel}%` }}
          />
        </div>
      </div>

      {/* Quick links — nothing lost from the old nav */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <QuickLink to="/problems" emoji="💻" label="Code Problems" />
        <QuickLink to="/history" emoji="🕘" label="My History" />
        <QuickLink to="/leaderboard" emoji="🏆" label="Leaderboard" />
        {(user.role === "senior" || user.role === "admin") && (
          <QuickLink to="/senior" emoji="🛠️" label="Senior Dashboard" highlight />
        )}
      </div>

      {/* Join live quiz */}
      <JoinBox />

      {/* Today's challenges */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">Today's Challenge ⚔️</h2>
          <Link to="/leaderboard" className="text-sm font-semibold text-primary-600 dark:text-primary-400">
            Leaderboard →
          </Link>
        </div>
        {isLoading && (
          <div className="grid gap-3 sm:grid-cols-2">
            <SkeletonCard /><SkeletonCard />
          </div>
        )}
        {questions?.length === 0 && (
          <div className="rounded-2xl border-2 border-dashed border-surface-200 p-8 text-center dark:border-dark-border">
            <p className="text-4xl">🎉</p>
            <p className="mt-2 font-semibold">All caught up!</p>
            <p className="text-sm text-surface-800/60 dark:text-dark-muted">No challenges yet — try a code problem instead.</p>
            <Link to="/problems" className="mt-3 inline-block rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-bold text-white">
              Practice problems →
            </Link>
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          {questions?.map((q) => <QuestionCard key={q.id} q={q} />)}
        </div>
      </div>
    </section>
  );
}

function QuickLink({ to, emoji, label, highlight }: { to: string; emoji: string; label: string; highlight?: boolean }) {
  return (
    <Link
      to={to}
      className={`tap-target flex flex-col items-center justify-center gap-1 rounded-2xl border px-3 py-3.5 text-center shadow-[var(--shadow-card)] transition-transform hover:scale-[1.03] active:scale-95 ${
        highlight
          ? "border-accent-400/60 bg-accent-400/15 dark:border-accent-400/40"
          : "border-surface-200 bg-white dark:border-dark-border dark:bg-dark-card"
      }`}
    >
      <span className="text-2xl">{emoji}</span>
      <span className="text-xs font-bold leading-tight">{label}</span>
    </Link>
  );
}

function JoinBox() {
  const [code, setCode] = useState("");
  const navigate = useNavigate();
  return (
    <form
      className="flex items-center gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        const c = code.trim().toUpperCase();
        if (c) navigate(`/live/${c}`);
      }}
    >
      <input
        value={code}
        onChange={(e) => setCode(e.target.value.toUpperCase())}
        placeholder="Join live quiz — 6-char code"
        maxLength={6}
        aria-label="Live quiz code"
        className="tap-target w-44 rounded-xl border border-surface-200 bg-white dark:bg-dark-card px-4 font-mono text-sm uppercase tracking-widest dark:border-dark-border dark:bg-dark-card"
      />
      <button className="tap-target rounded-xl bg-accent-400 px-4 text-sm font-extrabold text-surface-900 shadow-[var(--shadow-card)] transition-transform hover:scale-[1.03] active:scale-95">
        Join ⚡
      </button>
    </form>
  );
}
