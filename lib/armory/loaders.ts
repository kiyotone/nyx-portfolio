import { Soup, euler, rot, IDENTITY, type Vec3 } from './geometry';
import type { Material } from './scene';

/* Loaders for the models you drop into public/armory/: binary glTF (.glb)
   and Wavefront OBJ (.obj). Both come out as triangle soup in the model's
   own space; fit() then scales and places that soup on a rack slot, so a
   model of any size or unit lands the right size.

   Supported: glTF 2.0 .glb with triangle primitives, float / normalised
   positions and normals, u8/u16/u32 indices, node hierarchies (TRS or
   matrix), and the base colour, metallic and roughness factors of each
   material. Not supported: textures (the factors are used instead), Draco or
   meshopt compression, morph targets, skins (the bind pose is used). */

export type AddMaterial = (m: Material) => number;
export type Raw = { soup: Soup };

/* ---------- glTF binary ---------- */
type Mat4 = number[]; /* column-major, 16 */
const ident4 = (): Mat4 => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const mul4 = (a: Mat4, b: Mat4): Mat4 => {
  const o = new Array(16).fill(0);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k];
  return o;
};
const trs = (t = [0, 0, 0], q = [0, 0, 0, 1], s = [1, 1, 1]): Mat4 => {
  const [x, y, z, w] = q;
  const r = [
    1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w),
    2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w),
    2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y),
  ];
  return [r[0] * s[0], r[1] * s[0], r[2] * s[0], 0, r[3] * s[1], r[4] * s[1], r[5] * s[1], 0, r[6] * s[2], r[7] * s[2], r[8] * s[2], 0, t[0], t[1], t[2], 1];
};
const xfP = (m: Mat4, v: Vec3): Vec3 => [m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12], m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13], m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14]];
/* normals go through the inverse transpose of the upper 3x3 */
const normalMatrix = (m: Mat4) => {
  const a = m[0], b = m[4], c = m[8], d = m[1], e = m[5], f = m[9], g = m[2], h = m[6], i = m[10];
  const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g;
  const det = a * A + b * B + c * C || 1;
  /* cofactor matrix / det = inverse transpose */
  return [A / det, B / det, C / det, -(b * i - c * h) / det, (a * i - c * g) / det, -(a * h - b * g) / det, (b * f - c * e) / det, -(a * f - c * d) / det, (a * e - b * d) / det];
};
const xfN = (n9: number[], v: Vec3): Vec3 => {
  const x = n9[0] * v[0] + n9[3] * v[1] + n9[6] * v[2];
  const y = n9[1] * v[0] + n9[4] * v[1] + n9[7] * v[2];
  const z = n9[2] * v[0] + n9[5] * v[1] + n9[8] * v[2];
  const l = Math.hypot(x, y, z) || 1;
  return [x / l, y / l, z / l];
};

type Gltf = {
  scene?: number;
  scenes?: { nodes: number[] }[];
  nodes?: { mesh?: number; children?: number[]; matrix?: number[]; translation?: number[]; rotation?: number[]; scale?: number[] }[];
  meshes?: { primitives: { attributes: Record<string, number>; indices?: number; material?: number; mode?: number }[] }[];
  accessors?: { bufferView?: number; byteOffset?: number; componentType: number; count: number; type: string; normalized?: boolean }[];
  bufferViews?: { buffer: number; byteOffset?: number; byteLength: number; byteStride?: number }[];
  materials?: { pbrMetallicRoughness?: { baseColorFactor?: number[]; metallicFactor?: number; roughnessFactor?: number }; emissiveFactor?: number[] }[];
  extensionsRequired?: string[];
};

