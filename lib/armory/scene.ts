import { Soup, box, cylinder, sphere, loft, plate, euler, compose, IDENTITY, type Vec3, type Place } from './geometry';

/* The armory: a stone crypt wall with a pointed-arch recess, a rack of oak
   and iron, and on it whatever weapons the manifest names. Until real models
   are dropped in, original placeholder weapons hang there: a cursed
   greatsword point-down, two crossed daggers and a halberd.

   Units are metres. The back wall is the plane z = -2.05 and the floor is
   y = 0; both are drawn analytically in the shader (carved ashlar and
   flagstones), so they cost nothing in the BVH. */

/* ---------- materials ---------- */
/* albedo rgb, roughness, metalness, emission */
export type Material = { albedo: Vec3; rough: number; metal: number; emit?: number };

export const MATERIALS = {
  steel: { albedo: [0.92, 0.92, 0.95], rough: 0.3, metal: 1 },
  darksteel: { albedo: [0.6, 0.6, 0.65], rough: 0.33, metal: 1 },
  rust: { albedo: [0.15, 0.105, 0.085], rough: 0.6, metal: 0.5 },
  iron: { albedo: [0.2, 0.2, 0.22], rough: 0.55, metal: 0.85 },
  brass: { albedo: [0.62, 0.5, 0.32], rough: 0.34, metal: 1 },
  oak: { albedo: [0.075, 0.05, 0.036], rough: 0.7, metal: 0 },
  leather: { albedo: [0.07, 0.035, 0.03], rough: 0.8, metal: 0 },
  stone: { albedo: [0.12, 0.118, 0.13], rough: 0.88, metal: 0 },
  bone: { albedo: [0.62, 0.58, 0.5], rough: 0.6, metal: 0 },
} satisfies Record<string, Material>;

export type MaterialName = keyof typeof MATERIALS;
export const MATERIAL_LIST = Object.keys(MATERIALS) as MaterialName[];
export const matId = (n: MaterialName) => MATERIAL_LIST.indexOf(n);

/* where things go (used by the manifest's slot names). Each slot has a
   resting pose applied after a model is fitted: the centre blade leans
   back against the rack with its point on the flagstones, which tilts its
   flat up toward the lantern so it can catch the light at all; a blade
   hung flat against the wall only ever mirrors the dark room. */
export const SLOTS = {
  center: { at: [0.02, 0, -1.22] as Vec3, pose: [-24, 14, 0] as Vec3 },
  left: { at: [-0.44, 1.12, -1.82] as Vec3, pose: [0, 0, 0] as Vec3 },
  right: { at: [0.47, 0.04, -1.84] as Vec3, pose: [0, 0, -2.5] as Vec3 },
};
export type SlotName = keyof typeof SLOTS;

/* ---------- the room's carved stone and the rack ---------- */
export function buildRoom(): Soup {
  const s = new Soup();
  const stone = matId('stone'), oak = matId('oak'), iron = matId('iron');

  /* The pointed arch that frames the window. It has the same proportions
     as the window's clip (a two-centred arch, each side an arc whose
     centre is the opposite springing point, springing at 31% of the
     height), so from the camera its voussoirs become the window's own
     stone surround. Jambs below the springing, voussoirs above. */
  const half = 1.17, spring = 0.74, wallZ = -2.05, depth = 0.2, thick = 0.24;
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const h = spring / 3;
      const w = i % 2 ? thick : thick + 0.07; /* alternating quoins */
      box(s, { at: [side * (half + w / 2 - 0.02), h * i + h / 2, wallZ + depth / 2] }, [w, h - 0.014, depth], stone);
    }
  }
  const span = half * 2, stones = 11;
  for (const side of [-1, 1]) {
    const cx = -side * half; /* centre on the opposite jamb */
    const a0 = side < 0 ? Math.PI : 0;
    const a1 = side < 0 ? Math.PI - Math.PI / 3 : Math.PI / 3;
    for (let i = 0; i < stones; i++) {
      const t0 = i / stones, t1 = (i + 1) / stones;
      const am = a0 + (a1 - a0) * ((t0 + t1) / 2);
      const r = span + thick / 2 - 0.02;
      const x = cx + Math.cos(am) * r, y = spring + Math.sin(am) * r;
      const arcLen = (Math.abs(a1 - a0) / stones) * r;
      const tangent = (am * 180) / Math.PI + 90;
      box(s, { at: [x, y, wallZ + depth / 2], r: euler(0, 0, tangent) }, [arcLen - 0.016, thick, depth], stone);
    }
  }
  /* a keystone at the crown */
  box(s, { at: [0, spring + Math.sin(Math.PI / 3) * span + 0.05, wallZ + depth / 2 + 0.02] }, [0.16, 0.3, depth + 0.04], stone);

  /* the rack: two oak posts, three rails, iron brackets and pegs */
  const rz = -1.91;
  for (const x of [-0.74, 0.74]) {
    box(s, { at: [x, 1.12, rz] }, [0.075, 1.86, 0.075], oak);
    for (const y of [0.34, 1.12, 1.9]) box(s, { at: [x, y, rz + 0.045] }, [0.1, 0.07, 0.02], iron);
  }
  for (const y of [0.52, 1.36, 1.98]) {
    box(s, { at: [0, y, rz + 0.01] }, [1.6, 0.06, 0.05], oak);
  }
  for (const x of [-0.56, -0.32, 0.2, 0.44]) cylinder(s, { at: [x, 1.36, rz + 0.04], r: euler(90, 0, 0) }, 0, 0.09, 0.012, 0.012, 6, iron);
  /* a low ledge of stone under the rack */
  box(s, { at: [0, 0.07, -1.9] }, [1.7, 0.14, 0.26], stone);
  return s;
}

