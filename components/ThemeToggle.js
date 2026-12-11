'use client';

// Light (cream) / dark (brand navy) switch. The choice is stamped on <html> as
// data-theme and remembered in localStorage ('hh-theme'); an inline script in
// app/layout.js re-applies it before first paint so there is no flash.
import { useEffect, useState } from 'react';

function systemPrefersDark() {
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState(null); // 'light' | 'dark' | null until mounted
  useEffect(() => {
    let stored = null;
    try { stored = localStorage.getItem('hh-theme'); } catch {}
    setTheme(stored === 'dark' || stored === 'light' ? stored : systemPrefersDark() ? 'dark' : 'light');
  }, []);
  const apply = (next) => {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('hh-theme', next); } catch {}
  };
  const dark = theme === 'dark';
  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={dark ? 'Light theme' : 'Dark theme'}
      onClick={() => apply(dark ? 'light' : 'dark')}
    >
      {theme === null ? '◐' : dark ? '☀' : '☾'}
    </button>
  );
}
