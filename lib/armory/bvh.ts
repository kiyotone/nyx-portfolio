import type { Soup } from './geometry';

/* A bounding volume hierarchy over triangle soup, built with a binned
   surface-area heuristic (12 bins per axis, leaves of up to 4 triangles)
   and flattened straight into the layouts the shader reads:

     nodes  2 texels per node: (min.xyz, leftOrFirst) (max.xyz, count)
            count > 0: a leaf over triangles [first, first + count)
            count = 0: children at leftOrFirst and leftOrFirst + 1
     tris   3 texels per triangle: (v0.xyz, material) (e1.xyz, 0) (e2.xyz, 0)
     norms  3 texels per triangle: n0, n1, n2

   Triangles are reordered so every leaf's range is contiguous. */

export const TEX_W = 1024;

export type Packed = {
  nodes: Float32Array;
  tris: Float32Array;
  norms: Float32Array;
  nodeCount: number;
  triCount: number;
  maxDepth: number;
};

const BINS = 12;
const LEAF = 4;

export function buildBvh(soup: Soup): Packed {
  const n = soup.count;
  const P = soup.pos;
  /* per-triangle bounds and centroids */
  const bmin = new Float32Array(n * 3), bmax = new Float32Array(n * 3), cen = new Float32Array(n * 3);
  for (let t = 0; t < n; t++)
    for (let k = 0; k < 3; k++) {
      const a = P[t * 9 + k], b = P[t * 9 + 3 + k], c = P[t * 9 + 6 + k];
      bmin[t * 3 + k] = Math.min(a, b, c);
      bmax[t * 3 + k] = Math.max(a, b, c);
      cen[t * 3 + k] = (a + b + c) / 3;
    }
  const order = new Uint32Array(n);
  for (let i = 0; i < n; i++) order[i] = i;

  type Node = { lo: number[]; hi: number[]; left: number; first: number; count: number };
  const nodes: Node[] = [];
  const bounds = (first: number, count: number) => {
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (let i = first; i < first + count; i++) {
      const t = order[i];
      for (let k = 0; k < 3; k++) {
        lo[k] = Math.min(lo[k], bmin[t * 3 + k]);
        hi[k] = Math.max(hi[k], bmax[t * 3 + k]);
      }
    }
    return { lo, hi };
  };
  const area = (lo: number[], hi: number[]) => {
    const dx = hi[0] - lo[0], dy = hi[1] - lo[1], dz = hi[2] - lo[2];
    return dx < 0 ? 0 : 2 * (dx * dy + dy * dz + dz * dx);
  };

  const root = bounds(0, n);
  nodes.push({ ...root, left: 0, first: 0, count: n });
  const stack: [number, number][] = [[0, 0]];
  let maxDepth = 0;
  const bc = new Int32Array(BINS), blo = new Float32Array(BINS * 3), bhi = new Float32Array(BINS * 3);

  while (stack.length) {
    const [ni, depth] = stack.pop()!;
    maxDepth = Math.max(maxDepth, depth);
    const node = nodes[ni];
    if (node.count <= LEAF) continue;

    /* centroid bounds */
    const clo = [Infinity, Infinity, Infinity], chi = [-Infinity, -Infinity, -Infinity];
    for (let i = node.first; i < node.first + node.count; i++) {
      const t = order[i];
      for (let k = 0; k < 3; k++) {
        clo[k] = Math.min(clo[k], cen[t * 3 + k]);
        chi[k] = Math.max(chi[k], cen[t * 3 + k]);
      }
    }
    let best = { cost: Infinity, axis: -1, split: 0 };
    for (let axis = 0; axis < 3; axis++) {
      const extent = chi[axis] - clo[axis];
      if (extent < 1e-9) continue;
      bc.fill(0);
      blo.fill(Infinity);
      bhi.fill(-Infinity);
      for (let i = node.first; i < node.first + node.count; i++) {
        const t = order[i];
        const b = Math.min(BINS - 1, Math.floor(((cen[t * 3 + axis] - clo[axis]) / extent) * BINS));
        bc[b]++;
        for (let k = 0; k < 3; k++) {
          blo[b * 3 + k] = Math.min(blo[b * 3 + k], bmin[t * 3 + k]);
          bhi[b * 3 + k] = Math.max(bhi[b * 3 + k], bmax[t * 3 + k]);
        }
      }
      /* sweep: costs of every split plane between bins */
      const leftA = new Float32Array(BINS - 1), leftC = new Int32Array(BINS - 1);
      let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], c = 0;
      for (let b = 0; b < BINS - 1; b++) {
        c += bc[b];
        for (let k = 0; k < 3; k++) {
          lo[k] = Math.min(lo[k], blo[b * 3 + k]);
          hi[k] = Math.max(hi[k], bhi[b * 3 + k]);
        }
        leftA[b] = area(lo, hi);
        leftC[b] = c;
      }
      lo = [Infinity, Infinity, Infinity];
      hi = [-Infinity, -Infinity, -Infinity];
      c = 0;
      for (let b = BINS - 1; b > 0; b--) {
        c += bc[b];
        for (let k = 0; k < 3; k++) {
          lo[k] = Math.min(lo[k], blo[b * 3 + k]);
          hi[k] = Math.max(hi[k], bhi[b * 3 + k]);
        }
        const cost = leftC[b - 1] * leftA[b - 1] + c * area(lo, hi);
        if (leftC[b - 1] > 0 && c > 0 && cost < best.cost) best = { cost, axis, split: clo[axis] + (extent * b) / BINS };
      }
    }
    const parentCost = node.count * area(node.lo, node.hi);
    if (best.axis < 0 || best.cost >= parentCost) continue; /* splitting would not pay */

    /* partition in place */
    let i = node.first, j = node.first + node.count - 1;
    while (i <= j) {
      if (cen[order[i] * 3 + best.axis] < best.split) i++;
      else {
        const tmp = order[i];
        order[i] = order[j];
        order[j] = tmp;
        j--;
      }
    }
    const leftCount = i - node.first;
    if (leftCount === 0 || leftCount === node.count) continue;
    const li = nodes.length;
    const lb = bounds(node.first, leftCount), rb = bounds(i, node.count - leftCount);
    nodes.push({ ...lb, left: 0, first: node.first, count: leftCount });
    nodes.push({ ...rb, left: 0, first: i, count: node.count - leftCount });
    node.left = li;
    node.count = 0;
    stack.push([li, depth + 1], [li + 1, depth + 1]);
  }

  /* pack, padded to whole texture rows */
  const rows = (texels: number) => Math.max(1, Math.ceil(texels / TEX_W));
  const nodeTex = new Float32Array(rows(nodes.length * 2) * TEX_W * 4);
  nodes.forEach((nd, i) => {
    nodeTex.set([nd.lo[0], nd.lo[1], nd.lo[2], nd.count > 0 ? nd.first : nd.left], i * 8);
    nodeTex.set([nd.hi[0], nd.hi[1], nd.hi[2], nd.count], i * 8 + 4);
  });
  const triTex = new Float32Array(rows(n * 3) * TEX_W * 4);
  const nrmTex = new Float32Array(rows(n * 3) * TEX_W * 4);
  for (let i = 0; i < n; i++) {
    const t = order[i];
    const v0 = [P[t * 9], P[t * 9 + 1], P[t * 9 + 2]];
    const e1 = [P[t * 9 + 3] - v0[0], P[t * 9 + 4] - v0[1], P[t * 9 + 5] - v0[2]];
    const e2 = [P[t * 9 + 6] - v0[0], P[t * 9 + 7] - v0[1], P[t * 9 + 8] - v0[2]];
    triTex.set([v0[0], v0[1], v0[2], soup.mat[t], e1[0], e1[1], e1[2], 0, e2[0], e2[1], e2[2], 0], i * 12);
    const N = soup.nrm;
    nrmTex.set([N[t * 9], N[t * 9 + 1], N[t * 9 + 2], 0, N[t * 9 + 3], N[t * 9 + 4], N[t * 9 + 5], 0, N[t * 9 + 6], N[t * 9 + 7], N[t * 9 + 8], 0], i * 12);
  }
  return { nodes: nodeTex, tris: triTex, norms: nrmTex, nodeCount: nodes.length, triCount: n, maxDepth };
}
