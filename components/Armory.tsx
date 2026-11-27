'use client';

import { useEffect, useRef, useState } from 'react';
import { lamp, addFrameHook, requestFrame } from '@/lib/lamp';
import { weapons } from '@/content/armory';
import type { View } from '@/lib/armory/renderer';
import type { Vec3 } from '@/lib/armory/geometry';

/* The armory: the crypt wall behind the masthead, raytraced live. It has no
   frame. Its edges dissolve into the page's own stone, so the room reads as
   the wall the name is cut into, with a rack of weapons further along it.

   The lantern stays where it hangs until you move it: grab it and drag (or
   focus it and use the arrow keys). Let go and it swings a little on its
   chain before settling; once it rests the render converges and stops.
   The page's bulb flicker still reaches it.

   A still render of the same scene (the poster) shows first, and without
   JavaScript or WebGL2 it simply stays. The live renderer starts after the
   page has loaded, fades in once it has a few samples, and renders only
   while it is on screen. */

/* where the lantern hangs at first, and in the poster: the live render
   starts from exactly this, so the still hands over to it seamlessly */
export const POSTER_LIGHT: Vec3 = [0.05, 1.72, -1.45];
const LANTERN_Z = POSTER_LIGHT[2];
/* how far it can be carried: along the rack, from hip height to under the vault */
const BOUNDS = { x: [-1.25, 1.3], y: [0.95, 2.45] } as const;

/* GitHub Pages project sites serve under a base path */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '';

const VIEWS: { id: View; label: string }[] = [
  { id: 0, label: 'Lit' },
  { id: 1, label: 'Normals' },
  { id: 2, label: 'Depth' },
  { id: 3, label: 'BVH cost' },
];

type Status = { kind: 'still' } | { kind: 'loading' } | { kind: 'live'; tris: number; spp: number; done: boolean; missing: number } | { kind: 'fallback'; why: string };

/* what the pointer and keyboard handlers need from the running renderer */
type Carry = {
  moveTo: (p: Vec3, swing?: number) => void;
  toScene: (clientX: number, clientY: number) => Vec3;
  rest: () => Vec3;
};

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

export default function Armory() {
  const win = useRef<HTMLDivElement>(null);
  const cvs = useRef<HTMLCanvasElement>(null);
  const handle = useRef<HTMLButtonElement>(null);
  const viewRef = useRef<View>(0);
  const carry = useRef<Carry | null>(null);
  const [view, setView] = useState<View>(0);
  const [live, setLive] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [moved, setMoved] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: 'still' });

  useEffect(() => {
    const el = win.current, canvas = cvs.current, grip = handle.current;
    if (!el || !canvas || !grip) return;
    let disposed = false;
    let stopHook: (() => void) | null = null;
    let ro: ResizeObserver | null = null;
    let io: IntersectionObserver | null = null;
    let renderer: import('@/lib/armory/renderer').ArmoryRenderer | null = null;
    const root = document.documentElement;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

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
        r.light = [...POSTER_LIGHT];
        /* for re-rendering the posters: see public/armory/README.md */
        (window as Window & { armoryStill?: () => string }).armoryStill = () => r.still();

        /* the lantern: where it rests, and a damped swing after a drag */
        const rest: Vec3 = [...POSTER_LIGHT];
        let swing = { amp: 0, at: 0 };
        const place = () => {
          const [x, y] = r.project(r.light);
          grip.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        };
        carry.current = {
          moveTo: (p, sw = 0) => {
            rest[0] = clamp(p[0], BOUNDS.x[0], BOUNDS.x[1]);
            rest[1] = clamp(p[1], BOUNDS.y[0], BOUNDS.y[1]);
            swing = { amp: reduced ? 0 : clamp(sw, -0.14, 0.14), at: performance.now() };
            r.light = [...rest];
            place();
            requestFrame();
          },
          toScene: (cx, cy) => {
            const b = el.getBoundingClientRect();
            return r.unproject(cx - b.left, cy - b.top, LANTERN_Z);
          },
          rest: () => [...rest],
        };

        const measure = () => {
          const b = el.getBoundingClientRect();
          r.resize(b.width, b.height, devicePixelRatio || 1);
          place();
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
          /* a pendulum: the lantern swings along the rack and lifts a little
             at either end, dying away over about two seconds */
          let swinging = false;
          if (swing.amp) {
            const t = (now - swing.at) / 1000;
            const a = swing.amp * Math.exp(-t / 0.55);
            if (Math.abs(a) < 0.002) swing.amp = 0;
            else {
              const s = Math.sin(t * 5.4);
              r.light = [rest[0] + a * s, rest[1] + Math.abs(a * s) * 0.18, LANTERN_Z];
              place();
              swinging = true;
            }
          }
          if (!swinging && (r.light[0] !== rest[0] || r.light[1] !== rest[1])) {
            r.light = [...rest];
            place();
          }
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
          return worked || swinging;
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

    /* after the page has loaded and gone quiet: the poster carries the fold until then */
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
      carry.current = null;
    };
  }, []);

  /* ---------- carrying the lantern ---------- */
  const drag = useRef<{ id: number; lastX: number; vx: number; t: number } | null>(null);
  const onDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!carry.current) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, lastX: e.clientX, vx: 0, t: performance.now() };
    setDragging(true);
  };
  const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current, c = carry.current;
    if (!d || !c || d.id !== e.pointerId) return;
    const now = performance.now();
    d.vx = d.vx * 0.6 + ((e.clientX - d.lastX) / Math.max(1, now - d.t)) * 0.4;
    d.lastX = e.clientX;
    d.t = now;
    c.moveTo(c.toScene(e.clientX, e.clientY));
    if (!moved) setMoved(true);
  };
  const onUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current, c = carry.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setDragging(false);
    /* the faster you let go, the wider it swings, back against the throw
       as a hanging weight does */
    if (c) c.moveTo(c.rest(), -d.vx * 0.09);
  };
  const onKey = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const step = e.shiftKey ? 0.15 : 0.05;
    const dir = ({ ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] } as Record<string, [number, number]>)[e.key];
    const c = carry.current;
    if (!dir || !c) return;
    e.preventDefault();
    const at = c.rest();
    c.moveTo([at[0] + dir[0], at[1] + dir[1], LANTERN_Z]);
    if (!moved) setMoved(true);
  };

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
    <figure className={`armory${live ? ' is-live' : ''}${dragging ? ' is-dragging' : ''}${moved ? ' was-moved' : ''}`}>
      <div className="armory-window" ref={win}>
        <img className="armory-poster armory-poster-night" src={`${BASE}/armory/poster-night.svg`} alt="" width={720} height={640} decoding="async" />
        <img className="armory-poster armory-poster-day" src={`${BASE}/armory/poster-day.svg`} alt="" width={720} height={640} decoding="async" />
        <canvas ref={cvs} className="armory-canvas" aria-hidden="true" />
        <button
          ref={handle}
          type="button"
          className="lantern-grip"
          aria-label="The lantern. Drag it, or use the arrow keys, to carry the light along the rack."
          title="Drag the lantern"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onKeyDown={onKey}
          hidden={!live}
        />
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
