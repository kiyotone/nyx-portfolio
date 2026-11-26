'use client';

import { useEffect, useRef, useState } from 'react';
import { lamp, addFrameHook, requestFrame } from '@/lib/lamp';
import { weapons } from '@/content/armory';
import type { View } from '@/lib/armory/renderer';

/* The armory window on the masthead: a pointed arch looking into a stone
   crypt where a lantern hangs over a weapon rack, raytraced live.

   The lantern is the page's lamp. Wherever the lamp is on the page, the
   lantern sits at the matching place in the scene, so moving the pointer
   across the name or the index swings the light, the shadows and the glints
   on the blades with it.

   A still render of the same scene (the poster) shows first, and without
   JavaScript or WebGL2 it simply stays. The live renderer starts after the
   page has loaded, fades in once it has a few samples, renders only while the
   window is on screen, and stops working once the image has converged. */

/* the pointed (two-centred) arch, in a 400 by 500 box: each side is an arc
   whose centre is the opposite springing point, so its radius is the span */
/* where the lantern hangs in the poster; the live render holds it there
   until the lamp first moves, so the still hands over to it seamlessly */
export const POSTER_LIGHT: [number, number, number] = [0.05, 1.72, -1.45];

const ARCH = 'M0 500 L0 346.4 A400 400 0 0 1 200 0 A400 400 0 0 1 400 346.4 L400 500 Z';

/* GitHub Pages project sites serve under a base path */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

const VIEWS: { id: View; label: string }[] = [
  { id: 0, label: 'Lit' },
  { id: 1, label: 'Normals' },
  { id: 2, label: 'Depth' },
  { id: 3, label: 'BVH cost' },
];

type Status = { kind: 'still' } | { kind: 'loading' } | { kind: 'live'; tris: number; spp: number; done: boolean; missing: number } | { kind: 'fallback'; why: string };

