'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import ThemeToggle from './ThemeToggle';

type Drawer = { id: string; letter: string; label: string };

/* A slim sticky bar of drawer tabs. It appears once the masthead has scrolled
   away, and its marker slides to the drawer you are reading. */
export default function DrawerBar({ drawers }: { drawers: Drawer[] }) {
  const [active, setActive] = useState<string>('');
  const [shown, setShown] = useState(false);
  const [marker, setMarker] = useState<{ x: number; w: number } | null>(null);
  const list = useRef<HTMLOListElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mast = document.querySelector('.masthead');
    const io = mast
      ? new IntersectionObserver(([e]) => setShown(!e.isIntersecting), { threshold: 0 })
      : null;
    if (mast && io) io.observe(mast);

    const sections = drawers
      .map((d) => document.getElementById(d.id))
      .filter((el): el is HTMLElement => !!el);
    /* one read-then-write pass per frame, however many scroll events arrive.
       The progress line is written straight to the element: re-rendering the
       bar on every scroll event is what made it stutter. */
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      let current = '';
      for (const s of sections) if (s.getBoundingClientRect().top <= line) current = s.id;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${p.toFixed(4)})`;
      setActive((prev) => (prev === current ? prev : current));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      io?.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [drawers]);

  useLayoutEffect(() => {
    const el = list.current?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    if (!el || !list.current) return setMarker(null);
    const box = list.current.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    setMarker({ x: r.left - box.left, w: r.width });
  }, [active, shown]);

  return (
    <nav className={`drawerbar${shown ? ' is-shown' : ''}`} aria-label="Sections" aria-hidden={!shown} inert={!shown}>
      <span ref={bar} className="drawerbar-progress" aria-hidden="true" />
      <div className="wrap drawerbar-inner">
        <a href="#top" className="drawerbar-name">
          Kirtan Kunwar
        </a>
        <ol ref={list}>
          {drawers.map((d) => (
            <li key={d.id}>
              <a href={`#${d.id}`} data-id={d.id} aria-current={active === d.id ? 'location' : undefined}>
                <span className="db-letter">{d.letter}</span>
                <span className="db-label">{d.label}</span>
              </a>
            </li>
          ))}
          <span
            className="drawerbar-marker"
            aria-hidden="true"
            style={marker ? { transform: `translateX(${marker.x}px) scaleX(${marker.w})`, opacity: 1 } : { opacity: 0 }}
          />
        </ol>
        <ThemeToggle />
      </div>
    </nav>
  );
}
