/* Triangle soup for the armory. Every triangle carries its own three
   positions, three normals and a material id, which is what the BVH and the
   shader want; nothing here is indexed or shared. All the placeholder
   weapons and the room's carved stone are built from these few shapes. */

export type Vec3 = [number, number, number];
export type Mat3 = [Vec3, Vec3, Vec3]; /* columns: x axis, y axis, z axis */

export class Soup {
  pos: number[] = [];
  nrm: number[] = [];
  mat: number[] = [];

  get count() {
    return this.mat.length;
  }

  tri(a: Vec3, b: Vec3, c: Vec3, m: number, na?: Vec3, nb?: Vec3, nc?: Vec3) {
    const fn = normalize(cross(sub(b, a), sub(c, a)));
    if (!Number.isFinite(fn[0])) return; /* degenerate */
    this.pos.push(...a, ...b, ...c);
    this.nrm.push(...(na ?? fn), ...(nb ?? fn), ...(nc ?? fn));
    this.mat.push(m);
  }

  quad(a: Vec3, b: Vec3, c: Vec3, d: Vec3, m: number) {
    this.tri(a, b, c, m);
    this.tri(a, c, d, m);
  }

  /* a loop, not push(...spread): a large model would overflow the argument limit */
  append(o: Soup) {
    for (let i = 0; i < o.pos.length; i++) this.pos.push(o.pos[i]);
    for (let i = 0; i < o.nrm.length; i++) this.nrm.push(o.nrm[i]);
    for (let i = 0; i < o.mat.length; i++) this.mat.push(o.mat[i]);
  }
}

/* ---------- vector helpers ---------- */
export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const len = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);
export const normalize = (a: Vec3): Vec3 => {
  const l = len(a);
  return l > 1e-12 ? [a[0] / l, a[1] / l, a[2] / l] : [NaN, NaN, NaN];
};

/* rotation from Euler angles in degrees, applied X then Y then Z */
export const euler = (dx: number, dy: number, dz: number): Mat3 => {
  const [x, y, z] = [dx, dy, dz].map((d) => (d * Math.PI) / 180);
  const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z);
  /* R = Rz * Ry * Rx, stored by columns */
  return [
    [cy * cz, cy * sz, -sy],
    [sx * sy * cz - cx * sz, sx * sy * sz + cx * cz, sx * cy],
    [cx * sy * cz + sx * sz, cx * sy * sz - sx * cz, cx * cy],
  ];
};
export const IDENTITY: Mat3 = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];
/* a then b: the rotation that applies b first, then a */
export const compose = (a: Mat3, b: Mat3): Mat3 => [rot(a, b[0]), rot(a, b[1]), rot(a, b[2])];
export const rot = (m: Mat3, v: Vec3): Vec3 => [
  m[0][0] * v[0] + m[1][0] * v[1] + m[2][0] * v[2],
  m[0][1] * v[0] + m[1][1] * v[1] + m[2][1] * v[2],
  m[0][2] * v[0] + m[1][2] * v[1] + m[2][2] * v[2],
];

/* a placement: rotate, scale, then move */
export type Place = { at: Vec3; r?: Mat3; s?: number };
const put = (p: Place, v: Vec3): Vec3 => add(p.at, rot(p.r ?? IDENTITY, mul(v, p.s ?? 1)));
const turn = (p: Place, n: Vec3): Vec3 => normalize(rot(p.r ?? IDENTITY, n));

/* ---------- shapes ---------- */

/* an axis-aligned box (before placement), flat faces */
export function box(out: Soup, p: Place, size: Vec3, m: number) {
  const [hx, hy, hz] = mul(size, 0.5);
  const v = (x: number, y: number, z: number) => put(p, [x * hx, y * hy, z * hz]);
  const c = [v(-1, -1, -1), v(1, -1, -1), v(1, 1, -1), v(-1, 1, -1), v(-1, -1, 1), v(1, -1, 1), v(1, 1, 1), v(-1, 1, 1)];
  out.quad(c[4], c[5], c[6], c[7], m); /* +z */
  out.quad(c[1], c[0], c[3], c[2], m); /* -z */
  out.quad(c[5], c[1], c[2], c[6], m); /* +x */
  out.quad(c[0], c[4], c[7], c[3], m); /* -x */
  out.quad(c[7], c[6], c[2], c[3], m); /* +y */
  out.quad(c[0], c[1], c[5], c[4], m); /* -y */
}

/* a tapered cylinder along local +y from y0 to y1, smooth sides */
export function cylinder(out: Soup, p: Place, y0: number, y1: number, r0: number, r1: number, seg: number, m: number, caps = true) {
  const ring = (y: number, r: number) =>
    Array.from({ length: seg }, (_, i) => {
      const a = (i / seg) * Math.PI * 2;
      return [Math.cos(a) * r, y, Math.sin(a) * r] as Vec3;
    });
  const A = ring(y0, r0), B = ring(y1, r1);
  const slope = (r0 - r1) / Math.max(1e-6, y1 - y0);
  for (let i = 0; i < seg; i++) {
    const j = (i + 1) % seg;
    const n = (k: number) => turn(p, normalize([Math.cos((k / seg) * Math.PI * 2), slope, Math.sin((k / seg) * Math.PI * 2)]));
    const a = put(p, A[i]), b = put(p, A[j]), c = put(p, B[j]), d = put(p, B[i]);
    out.tri(a, d, c, m, n(i), n(i), n(j));
    out.tri(a, c, b, m, n(i), n(j), n(j));
    if (caps) {
      out.tri(put(p, [0, y0, 0]), a, b, m);
      out.tri(put(p, [0, y1, 0]), c, d, m);
    }
  }
}

