import React, { useEffect, useState } from 'react';

const STORAGE_KEY = 'calendar-theme';

type Theme = 'light' | 'dark';

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
}

export const ThemeToggle: React.FC = () => {
  const [theme, setTheme] = useState<Theme>('light');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as Theme | null;
    if (saved === 'light' || saved === 'dark') {
      setTheme(saved);
      applyTheme(saved);
    }
  }, []);

  const toggle = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    applyTheme(next);
    localStorage.setItem(STORAGE_KEY, next);
  };

  return (
    <button aria-label="Toggle theme" onClick={toggle} style={{
      position: 'fixed', top: 8, right: 8, zIndex: 1200,
      background: 'rgba(0,0,0,0.6)', color: '#fff', border: 'none',
      padding: '8px 12px', borderRadius: 8, cursor: 'pointer', fontSize: '0.8rem'
    }}>
      {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
    </button>
  );
};

export default ThemeToggle;