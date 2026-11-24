'use client';

import { useEffect } from 'react';

/* Files each record as it scrolls into view. Once the observer is attached it
   adds html.motion-io, and only then do call numbers wait for their ink: a
   slow or failed bundle never leaves them blank. Reduced motion never sets
   html.motion, so nothing here runs. */
export default function Motion() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains('motion') || !('IntersectionObserver' in window)) return;

    const targets = document.querySelectorAll<HTMLElement>('.record .rail, .drawer-head');
    const vh = window.innerHeight;
    const io = new IntersectionObserver(
      (entries) => {
        let n = 0;
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.style.setProperty('--ink-delay', `${Math.min(n++, 4) * 60}ms`);
          el.classList.add('in');
          io.unobserve(el);
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0 },
    );
    targets.forEach((t) => {
      /* anything already on screen at hydration is filed immediately, no wait */
      if (t.getBoundingClientRect().top < vh * 0.92) t.classList.add('in', 'was-visible');
      else io.observe(t);
    });
    root.classList.add('motion-io');
    return () => io.disconnect();
  }, []);
  return null;
}