export default function Armory() {
  const win = useRef<HTMLDivElement>(null);
  const cvs = useRef<HTMLCanvasElement>(null);
  const viewRef = useRef<View>(0);
  const [view, setView] = useState<View>(0);
  const [live, setLive] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: 'still' });

  useEffect(() => {
    const el = win.current, canvas = cvs.current;
    if (!el || !canvas) return;
    let disposed = false;
    let stopHook: (() => void) | null = null;
    let ro: ResizeObserver | null = null;
    let io: IntersectionObserver | null = null;
    let renderer: import('@/lib/armory/renderer').ArmoryRenderer | null = null;
    const root = document.documentElement;

    const start = async () => {
      if (disposed) return;
      if (!('WebGL2RenderingContext' in window)) {
        setStatus({ kind: 'fallback', why: 'no WebGL2' });
        return;
      }
      setStatus({ kind: 'loading' });
      try {
        const [{ ArmoryRenderer }, { assemble }, { buildBvh }] = await Promise.all([
          import('@/lib/armory/renderer'),
          import('@/lib/armory/assemble'),
          import('@/lib/armory/bvh'),
        ]);
        const scene = await assemble(weapons);
        const bvh = buildBvh(scene.soup);
        if (disposed) return;
        const r = new ArmoryRenderer(canvas);
        renderer = r;
        r.setScene(bvh, scene.materials);
        r.day = root.dataset.theme === 'light' ? 1 : 0;
        /* for re-rendering the posters: see public/armory/README.md */
        (window as Window & { armoryStill?: () => string }).armoryStill = () => r.still();

        /* the window's place on the page, in document coordinates */
        let box = { x: 0, y: 0, w: 1, h: 1 };
        const measure = () => {
          const b = el.getBoundingClientRect();
          box = { x: b.left, y: b.top + scrollY, w: b.width, h: b.height };
          r.resize(b.width, b.height, devicePixelRatio || 1);
        };
        measure();
        ro = new ResizeObserver(measure);
        ro.observe(el);

        let visible = true;
        io = new IntersectionObserver(([e]) => {
          visible = e.isIntersecting;
          if (visible) requestFrame();
        });
        io.observe(el);

        let shownAt = 0;
        let lastReport = 0;
        stopHook = addFrameHook((now) => {
          if (!visible || document.hidden) return false;
          /* the lamp, mapped into the scene: across the window is the width
             of the arch; beside and above it the lantern keeps travelling
             to the jambs and up toward the crown, and it never drops below
             the hilts, so it always has something to shine on */
          const u = (lamp.x - box.x) / box.w;
          const v = (lamp.y - (box.y - scrollY)) / box.h;
          const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
          r.light = lamp.movedAt ? [clamp(-0.85 + 1.7 * u, -0.95, 0.95), clamp(2.25 - 1.3 * v, 1.25, 2.3), -1.45] : POSTER_LIGHT;
          r.lightPower = lamp.intensity;
          r.view = viewRef.current;
          const worked = r.frame(now);
          if (worked && r.spp >= 8 && !shownAt) {
            shownAt = now;
            setLive(true);
          }
          if (now - lastReport > 250 || (!worked && lastReport)) {
            lastReport = worked ? now : 0;
            setStatus({ kind: 'live', tris: r.triCount, spp: r.spp, done: r.converged, missing: scene.failed.length });
          }
          return worked;
        });

        canvas.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          stopHook?.();
          setLive(false);
          setStatus({ kind: 'fallback', why: 'the GPU context was lost' });
        });
      } catch (e) {
        console.warn('[armory] staying with the still image:', e);
        setStatus({ kind: 'fallback', why: 'this browser cannot run the live render' });
      }
    };

    const onTheme = () => {
      if (!renderer) return;
      renderer.day = root.dataset.theme === 'light' ? 1 : 0;
      renderer.reset();
      requestFrame();
    };
    addEventListener('themechange', onTheme);

    /* after the page has loaded and gone quiet: the poster carries the fold
       until then */
    let idle = 0;
    const kick = () => {
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      if (ric) idle = ric(() => void start(), { timeout: 1500 });
      else idle = window.setTimeout(() => void start(), 300);
    };
    if (document.readyState === 'complete') kick();
    else addEventListener('load', kick, { once: true });

    return () => {
      disposed = true;
      clearTimeout(idle);
      removeEventListener('load', kick);
      removeEventListener('themechange', onTheme);
      stopHook?.();
      ro?.disconnect();
      io?.disconnect();
      renderer?.dispose();
    };
  }, []);

  const choose = (v: View) => {
    viewRef.current = v;
    setView(v);
    requestFrame();
  };

  const line = (() => {
    switch (status.kind) {
      case 'still':
        return 'A still render of the armory';
      case 'loading':
        return 'Lighting the lantern';
      case 'fallback':
        return `A still render of the armory: ${status.why}`;
      case 'live':
        return `Raytraced live · ${status.tris.toLocaleString('en')} triangles · ${status.spp} ${status.spp === 1 ? 'sample' : 'samples'}${status.done ? ', converged' : ''}${status.missing ? ` · ${status.missing} model${status.missing === 1 ? '' : 's'} failed to load` : ''}`;
    }
  })();

  return (
    <figure className="armory">
      <div className={`armory-window${live ? ' is-live' : ''}`} ref={win}>
        <svg className="armory-defs" aria-hidden="true" width="0" height="0">
          <clipPath id="armory-arch" clipPathUnits="objectBoundingBox">
            <path d={ARCH} transform="scale(0.0025 0.002)" />
          </clipPath>
        </svg>
        <div className="armory-glass">
          <img className="armory-poster armory-poster-night" src={`${BASE}/armory/poster-night.svg`} alt="" width={480} height={600} decoding="async" />
          <img className="armory-poster armory-poster-day" src={`${BASE}/armory/poster-day.svg`} alt="" width={480} height={600} decoding="async" />
          <canvas ref={cvs} className="armory-canvas" aria-hidden="true" />
        </div>
      </div>
      <figcaption className="armory-caption">
        <span className="armory-status" aria-live="off">
          {line}
        </span>
        {live ? (
          <span className="armory-views" role="group" aria-label="Render pass">
            {VIEWS.map((v) => (
              <button key={v.id} type="button" className="armory-view" aria-pressed={view === v.id} onClick={() => choose(v.id)}>
                {v.label}
              </button>
            ))}
          </span>
        ) : null}
      </figcaption>
    </figure>
  );
}
