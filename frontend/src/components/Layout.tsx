import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useTheme } from "../lib/theme";

function Icon({ d, className = "h-5 w-5" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
  code: "m8 6-6 6 6 6m8-12 6 6-6 6",
  trophy: "M8 21h8m-4-4v4M7 4h10v6a5 5 0 0 1-10 0zM7 6H4a2 2 0 0 0 3 4m10-4h3a2 2 0 0 1-3 4",
  user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m12-14a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  sun: "M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6l1.4 1.4m10 10 1.4 1.4M5.6 18.4l1.4-1.4m10-10 1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8",
  moon: "M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z",
};

const tabClass = ({ isActive }: { isActive: boolean }) =>
  `flex flex-1 flex-col items-center justify-center gap-1 py-2 text-[11px] font-semibold transition-colors tap-target ${
    isActive ? "text-primary-600 dark:text-primary-400" : "text-surface-800/50 dark:text-dark-muted"
  }`;

function StatChip() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <div className="hidden items-center gap-3 sm:flex">
      <span className="flex items-center gap-1 rounded-full bg-warning-500/15 px-3 py-1 text-sm font-bold text-warning-500" title="Streak">
        <span className="animate-pulse-soft">🔥</span> {user.current_streak ?? 0}
      </span>
      <span className="rounded-full bg-primary-500/15 px-3 py-1 text-sm font-bold text-primary-600 dark:text-primary-400" title="XP">
        ⚡ {user.xp ?? 0} XP
      </span>
    </div>
  );
}

export function Layout() {
  const { user, loading, logout } = useAuth();
  const { dark, toggle } = useTheme();

  return (
    <div className="flex min-h-screen flex-col bg-surface-50 font-sans text-surface-900 dark:bg-dark-bg dark:text-dark-text">
      {/* Sticky header */}
      <header className="sticky top-0 z-40 border-b border-surface-200/60 bg-white dark:bg-dark-card/80 backdrop-blur-md dark:border-dark-border dark:bg-dark-card/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <NavLink to="/" className="font-display text-xl font-extrabold tracking-tight text-primary-600 dark:text-primary-400">
            Py<span className="text-accent-500">Arena</span>
          </NavLink>
          <div className="flex items-center gap-2">
            <StatChip />
            <button
              onClick={toggle}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              className="tap-target flex h-9 w-9 items-center justify-center rounded-full text-surface-800/60 transition-colors hover:bg-surface-100 dark:text-dark-muted dark:hover:bg-dark-border"
            >
              {dark ? <Icon d={ICONS.sun} /> : <Icon d={ICONS.moon} />}
            </button>
            {!loading && user && (
              <>
                <button
                  onClick={() => void logout()}
                  aria-label="Log out"
                  className="tap-target flex h-9 w-9 items-center justify-center rounded-full text-surface-800/60 transition-colors hover:bg-surface-100 sm:hidden dark:text-dark-muted dark:hover:bg-dark-border"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4m7 14 5-5-5-5m5 5H9" />
                  </svg>
                </button>
                <button
                  onClick={() => void logout()}
                  className="hidden rounded-lg px-3 py-2 text-sm font-medium text-surface-800/70 transition-colors hover:bg-surface-100 sm:block dark:text-dark-muted dark:hover:bg-dark-border"
                >
                  Log out
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-24 pt-6 sm:px-6 lg:pb-8">
        <Outlet />
      </main>

      {/* Mobile bottom tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-surface-200/60 bg-white dark:bg-dark-card/90 backdrop-blur-md dark:border-dark-border dark:bg-dark-card/90 lg:hidden" aria-label="Main navigation">
        <div className="mx-auto flex max-w-lg">
          <NavLink to="/" end className={tabClass}>
            <Icon d={ICONS.home} /> Home
          </NavLink>
          <NavLink to="/problems" className={tabClass}>
            <Icon d={ICONS.code} /> Practice
          </NavLink>
          <NavLink to="/leaderboard" className={tabClass}>
            <Icon d={ICONS.trophy} /> Leaderboard
          </NavLink>
          <NavLink to={user ? "/profile" : "/login"} className={tabClass}>
            <Icon d={ICONS.user} /> {user ? "Profile" : "Log in"}
          </NavLink>
        </div>
      </nav>

      {/* Desktop footer */}
      <footer className="hidden border-t border-surface-200/60 py-4 text-center text-xs text-surface-800/50 dark:border-dark-border dark:text-dark-muted lg:block">
        PyArena — learn Python by competing
      </footer>
    </div>
  );
}
