'use client';

import { useEffect } from 'react';
import { lamp as lampState, runFrameHooks, setWaker } from '@/lib/lamp';

/* The archive after hours. One requestAnimationFrame loop drives everything
   that follows the visitor:

   - the lamp: a pool of light behind the records that trails the pointer
     with a little weight, and sways like a hanging bulb once the pointer
     rests (or always, on touch screens);
   - descent: the lamp weakens as you read further down the catalogue;
   - the masthead card's lean and sheen (all themes);
   - frame hooks (lib/lamp.ts): the armory's raytracer renders inside this
     loop, lit by the same lamp, which is tracked in both themes.

   Timers, not the loop, handle the rare events: the bulb flickers now and
   then, and on wide screens something watches from the margin until the
   light reaches it. Everything here sits behind the text (.room is at
   z-index -1), so no effect ever lowers the contrast of anything readable.

   Only transform and opacity are written. The loop sleeps when nothing is
   moving, and in the light theme it only runs while the card is settling. */

const LAMP_K = 6.5; /* lamp follow stiffness: higher is snappier */
const TILT_IN_K = 14;
const TILT_OUT_K = 6;
const IDLE_MS = 3200; /* pointer rest before the bulb starts to sway */
const EYES_FIRST_MS = 14000;
const EYES_GAP_MS = 26000;

const ease = (k: number, dt: number) => 1 - Math.exp(-k * dt);
const rand = (a: number, b: number) => a + Math.random() * (b - a);