/* ---------- placeholder weapons (original designs) ---------- */
const DIAMOND: [number, number][] = [
  [1, 0],
  [0.12, 1],
  [-1, 0],
  [-0.12, -1],
];
const HEX: [number, number][] = [
  [1, 0],
  [0.55, 1],
  [-0.55, 1],
  [-1, 0],
  [-0.55, -1],
  [0.55, -1],
];
const OCT: [number, number][] = Array.from({ length: 8 }, (_, i) => [Math.cos((i / 8) * Math.PI * 2), Math.sin((i / 8) * Math.PI * 2)] as [number, number]);

/* a greatsword hung point-down: long diamond blade with a fuller ridge,
   a drooping crossguard, a leather grip and a ringed pommel */
export function greatsword(p: Place): Soup {
  const s = new Soup();
  const st = matId('darksteel'), steel = matId('steel'), leather = matId('leather'), iron = matId('iron');
  const L = 1.28;
  const stations: [number, number, number][] = [
    [0, 0.0005, 0.0005],
    [0.05, 0.024, 0.007],
    [0.16, 0.034, 0.0095],
    [L * 0.55, 0.038, 0.011],
    [L - 0.05, 0.043, 0.012],
    [L, 0.045, 0.012],
  ];
  loft(s, p, HEX, stations, steel);
  /* ricasso and crossguard */
  const top = L;
  const R = p.r ?? IDENTITY;
  const at = (v: Vec3): Place => ({ at: addLocal(p, v), r: R });
  box(s, at([0, top + 0.03, 0]), [0.075, 0.06, 0.028], st);
  for (const side of [-1, 1]) {
    loft(s, { at: addLocal(p, [0, top + 0.07, 0]), r: compose(R, euler(0, 0, side * -97)) }, OCT, [
      [0.02, 0.016, 0.016],
      [0.12, 0.013, 0.013],
      [0.2, 0.017, 0.017],
      [0.215, 0.006, 0.006],
    ], st);
  }
  box(s, at([0, top + 0.075, 0]), [0.06, 0.03, 0.04], st);
  /* grip, wrapped */
  for (let i = 0; i < 7; i++) {
    cylinder(s, at([0, top + 0.09 + i * 0.03, 0]), 0, 0.028, 0.018, 0.016, 8, leather, i === 0 || i === 6);
  }
  /* pommel: a ring around a disc */
  sphere(s, at([0, top + 0.33, 0]), 0.032, 6, iron);
  cylinder(s, { at: addLocal(p, [0, top + 0.33, 0]), r: compose(R, euler(90, 0, 0)) }, -0.012, 0.012, 0.042, 0.042, 12, st);
  return s;
}