export function parseGlb(buf: ArrayBuffer, addMaterial: AddMaterial, override?: number): Raw {
  const dv = new DataView(buf);
  if (dv.getUint32(0, true) !== 0x46546c67) throw new Error('not a binary glTF (.glb) file');
  let off = 12;
  let json: Gltf | null = null;
  let bin: DataView | null = null;
  while (off < dv.byteLength) {
    const len = dv.getUint32(off, true), type = dv.getUint32(off + 4, true);
    if (type === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, off + 8, len)));
    else if (type === 0x004e4942) bin = new DataView(buf, off + 8, len);
    off += 8 + len;
  }
  if (!json || !bin) throw new Error('the .glb has no JSON or binary chunk');
  const g = json;
  const req = g.extensionsRequired ?? [];
  if (req.length) throw new Error(`the model needs ${req.join(', ')}, which this loader does not support; export it uncompressed`);

  const SIZE: Record<string, number> = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
  const read = (ai: number) => {
    const a = g.accessors![ai];
    const n = SIZE[a.type], out = new Float64Array(a.count * n);
    if (a.bufferView === undefined) return { out, n };
    const bv = g.bufferViews![a.bufferView];
    const bytes = { 5126: 4, 5125: 4, 5123: 2, 5122: 2, 5121: 1, 5120: 1 }[a.componentType] ?? 4;
    const stride = bv.byteStride ?? bytes * n;
    const base = (bv.byteOffset ?? 0) + (a.byteOffset ?? 0);
    for (let i = 0; i < a.count; i++)
      for (let k = 0; k < n; k++) {
        const o = base + i * stride + k * bytes;
        let v: number;
        switch (a.componentType) {
          case 5126: v = bin!.getFloat32(o, true); break;
          case 5125: v = bin!.getUint32(o, true); break;
          case 5123: v = bin!.getUint16(o, true); if (a.normalized) v /= 65535; break;
          case 5122: v = bin!.getInt16(o, true); if (a.normalized) v = Math.max(v / 32767, -1); break;
          case 5121: v = bin!.getUint8(o); if (a.normalized) v /= 255; break;
          default: v = bin!.getInt8(o); if (a.normalized) v = Math.max(v / 127, -1);
        }
        out[i * n + k] = v;
      }
    return { out, n };
  };

  const matIds = new Map<number, number>();
  const material = (mi?: number) => {
    if (override !== undefined) return override;
    const key = mi ?? -1;
    if (!matIds.has(key)) {
      const m = mi !== undefined ? g.materials?.[mi] : undefined;
      const pbr = m?.pbrMetallicRoughness ?? {};
      const c = pbr.baseColorFactor ?? [0.8, 0.8, 0.8, 1];
      const e = m?.emissiveFactor ?? [0, 0, 0];
      matIds.set(key, addMaterial({ albedo: [c[0], c[1], c[2]], rough: pbr.roughnessFactor ?? 1, metal: pbr.metallicFactor ?? 1, emit: Math.max(e[0], e[1], e[2]) }));
    }
    return matIds.get(key)!;
  };

  const soup = new Soup();
  const visit = (ni: number, parent: Mat4) => {
    const node = g.nodes![ni];
    const local = node.matrix ? node.matrix : trs(node.translation, node.rotation, node.scale);
    const world = mul4(parent, local);
    if (node.mesh !== undefined) {
      const nm = normalMatrix(world);
      for (const prim of g.meshes![node.mesh].primitives) {
        if ((prim.mode ?? 4) !== 4) continue; /* triangles only */
        const P = read(prim.attributes.POSITION).out;
        const N = prim.attributes.NORMAL !== undefined ? read(prim.attributes.NORMAL).out : null;
        const count = P.length / 3;
        const I = prim.indices !== undefined ? read(prim.indices).out : Float64Array.from({ length: count }, (_, i) => i);
        const m = material(prim.material);
        for (let t = 0; t + 2 < I.length; t += 3) {
          const v = [I[t], I[t + 1], I[t + 2]].map((i) => xfP(world, [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]));
          if (N) {
            const n = [I[t], I[t + 1], I[t + 2]].map((i) => xfN(nm, [N[i * 3], N[i * 3 + 1], N[i * 3 + 2]]));
            soup.tri(v[0], v[1], v[2], m, n[0], n[1], n[2]);
          } else soup.tri(v[0], v[1], v[2], m);
        }
      }
    }
    for (const c of node.children ?? []) visit(c, world);
  };
  const roots = g.scenes?.[g.scene ?? 0]?.nodes ?? (g.nodes ?? []).map((_, i) => i);
  roots.forEach((r) => visit(r, ident4()));
  return { soup };
}

