'use client';

import { useEffect } from 'react';

/* Files each record as it scrolls into view. Once the observer is attached it
   adds html.motion-io, and only then do call numbers wait for their ink: a
   slow or failed bundle never leaves them blank. Reduced motion never sets
   html.motion, so nothing here runs.

   After hours, the stacks are not quite still: a record you scrolled past may
   come back with its call number knocked askew, and it straightens while you
   look at it. Only the rail moves; the record's text never does. */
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

    /* the disturbed stacks */
    const timers = new Map<Element, number>();
    let lastAskew = 0;
    const stacks = new IntersectionObserver(
      (entries) => {
        const now = performance.now();
        for (const e of entries) {
          const rail = e.target as HTMLElement;
          if (e.isIntersecting) {
            if (!rail.classList.contains('askew')) continue;
            /* let it be seen crooked for a beat, then straighten */
            clearTimeout(timers.get(rail));
            timers.set(rail, window.setTimeout(() => rail.classList.remove('askew'), 520));
          } else if (
            rail.classList.contains('in') &&
            root.dataset.theme !== 'light' &&
            now - lastAskew > 2500 &&
            Math.random() < 0.45
          ) {
            lastAskew = now;
            const sign = Math.random() < 0.5 ? -1 : 1;
            rail.style.setProperty('--ar', `${sign * (2.5 + Math.random() * 3.5)}deg`);
            rail.style.setProperty('--ax', `${-sign * (2 + Math.random() * 4)}px`);
            rail.style.setProperty('--ay', `${Math.random() * 4 - 1}px`);
            rail.classList.add('askew');
          }
        }
      },
      { threshold: 0 },
    );
    document.querySelectorAll<HTMLElement>('.record .rail').forEach((r) => stacks.observe(r));

    return () => {
      io.disconnect();
      stacks.disconnect();
      timers.forEach((t) => clearTimeout(t));
    };
  }, []);
  return null;
}
