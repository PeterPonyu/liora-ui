// src/components/ThemeToggle.tsx
'use client';

import { Sun, Moon } from 'lucide-react';
import { useSyncExternalStore } from 'react';

type Theme = 'light' | 'dark';

const CHANGED = 'themechange';

function applyTheme(newTheme: Theme) {
  const root = document.documentElement;
  root.classList.toggle('dark', newTheme === 'dark');
  root.style.colorScheme = newTheme;
  localStorage.setItem('theme', newTheme);
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  return () => window.removeEventListener(CHANGED, onChange);
}

// The script in layout.tsx sets the theme on <html> before React starts; the button reads it from there.
const currentTheme = (): Theme => (document.documentElement.classList.contains('dark') ? 'dark' : 'light');
// The exported page is drawn in light; React compares its first render with that, then switches to the current theme.
const exportedTheme = (): Theme => 'light';

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, currentTheme, exportedTheme);

  const toggleTheme = () => applyTheme(theme === 'light' ? 'dark' : 'light');

  return (
    <button
      onClick={toggleTheme}
      className="p-2.5 rounded-lg transition-all duration-200 hover:scale-110 active:scale-95"
      style={{
        backgroundColor: 'rgb(var(--secondary))',
      }}
      aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
      title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
    >
      {theme === 'light' ? (
        <Moon 
          className="w-5 h-5 transition-all duration-300" 
          style={{ color: 'rgb(var(--text-secondary))' }} 
        />
      ) : (
        <Sun 
          className="w-5 h-5 transition-all duration-300" 
          style={{ color: 'rgb(var(--theme-icon-sun))' }} 
        />
      )}
    </button>
  );
}