/* ---------- Wavefront OBJ ---------- */
export function parseObj(text: string, m: number): Raw {
  const v: Vec3[] = [], vn: Vec3[] = [];
  const soup = new Soup();
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (line.startsWith('v ')) {
      const [, x, y, z] = line.split(/\s+/);
      v.push([+x, +y, +z]);
    } else if (line.startsWith('vn ')) {
      const [, x, y, z] = line.split(/\s+/);
      vn.push([+x, +y, +z]);
    } else if (line.startsWith('f ')) {
      const refs = line.split(/\s+/).slice(1).map((r) => {
        const [vi, , ni] = r.split('/');
        const fix = (i: string | undefined, arr: unknown[]) => (i ? (+i < 0 ? arr.length + +i : +i - 1) : -1);
        return { p: fix(vi, v), n: fix(ni, vn) };
      });
      for (let k = 1; k + 1 < refs.length; k++) {
        const [a, b, c] = [refs[0], refs[k], refs[k + 1]];
        if (a.n >= 0 && b.n >= 0 && c.n >= 0) soup.tri(v[a.p], v[b.p], v[c.p], m, vn[a.n], vn[b.n], vn[c.n]);
        else soup.tri(v[a.p], v[b.p], v[c.p], m);
      }
    }
  }
  return { soup };
}

/* ---------- fit a model to a place on the rack ---------- */
export type Fit = { at: Vec3; height: number; rotate?: Vec3; anchor?: 'bottom' | 'center'; pose?: Vec3 };

/* Rotates, then scales the model so its height (y extent after rotation)
   matches fit.height, turns it into the slot's resting pose about its
   anchor, and moves its bottom-centre (or centre) to fit.at. */
export function fit(raw: Raw, f: Fit): Soup {
  const r = f.rotate ? euler(f.rotate[0], f.rotate[1], f.rotate[2]) : IDENTITY;
  const src = raw.soup;
  const out = new Soup();
  const pts: Vec3[] = [];
  for (let i = 0; i < src.pos.length; i += 3) pts.push(rot(r, [src.pos[i], src.pos[i + 1], src.pos[i + 2]]));
  const lo: Vec3 = [Infinity, Infinity, Infinity], hi: Vec3 = [-Infinity, -Infinity, -Infinity];
  for (const p of pts) for (let k = 0; k < 3; k++) {
    lo[k] = Math.min(lo[k], p[k]);
    hi[k] = Math.max(hi[k], p[k]);
  }
  const s = f.height / Math.max(1e-6, hi[1] - lo[1]);
  const cx = (lo[0] + hi[0]) / 2, cz = (lo[2] + hi[2]) / 2;
  const cy = f.anchor === 'center' ? (lo[1] + hi[1]) / 2 : lo[1];
  const pose = f.pose ? euler(f.pose[0], f.pose[1], f.pose[2]) : IDENTITY;
  const place = (p: Vec3): Vec3 => {
    const q = rot(pose, [(p[0] - cx) * s, (p[1] - cy) * s, (p[2] - cz) * s]);
    return [f.at[0] + q[0], f.at[1] + q[1], f.at[2] + q[2]];
  };
  for (let t = 0; t < src.mat.length; t++) {
    const P = [0, 1, 2].map((k) => place(pts[t * 3 + k]));
    const N = [0, 1, 2].map((k) => {
      const i = (t * 3 + k) * 3;
      return rot(pose, rot(r, [src.nrm[i], src.nrm[i + 1], src.nrm[i + 2]]));
    });
    out.tri(P[0], P[1], P[2], src.mat[t], N[0], N[1], N[2]);
  }
  return out;
}