export default function Room() {
  useEffect(() => {
    const root = document.documentElement;
    const lamp = document.querySelector<HTMLElement>('.lamp');
    const eyes = document.querySelector<HTMLElement>('.room .eyes');
    const tilt = document.querySelector<HTMLElement>('.mast-tilt');
    const sheenWrap = document.querySelector<HTMLElement>('.mast-card-sheen');
    const sheen = document.querySelector<HTMLElement>('.sheen-dot');

    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = matchMedia('(pointer: fine)').matches;
    const isDark = () => root.dataset.theme !== 'light';

    let W = innerWidth;
    let H = innerHeight;
    /* the lamp is a 256px texture scaled to the screen; lampR is its drawn
       radius, LAMP_HALF the offset that centres it */
    const LAMP_HALF = 128;
    let lampR = 0;
    let lampScale = '';
    const sizeLamp = () => {
      const d = Math.min(1150, Math.max(620, Math.max(W, H) * 0.82));
      lampR = d / 2;
      lampScale = ` scale(${(d / (LAMP_HALF * 2)).toFixed(3)})`;
      written.lx = NaN;
    };
    let maxScroll = Math.max(1, root.scrollHeight - H);

    /* the card's layout box in document coordinates, measured while it is flat */
    let card = { x: 0, y: 0, w: 0, h: 0 };
    const measureCard = () => {
      if (!tilt) return;
      const prev = tilt.style.transform;
      tilt.style.transform = 'none';
      const r = tilt.getBoundingClientRect();
      tilt.style.transform = prev;
      card = { x: r.left, y: r.top + scrollY, w: r.width, h: r.height };
    };

    const start = performance.now();
    const ptr = { x: W * 0.5, y: H * 0.3, at: start - IDLE_MS * 2, inside: false };
    const home = { x: W * 0.5, y: H * 0.3 };
    const lampAt = { x: home.x, y: home.y };
    const steady = { x: home.x, y: home.y };
    const tiltAt = { rx: 0, ry: 0, s: 0, px: 0.5, py: 0.5 };
    const written = { lx: NaN, ly: NaN, d: NaN, rx: NaN, ry: NaN, s: NaN };
    sizeLamp();

    /* eyes in the margin */
    const eye = { on: false, x: 0, y: 0, shownAt: 0, nextAt: start + EYES_FIRST_MS, blink: 0 };
    let eyesAnim: Animation | null = null;

    const showEyes = (now: number) => {
      if (!eyes || eye.on) return;
      const gutter = (W - 1024) / 2;
      if (gutter < 90) return;
      const left = Math.random() < 0.5;
      eye.x = left ? rand(24, gutter - 56) : W - rand(24, gutter - 56) - 22;
      eye.y = rand(H * 0.22, H * 0.78);
      if (Math.hypot(eye.x - lampAt.x, eye.y - lampAt.y) < lampR * 0.9) return;
      eye.on = true;
      eye.shownAt = now;
      eyes.style.transform = `translate3d(${eye.x}px, ${eye.y}px, 0)`;
      eyesAnim?.cancel();
      eyesAnim = eyes.animate([{ opacity: 0 }, { opacity: 0.85 }], { duration: 1600, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'forwards' });
      scheduleBlink();
    };
    const hideEyes = (now: number, fast: boolean) => {
      if (!eyes || !eye.on) return;
      eye.on = false;
      eye.nextAt = now + EYES_GAP_MS + rand(0, 14000);
      clearTimeout(eye.blink);
      const from = Number(getComputedStyle(eyes).opacity) || 0;
      eyesAnim?.cancel();
      eyesAnim = eyes.animate([{ opacity: from }, { opacity: 0 }], { duration: fast ? 120 : 900, easing: 'ease-out', fill: 'forwards' });
    };
    const scheduleBlink = () => {
      clearTimeout(eye.blink);
      eye.blink = window.setTimeout(() => {
        if (!eye.on || !eyes) return;
        for (const i of Array.from(eyes.children)) {
          (i as HTMLElement).animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(0.08)' }, { transform: 'scaleY(1)' }], { duration: 170, easing: 'ease-in-out' });
        }
        scheduleBlink();
      }, rand(1800, 4200));
    };

    const restOpacity = () => 1 - Math.min(1, scrollY / maxScroll) * 0.45;

    /* the bulb flickers now and then; a long flicker can bring the eyes out */
    let flickerTimer = 0;
    let flickerAnim: Animation | null = null;
    const flicker = () => {
      if (lamp && isDark() && !document.hidden) {
        const long = Math.random() < 0.3;
        const frames = long
          ? [1, 0.25, 0.9, 0.08, 0.08, 0.6, 0.15, 1]
          : [1, 0.45, 1, 0.7, 1];
        /* scaled to the lamp's resting brightness, so it ends where it rests */
        const rest = restOpacity();
        flickerAnim = lamp.animate(frames.map((f) => ({ opacity: f * rest })), { duration: long ? 1150 : 340, easing: 'linear' });
        if (long) setTimeout(() => showEyes(performance.now()), 260);
      }
      flickerTimer = window.setTimeout(flicker, rand(9000, 23000));
    };

    /* the lamp coming on: on load and when the lights go out */
    const lampOn = (delay: number) => {
      const rest = restOpacity();
      lamp?.animate(
        [
          { opacity: 0 },
          { opacity: 0.7 * rest, offset: 0.25 },
          { opacity: 0.1 * rest, offset: 0.4 },
          { opacity: 0.95 * rest, offset: 0.62 },
          { opacity: 0.5 * rest, offset: 0.72 },
          { opacity: rest },
        ],
        { duration: 900, delay, easing: 'linear', fill: 'backwards' },
      );
    };

    let raf = 0;
    let last = performance.now();
    const wake = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    function frame(now: number) {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const dark = isDark();
      let busy = false;

      /* the lamp is tracked in both themes (the armory is lit by it even in
         daylight); it is only drawn in the dark */
      {
        /* where the light wants to be */
        let tx = fine ? ptr.x : home.x;
        let ty = fine ? ptr.y : home.y;
        /* the armory's lantern follows the lamp without its idle sway: a
           swaying light would keep the raytracer from ever converging, and
           an idle page must not keep the GPU busy */
        const ea = reduced ? 1 : ease(LAMP_K, dt);
        steady.x += (tx - steady.x) * ea;
        steady.y += (ty - steady.y) * ea;
        if (Math.abs(tx - steady.x) > 0.2 || Math.abs(ty - steady.y) > 0.2) busy = true;
        if (!reduced && dark) {
          const idle = now - ptr.at;
          const amp = fine ? Math.min(1, Math.max(0, (idle - IDLE_MS) / 1800)) : 1;
          if (amp > 0) {
            const t = now / 1000;
            /* a bulb on a cord: a slow swing, a smaller bob at twice the rate */
            tx += Math.sin(t * 0.7) * Math.min(W * 0.07, 90) * amp;
            ty += Math.sin(t * 1.4 + 0.6) * Math.min(H * 0.012, 10) * amp;
            busy = true;
          }
          const a = ease(LAMP_K, dt);
          lampAt.x += (tx - lampAt.x) * a;
          lampAt.y += (ty - lampAt.y) * a;
          if (Math.abs(tx - lampAt.x) > 0.2 || Math.abs(ty - lampAt.y) > 0.2) busy = true;
        } else {
          lampAt.x = tx;
          lampAt.y = ty;
        }
        if (Math.abs(steady.x - lampState.x) > 0.5 || Math.abs(steady.y - lampState.y) > 0.5) lampState.movedAt = now;
        lampState.x = steady.x;
        lampState.y = steady.y;
        /* the bulb's flicker reaches the armory's lantern too */
        lampState.intensity =
          dark && lamp && flickerAnim?.playState === 'running' ? Number(getComputedStyle(lamp).opacity) / Math.max(0.05, restOpacity()) : 1;
      }

      if (dark && lamp) {
        const lx = Math.round((lampAt.x - LAMP_HALF) * 10) / 10;
        const ly = Math.round((lampAt.y - LAMP_HALF) * 10) / 10;
        if (lx !== written.lx || ly !== written.ly) {
          lamp.style.transform = `translate3d(${lx}px, ${ly}px, 0)${lampScale}`;
          written.lx = lx;
          written.ly = ly;
        }

        /* descent: the lamp weakens the further down you read (a flicker,
           while it runs, overrides this and hands back to it) */
        const d = Math.round(restOpacity() * 1000) / 1000;
        if (d !== written.d) {
          lamp.style.opacity = String(d);
          written.d = d;
        }

        /* eyes: never while the light is near them */
        if (!reduced && fine) {
          if (eye.on) {
            const near = Math.hypot(eye.x + 11 - lampAt.x, eye.y - lampAt.y) < lampR * 0.55;
            if (near) hideEyes(now, true);
            else if (now - eye.shownAt > 9000) hideEyes(now, false);
          } else if (now > eye.nextAt && now - ptr.at > 6000) {
            showEyes(now);
            if (!eye.on) eye.nextAt = now + 4000;
          }
        }
        /* the bulb sways once the pointer rests, so in the dark the loop stays
           awake; it writes one transform a frame and rAF stops in hidden tabs */
        if (!reduced) busy = true;
      }

      /* the masthead card leans toward the pointer */
      if (tilt && fine && !reduced) {
        const s = ptr.inside ? 1 : 0;
        const k = ptr.inside ? TILT_IN_K : TILT_OUT_K;
        const a = ease(k, dt);
        const tRy = ptr.inside ? (tiltAt.px - 0.5) * 5 : 0;
        const tRx = ptr.inside ? (0.5 - tiltAt.py) * 4 : 0;
        tiltAt.ry += (tRy - tiltAt.ry) * a;
        tiltAt.rx += (tRx - tiltAt.rx) * a;
        tiltAt.s += (s - tiltAt.s) * ease(ptr.inside ? 8 : 5, dt);
        const rx = Math.round(tiltAt.rx * 1000) / 1000;
        const ry = Math.round(tiltAt.ry * 1000) / 1000;
        if (rx !== written.rx || ry !== written.ry) {
          tilt.style.transform = rx || ry ? `perspective(1400px) rotateX(${rx}deg) rotateY(${ry}deg)` : '';
          written.rx = rx;
          written.ry = ry;
        }
        const so = Math.round(tiltAt.s * 1000) / 1000;
        if (sheenWrap && sheen) {
          if (so !== written.s) {
            sheenWrap.style.opacity = String(so);
            written.s = so;
          }
          if (so > 0) {
            sheen.style.transform = `translate3d(${tiltAt.px * card.w - 420}px, ${tiltAt.py * card.h - 420}px, 0)`;
          }
        }
        if (Math.abs(tRx - tiltAt.rx) > 0.005 || Math.abs(tRy - tiltAt.ry) > 0.005 || Math.abs(s - tiltAt.s) > 0.004) busy = true;
      }

      if (runFrameHooks(now)) busy = true;

      if (busy) {
        raf = requestAnimationFrame(frame);
      }
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      ptr.x = e.clientX;
      ptr.y = e.clientY;
      ptr.at = performance.now();
      const cx = e.clientX - card.x;
      const cy = e.clientY - (card.y - scrollY);
      ptr.inside = cx >= 0 && cy >= 0 && cx <= card.w && cy <= card.h;
      if (ptr.inside) {
        tiltAt.px = cx / card.w;
        tiltAt.py = cy / card.h;
      }
      wake();
    };
    const onLeave = (e: PointerEvent) => {
      if (e.relatedTarget) return;
      ptr.inside = false;
      ptr.at = performance.now() - IDLE_MS;
      wake();
    };
    /* on touch the lamp swings from wherever you last tapped */
    const onTap = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') return;
      home.x = e.clientX;
      home.y = Math.min(e.clientY, H * 0.7);
      wake();
    };
    const onScroll = () => {
      if (ptr.inside) {
        const cy = ptr.y - (card.y - scrollY);
        if (cy < 0 || cy > card.h) ptr.inside = false;
      }
      wake();
    };
    const onResize = () => {
      W = innerWidth;
      H = innerHeight;
      sizeLamp();
      maxScroll = Math.max(1, root.scrollHeight - H);
      if (!fine) {
        home.x = W * 0.5;
        home.y = H * 0.3;
      }
      measureCard();
      wake();
    };
    const onTheme = () => {
      if (!isDark()) hideEyes(performance.now(), true);
      else if (!reduced) lampOn(420);
      written.lx = NaN;
      wake();
    };

    measureCard();
    /* re-measure once the card has been filed (its load animation moves it) */
    const settle = window.setTimeout(onResize, 1000);
    const ro = new ResizeObserver(() => {
      maxScroll = Math.max(1, root.scrollHeight - H);
    });
    ro.observe(document.body);

    if (!reduced && isDark() && root.classList.contains('motion')) lampOn(150);
    if (!reduced) flickerTimer = window.setTimeout(flicker, rand(10000, 18000));

    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('pointerout', onLeave, { passive: true });
    addEventListener('pointerdown', onTap, { passive: true });
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onResize);
    addEventListener('themechange', onTheme);
    document.addEventListener('visibilitychange', wake);
    setWaker(wake);
    lampState.x = lampAt.x;
    lampState.y = lampAt.y;
    wake();

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(flickerTimer);
      clearTimeout(settle);
      clearTimeout(eye.blink);
      ro.disconnect();
      removeEventListener('pointermove', onMove);
      removeEventListener('pointerout', onLeave);
      removeEventListener('pointerdown', onTap);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onResize);
      removeEventListener('themechange', onTheme);
      document.removeEventListener('visibilitychange', wake);
      setWaker(null);
    };
  }, []);
  return null;
}
