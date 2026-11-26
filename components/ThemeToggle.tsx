'use client';

import { useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

const read = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

/* Lights on / lights off. The archive is dark by default. Turning the lights
   on spreads the light out from the switch as a circle; turning them off
   drops the room into the dark with a failing bulb's flicker (View
   Transitions). Without that API, or with reduced motion, it just switches.
   The choice is remembered on this device. */
export default function ThemeToggle({ className = '' }: { className?: string }) {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(read());
    const sync = () => setTheme(read());
    window.addEventListener('themechange', sync);
    return () => window.removeEventListener('themechange', sync);
  }, []);

  function toggle(e: React.MouseEvent<HTMLButtonElement>) {
    const btn = e.currentTarget;
    const next: Theme = read() === 'dark' ? 'light' : 'dark';
    const html = document.documentElement;
    /* swap with every colour transition suspended, so nothing lingers in the
       old theme's colours (the icons still cross-fade) */
    const apply = () => {
      html.classList.add('theme-swap');
      html.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch {}
      void getComputedStyle(html).color;
      requestAnimationFrame(() => html.classList.remove('theme-swap'));
      window.dispatchEvent(new Event('themechange'));
    };
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (!doc.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return apply();
    const r = btn.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const root = html.style;
    root.setProperty('--vt-x', `${x}px`);
    root.setProperty('--vt-y', `${y}px`);
    root.setProperty('--vt-r', `${radius}px`);
    html.dataset.vt = next === 'dark' ? 'off' : 'on';
    /* hold the hover look through the reveal so it doesn't pop back after */
    btn.dataset.held = '';
    const vt = doc.startViewTransition(apply) as { finished?: Promise<void> };
    const release = () => {
      delete btn.dataset.held;
      delete html.dataset.vt;
    };
    if (vt?.finished) vt.finished.then(release, release);
    else release();
  }

  const dark = theme === 'dark';
  return (
    <button
      type="button"
      className={`theme-toggle ${className}`}
      onClick={toggle}
      aria-label={dark ? 'Turn the lights on (light theme)' : 'Turn the lights off (dark theme)'}
      title={dark ? 'Lights on' : 'Lights off'}
      aria-pressed={dark}
      data-dark={dark || undefined}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tt-icon tt-sun">
        <circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <path
          d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
      <svg viewBox="0 0 24 24" aria-hidden="true" className="tt-icon tt-moon">
        <path d="M19.5 14.6A7.8 7.8 0 0 1 9.4 4.5a7.8 7.8 0 1 0 10.1 10.1Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