/* a curved dagger; mirrored for the pair */
export function dagger(p: Place, flip = 1): Soup {
  const s = new Soup();
  const blade = matId('steel'), guard = matId('brass'), grip = matId('oak');
  const poly: [number, number][] = [];
  const n = 10;
  /* a slightly hooked leaf blade drawn as a plate with a sharpened rim */
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const w = 0.028 * Math.sin(Math.PI * Math.min(1, t * 1.15)) + 0.004;
    poly.push([flip * (w + 0.012 * t * t), t * 0.3]);
  }
  for (let i = n; i >= 0; i--) {
    const t = i / n;
    const w = 0.022 * Math.sin(Math.PI * Math.min(1, t * 1.05)) + 0.004;
    poly.push([flip * (-w + 0.012 * t * t), t * 0.3]);
  }
  plate(s, p, poly, 0.004, blade, 0.003);
  const at = (v: Vec3): Place => ({ at: addLocal(p, v), r: p.r });
  box(s, at([0, -0.01, 0]), [0.11, 0.018, 0.02], guard);
  cylinder(s, at([0, -0.11, 0]), 0, 0.1, 0.012, 0.014, 8, grip);
  sphere(s, at([0, -0.122, 0]), 0.017, 5, guard);
  return s;
}

/* a halberd: tall oak shaft, axe blade, back hook and a top spike */
export function halberd(p: Place): Soup {
  const s = new Soup();
  const head = matId('rust'), shaft = matId('oak'), iron = matId('iron'), edge = matId('darksteel');
  const H = 2.22;
  cylinder(s, p, 0, H, 0.017, 0.016, 8, shaft);
  for (const y of [0.02, 1.0, 1.2]) cylinder(s, addPlace(p, [0, y, 0]), 0, 0.04, 0.021, 0.021, 8, iron);
  /* axe blade: a crescent edge facing +x */
  const blade: [number, number][] = [
    [0.02, 0.1],
    [0.12, 0.13],
    [0.24, 0.24],
    [0.28, 0.08],
    [0.29, -0.06],
    [0.25, -0.2],
    [0.13, -0.08],
    [0.02, -0.06],
  ];
  plate(s, addPlace(p, [0, 1.8, 0]), blade, 0.008, head, 0.004);
  /* steel edge strip */
  plate(s, addPlace(p, [0, 1.8, 0]), [[0.25, 0.24], [0.3, 0.08], [0.31, -0.06], [0.27, -0.2], [0.25, -0.18], [0.28, -0.06], [0.27, 0.08], [0.235, 0.22]], 0.004, edge);
  /* back hook */
  plate(s, addPlace(p, [0, 1.84, 0]), [[-0.02, 0.04], [-0.14, 0.02], [-0.19, -0.08], [-0.12, -0.02], [-0.02, -0.03]], 0.008, head, 0.003);
  /* top spike */
  loft(s, addPlace(p, [0, 1.9, 0]), DIAMOND, [
    [0, 0.02, 0.012],
    [0.06, 0.024, 0.012],
    [0.32, 0.0005, 0.0005],
  ], edge);
  return s;
}

function addLocal(p: Place, v: Vec3): Vec3 {
  const r = p.r ?? IDENTITY, sc = p.s ?? 1;
  return [
    p.at[0] + (r[0][0] * v[0] + r[1][0] * v[1] + r[2][0] * v[2]) * sc,
    p.at[1] + (r[0][1] * v[0] + r[1][1] * v[1] + r[2][1] * v[2]) * sc,
    p.at[2] + (r[0][2] * v[0] + r[1][2] * v[1] + r[2][2] * v[2]) * sc,
  ];
}
const addPlace = (p: Place, v: Vec3): Place => ({ at: addLocal(p, v), r: p.r, s: p.s });

export function placeholderArsenal(): Soup {
  const s = new Soup();
  s.append(greatsword({ at: SLOTS.center.at, r: euler(...SLOTS.center.pose) }));
  s.append(dagger({ at: [SLOTS.left.at[0] - 0.05, SLOTS.left.at[1], SLOTS.left.at[2]], r: euler(0, 0, 33) }, 1));
  s.append(dagger({ at: [SLOTS.left.at[0] + 0.05, SLOTS.left.at[1], SLOTS.left.at[2] + 0.012], r: euler(0, 0, -33) }, -1));
  s.append(halberd({ at: SLOTS.right.at, r: euler(...SLOTS.right.pose) }));
  return s;
}
