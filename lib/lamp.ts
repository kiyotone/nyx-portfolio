/* The lamp, shared. Room.tsx owns the page's only continuous animation loop:
   it moves the lamp and publishes where it is and how bright it burns here.
   Anything else that needs a frame (the armory's raytracer) registers a hook
   that Room calls from inside that same loop. A hook returns true while it
   still has work, which keeps the loop awake; requestFrame() wakes a sleeping
   loop. */

export type FrameHook = (now: number) => boolean;

export const lamp = {
  /* the lamp's centre in viewport pixels */
  x: 0,
  y: 0,
  /* 1 at rest; dips while the bulb flickers; already includes descent */
  intensity: 1,
  /* last time the lamp moved more than a pixel (performance.now()) */
  movedAt: 0,
};

const hooks = new Set<FrameHook>();
let waker: (() => void) | null = null;

export const addFrameHook = (hook: FrameHook) => {
  hooks.add(hook);
  waker?.();
  return () => {
    hooks.delete(hook);
  };
};

export const runFrameHooks = (now: number) => {
  let busy = false;
  hooks.forEach((h) => {
    if (h(now)) busy = true;
  });
  return busy;
};

export const setWaker = (wake: (() => void) | null) => {
  waker = wake;
};

export const requestFrame = () => waker?.();