/* a low sphere, smooth */
export function sphere(out: Soup, p: Place, r: number, seg: number, m: number) {
  const pt = (i: number, j: number): Vec3 => {
    const th = (i / seg) * Math.PI, ph = (j / (seg * 2)) * Math.PI * 2;
    return [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
  };
  for (let i = 0; i < seg; i++)
    for (let j = 0; j < seg * 2; j++) {
      const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1);
      const P = (v: Vec3) => put(p, mul(v, r));
      const N = (v: Vec3) => turn(p, v);
      if (i > 0) out.tri(P(a), P(c), P(b), m, N(a), N(c), N(b));
      if (i < seg - 1) out.tri(P(a), P(d), P(c), m, N(a), N(d), N(c));
    }
}

/* A loft: closed cross-sections stacked along local +y and joined with flat
   faces, so bevels stay crisp. Each station gives a height and an x/z
   scale for the profile. Blades, grips and spikes are all lofts. */
export function loft(out: Soup, p: Place, profile: [number, number][], stations: [number, number, number][], m: number, capEnds = true) {
  const rings = stations.map(([y, sx, sz]) => profile.map(([x, z]) => put(p, [x * sx, y, z * sz])));
  const k = profile.length;
  for (let s = 0; s < rings.length - 1; s++)
    for (let i = 0; i < k; i++) {
      const j = (i + 1) % k;
      out.quad(rings[s][i], rings[s + 1][i], rings[s + 1][j], rings[s][j], m); /* outward for a CCW profile */
    }
  if (!capEnds) return;
  const cap = (ring: Vec3[], flip: boolean) => {
    const c = mul(ring.reduce((acc, v) => add(acc, v), [0, 0, 0] as Vec3), 1 / ring.length);
    for (let i = 0; i < k; i++) {
      const j = (i + 1) % k;
      if (flip) out.tri(c, ring[j], ring[i], m);
      else out.tri(c, ring[i], ring[j], m);
    }
  };
  cap(rings[0], false);
  cap(rings[rings.length - 1], true);
}

/* a flat plate cut from a polygon (local x/y), extruded along z with depth d */
export function plate(out: Soup, p: Place, poly: [number, number][], d: number, m: number, bevel = 0) {
  const tris = earClip(poly);
  const front = poly.map(([x, y]) => put(p, [x, y, d / 2]));
  const back = poly.map(([x, y]) => put(p, [x, y, -d / 2]));
  for (const [a, b, c] of tris) {
    out.tri(front[a], front[b], front[c], m);
    out.tri(back[a], back[c], back[b], m);
  }
  /* edges: an optional sharpened edge pulls the rim to a ridge */
  const n = poly.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    if (bevel > 0) {
      const mid = (k: number) => {
        const [x, y] = poly[k];
        const cx = poly.reduce((s, q) => s + q[0], 0) / n, cy = poly.reduce((s, q) => s + q[1], 0) / n;
        const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy) || 1;
        return put(p, [x + (dx / l) * bevel, y + (dy / l) * bevel, 0]);
      };
      out.tri(front[i], mid(i), mid(j), m);
      out.tri(front[i], mid(j), front[j], m);
      out.tri(back[i], back[j], mid(j), m);
      out.tri(back[i], mid(j), mid(i), m);
    } else out.quad(front[i], back[i], back[j], front[j], m);
  }
}

/* ear clipping for a simple polygon; winding is normalised to CCW */
export function earClip(poly: [number, number][]): [number, number, number][] {
  const area = poly.reduce((s, [x, y], i) => {
    const [x2, y2] = poly[(i + 1) % poly.length];
    return s + x * y2 - x2 * y;
  }, 0);
  const idx = poly.map((_, i) => i);
  if (area < 0) idx.reverse();
  const out: [number, number, number][] = [];
  const cr = (a: number[], b: number[], c: number[]) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const inside = (p: number[], a: number[], b: number[], c: number[]) => cr(a, b, p) >= 0 && cr(b, c, p) >= 0 && cr(c, a, p) >= 0;
  let guard = 0;
  while (idx.length > 3 && guard++ < 10000) {
    let clipped = false;
    for (let i = 0; i < idx.length; i++) {
      const ia = idx[(i + idx.length - 1) % idx.length], ib = idx[i], ic = idx[(i + 1) % idx.length];
      const a = poly[ia], b = poly[ib], c = poly[ic];
      if (cr(a, b, c) <= 1e-12) continue;
      if (idx.some((k) => k !== ia && k !== ib && k !== ic && inside(poly[k], a, b, c))) continue;
      out.push([ia, ib, ic]);
      idx.splice(i, 1);
      clipped = true;
      break;
    }
    if (!clipped) break;
  }
  if (idx.length === 3) out.push([idx[0], idx[1], idx[2]]);
  return out;
}
