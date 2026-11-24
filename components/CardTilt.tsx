'use client';

import { useEffect } from 'react';

/* The masthead card leans toward the pointer, the way a card does when you
   pick it out of the drawer, with a soft sheen where the light hits. Only for
   a fine pointer and without a reduced-motion preference. */
export default function CardTilt() {
  useEffect(() => {
    const card = document.querySelector<HTMLElement>('.mast-tilt');
    if (!card) return;
    if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        card.style.setProperty('--ry', `${(px - 0.5) * 5}deg`);
        card.style.setProperty('--rx', `${(0.5 - py) * 4}deg`);
        card.style.setProperty('--mx', `${px * 100}%`);
        card.style.setProperty('--my', `${py * 100}%`);
      });
    };
    const enter = () => card.classList.add('is-tilting');
    const leave = () => {
      cancelAnimationFrame(frame);
      card.classList.remove('is-tilting');
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    };
    card.addEventListener('pointerenter', enter);
    card.addEventListener('pointermove', move);
    card.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(frame);
      card.removeEventListener('pointerenter', enter);
      card.removeEventListener('pointermove', move);
      card.removeEventListener('pointerleave', leave);
    };
  }, []);
  return null;
}
