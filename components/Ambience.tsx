'use client';

import { useEffect, useRef, useState } from 'react';

/* The crypt's sound, off until the visitor asks for it. Everything is
   synthesised with Web Audio, so there is nothing to download:

   - room tone: brown noise under a low-pass, breathing slowly;
   - draught: a faint band of noise that rises and falls;
   - drips: short falling tones every few seconds, panned, with a stone echo;
   - the chain: now and then a creak and two or three iron clinks.

   It never starts on its own and is not remembered between visits. It goes
   quiet when the tab is hidden and resumes when it comes back. */

type Rig = { ctx: AudioContext; master: GainNode; timers: number[] };

const rand = (a: number, b: number) => a + Math.random() * (b - a);

function noiseBuffer(ctx: AudioContext, seconds: number, brown: boolean) {
  const len = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (brown) {
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.5;
    } else d[i] = w;
  }
  return buf;
}

function build(): Rig {
  const ctx = new AudioContext();
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  const timers: number[] = [];

  /* a stone echo shared by everything that happens in the room */
  const echoIn = ctx.createGain();
  const delay = ctx.createDelay(1);
  delay.delayTime.value = 0.19;
  const fb = ctx.createGain();
  fb.gain.value = 0.33;
  const damp = ctx.createBiquadFilter();
  damp.type = 'lowpass';
  damp.frequency.value = 2400;
  echoIn.connect(delay).connect(damp).connect(fb).connect(delay);
  const wet = ctx.createGain();
  wet.gain.value = 0.5;
  damp.connect(wet).connect(master);
  echoIn.connect(master);

  /* room tone */
  const brown = ctx.createBufferSource();
  brown.buffer = noiseBuffer(ctx, 4, true);
  brown.loop = true;
  const low = ctx.createBiquadFilter();
  low.type = 'lowpass';
  low.frequency.value = 170;
  const tone = ctx.createGain();
  tone.gain.value = 0.16;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.06;
  const lfoAmt = ctx.createGain();
  lfoAmt.gain.value = 0.05;
  lfo.connect(lfoAmt).connect(tone.gain);
  brown.connect(low).connect(tone).connect(master);

  /* draught */
  const white = ctx.createBufferSource();
  white.buffer = noiseBuffer(ctx, 3, false);
  white.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.frequency.value = 460;
  band.Q.value = 0.8;
  const draught = ctx.createGain();
  draught.gain.value = 0.012;
  const lfo2 = ctx.createOscillator();
  lfo2.frequency.value = 0.031;
  const lfo2Amt = ctx.createGain();
  lfo2Amt.gain.value = 0.009;
  lfo2.connect(lfo2Amt).connect(draught.gain);
  white.connect(band).connect(draught).connect(master);

  brown.start();
  white.start();
  lfo.start();
  lfo2.start();

  const drip = () => {
    const t = ctx.currentTime + 0.02;
    const o = ctx.createOscillator();
    o.type = 'sine';
    const f = rand(1300, 2300);
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 0.32, t + 0.07);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(rand(0.05, 0.11), t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
    const pan = ctx.createStereoPanner();
    pan.pan.value = rand(-0.8, 0.8);
    o.connect(g).connect(pan).connect(echoIn);
    o.start(t);
    o.stop(t + 0.3);
    timers.push(window.setTimeout(drip, rand(2600, 8500)));
  };

  const chain = () => {
    const t = ctx.currentTime + 0.05;
    /* the creak: noise through a narrow band that slides upward */
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer(ctx, 1, false);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 14;
    bp.frequency.setValueAtTime(520, t);
    bp.frequency.linearRampToValueAtTime(880, t + 0.65);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.06, t + 0.12);
    g.gain.linearRampToValueAtTime(0.0001, t + 0.7);
    const pan = ctx.createStereoPanner();
    pan.pan.value = rand(-0.4, 0.4);
    src.connect(bp).connect(g).connect(pan).connect(echoIn);
    src.start(t);
    src.stop(t + 0.75);
    /* the clinks */
    const n = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < n; i++) {
      const at = t + 0.55 + i * rand(0.09, 0.16);
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.value = rand(2100, 2900);
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(0.0001, at);
      cg.gain.exponentialRampToValueAtTime(0.035, at + 0.003);
      cg.gain.exponentialRampToValueAtTime(0.0001, at + 0.11);
      o.connect(cg).connect(pan);
      o.start(at);
      o.stop(at + 0.13);
    }
    timers.push(window.setTimeout(chain, rand(18000, 40000)));
  };

  timers.push(window.setTimeout(drip, 1400));
  timers.push(window.setTimeout(chain, rand(7000, 14000)));
  return { ctx, master, timers };
}

export default function Ambience({ className = '' }: { className?: string }) {
  const [on, setOn] = useState(false);
  const rig = useRef<Rig | null>(null);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported('AudioContext' in window);
    const onVis = () => {
      const r = rig.current;
      if (!r) return;
      if (document.hidden) void r.ctx.suspend();
      else if (r.master.gain.value > 0) void r.ctx.resume();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      const r = rig.current;
      if (r) {
        r.timers.forEach(clearTimeout);
        void r.ctx.close();
      }
    };
  }, []);

  const toggle = () => {
    const next = !on;
    setOn(next);
    if (next) {
      if (!rig.current) rig.current = build();
      const r = rig.current;
      void r.ctx.resume();
      r.master.gain.cancelScheduledValues(r.ctx.currentTime);
      r.master.gain.setTargetAtTime(0.55, r.ctx.currentTime, 0.6);
    } else if (rig.current) {
      const r = rig.current;
      r.master.gain.cancelScheduledValues(r.ctx.currentTime);
      r.master.gain.setTargetAtTime(0, r.ctx.currentTime, 0.18);
      window.setTimeout(() => {
        if (r.master.gain.value < 0.01) void r.ctx.suspend();
      }, 900);
    }
  };

  if (!supported) return null;
  return (
    <button
      type="button"
      className={`sound-toggle ${className}`.trim()}
      aria-pressed={on}
      aria-label={on ? "Silence the crypt's sound" : "Play the crypt's sound"}
      title={on ? 'Sound on' : 'Sound off'}
      onClick={toggle}
    >
      <svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3.5 8h2.8L10 4.8v10.4L6.3 12H3.5z" />
        <g className="sw">
          <path d="M13 7.3a3.6 3.6 0 0 1 0 5.4" />
          <path d="M15.4 5.2a6.7 6.7 0 0 1 0 9.6" />
        </g>
        <g className="sx">
          <path d="M13.2 7.8l4 4.4M17.2 7.8l-4 4.4" />
        </g>
      </svg>
    </button>
  );
}
