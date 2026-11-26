/* GLSL ES 3.00 for the armory.

   TRACE renders one sample per pixel per frame and folds it into the
   accumulation buffer: a path of two bounces with next-event estimation
   toward the lantern (a small sphere light, so shadows soften with
   distance), GGX specular on metal and damp stone, Lambert elsewhere, and
   the lantern's glow in the crypt air (single scattering in a thin uniform
   haze, integrated in closed form along each camera ray, unshadowed).

   The floor and back wall are not triangles: they are planes with the
   flagstone and ashlar patterns computed per hit, mortar as grooves in the
   normal, and a few damp flagstones polished enough to mirror the lantern.

   DISPLAY tone-maps the accumulated radiance (ACES fit), converts to sRGB
   and dithers, so the dark gradients of the room never band. */

import { TEX_W } from './bvh';

export const VERT = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }
`;

export const TRACE = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;

uniform sampler2D uTris, uNorms, uNodes, uMats, uPrev;
uniform vec2 uRes;
uniform int uFrame;
uniform float uBlend;
uniform vec3 uCam, uFwd, uRight, uUp;
uniform float uTan;
uniform vec3 uLight;
uniform float uLightR;
uniform vec3 uLightCol;
uniform float uDay;
uniform float uHaze;
uniform int uMode;
uniform int uHasTris;

in vec2 vUv;
out vec4 outColor;

const int TW = ${TEX_W};
const float PI = 3.14159265;
const float INF = 1e30;

ivec2 tc(int i) { return ivec2(i % TW, i / TW); }

uint seed;
uint pcg(uint v) { uint s = v * 747796405u + 2891336453u; uint w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u; return (w >> 22u) ^ w; }
float rnd() { seed = pcg(seed); return float(seed) * (1.0 / 4294967296.0); }
vec3 rndSphere() { float z = rnd() * 2.0 - 1.0; float a = rnd() * 2.0 * PI; float r = sqrt(max(0.0, 1.0 - z * z)); return vec3(r * cos(a), r * sin(a), z); }

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { return vnoise(p) * 0.55 + vnoise(p * 2.13) * 0.3 + vnoise(p * 4.7) * 0.15; }

/* ---------- intersection ---------- */
float slab(vec3 ro, vec3 inv, vec3 lo, vec3 hi, float tmax) {
  vec3 t0 = (lo - ro) * inv, t1 = (hi - ro) * inv;
  vec3 a = min(t0, t1), b = max(t0, t1);
  float tn = max(max(a.x, a.y), max(a.z, 0.0));
  float tf = min(min(b.x, b.y), min(b.z, tmax));
  return tn <= tf ? tn : INF;
}

/* closest hit (or any hit when shadow) against the triangle BVH */
float bvh(vec3 ro, vec3 rd, float tmax, bool shadow, out int hitTri, out vec2 hitBc, inout int cost) {
  hitTri = -1; hitBc = vec2(0);
  if (uHasTris == 0) return INF;
  vec3 inv = 1.0 / rd;
  float t = tmax;
  int stack[48];
  int sp = 0;
  vec4 r0 = texelFetch(uNodes, tc(0), 0), r1 = texelFetch(uNodes, tc(1), 0);
  if (slab(ro, inv, r0.xyz, r1.xyz, t) == INF) return INF;
  stack[sp++] = 0;
  while (sp > 0) {
    int ni = stack[--sp];
    vec4 a = texelFetch(uNodes, tc(ni * 2), 0), b = texelFetch(uNodes, tc(ni * 2 + 1), 0);
    int cnt = int(b.w);
    int lf = int(a.w);
    if (cnt > 0) {
      for (int k = 0; k < cnt; k++) {
        int ti = lf + k;
        vec4 v0 = texelFetch(uTris, tc(ti * 3), 0);
        vec3 e1 = texelFetch(uTris, tc(ti * 3 + 1), 0).xyz, e2 = texelFetch(uTris, tc(ti * 3 + 2), 0).xyz;
        vec3 p = cross(rd, e2);
        float det = dot(e1, p);
        if (abs(det) < 1e-9) continue;
        float id = 1.0 / det;
        vec3 s = ro - v0.xyz;
        float u = dot(s, p) * id;
        if (u < 0.0 || u > 1.0) continue;
        vec3 q = cross(s, e1);
        float v = dot(rd, q) * id;
        if (v < 0.0 || u + v > 1.0) continue;
        float tt = dot(e2, q) * id;
        if (tt > 1e-4 && tt < t) {
          t = tt; hitTri = ti; hitBc = vec2(u, v);
          if (shadow) return t;
        }
      }
      cost += cnt;
      continue;
    }
    int c0 = lf, c1 = lf + 1;
    float d0 = slab(ro, inv, texelFetch(uNodes, tc(c0 * 2), 0).xyz, texelFetch(uNodes, tc(c0 * 2 + 1), 0).xyz, t);
    float d1 = slab(ro, inv, texelFetch(uNodes, tc(c1 * 2), 0).xyz, texelFetch(uNodes, tc(c1 * 2 + 1), 0).xyz, t);
    cost += 2;
    if (d0 > d1) { float td = d0; d0 = d1; d1 = td; int tc0 = c0; c0 = c1; c1 = tc0; }
    if (d1 < INF && sp < 48) stack[sp++] = c1;
    if (d0 < INF && sp < 48) stack[sp++] = c0;
  }
  return hitTri >= 0 ? t : INF;
}

/* the room's planes: floor, back wall, side walls, ceiling, front wall */
const float WALL_Z = -2.05;
float planes(vec3 ro, vec3 rd, out int which) {
  float t = INF; which = 0;
  if (rd.y < 0.0) { float tt = -ro.y / rd.y; if (tt > 1e-4 && tt < t) { t = tt; which = 1; } }
  if (rd.y > 0.0) { float tt = (3.6 - ro.y) / rd.y; if (tt > 1e-4 && tt < t) { t = tt; which = 4; } }
  if (rd.z < 0.0) { float tt = (WALL_Z - ro.z) / rd.z; if (tt > 1e-4 && tt < t) { t = tt; which = 2; } }
  if (rd.z > 0.0) { float tt = (3.2 - ro.z) / rd.z; if (tt > 1e-4 && tt < t) { t = tt; which = 5; } }
  if (rd.x > 0.0) { float tt = (2.4 - ro.x) / rd.x; if (tt > 1e-4 && tt < t) { t = tt; which = 3; } }
  if (rd.x < 0.0) { float tt = (-2.4 - ro.x) / rd.x; if (tt > 1e-4 && tt < t) { t = tt; which = 3; } }
  return t;
}

float sphereHit(vec3 ro, vec3 rd, vec3 c, float r) {
  vec3 oc = ro - c; float b = dot(oc, rd); float h = b * b - dot(oc, oc) + r * r;
  if (h < 0.0) return INF;
  float t = -b - sqrt(h);
  return t > 1e-4 ? t : INF;
}

/* the lantern: an iron cage around the flame, a few boxes placed about the
   light. Analytic, so it moves with the light without touching the BVH, and
   tested by shadow rays too, so its bars throw shadows across the room */
float boxN(vec3 ro, vec3 rd, vec3 c, vec3 h, out vec3 n) {
  vec3 inv = 1.0 / rd;
  vec3 t0 = (c - h - ro) * inv, t1 = (c + h - ro) * inv;
  vec3 a = min(t0, t1), b = max(t0, t1);
  float tn = max(max(a.x, a.y), a.z), tf = min(min(b.x, b.y), b.z);
  if (tn > tf || tn < 1e-4) return INF;
  n = -sign(rd) * step(a.yzx, a) * step(a.zxy, a);
  return tn;
}
float lantern(vec3 ro, vec3 rd, out vec3 n) {
  float t = INF; vec3 nn;
  vec3 L = uLight;
  float k;
  k = boxN(ro, rd, L + vec3(0.0, 0.108, 0.0), vec3(0.088, 0.013, 0.088), nn); if (k < t) { t = k; n = nn; }
  k = boxN(ro, rd, L + vec3(0.0, 0.14, 0.0), vec3(0.05, 0.02, 0.05), nn); if (k < t) { t = k; n = nn; }
  /* an open base frame, not a plate: light has to fall on the arsenal below */
  k = boxN(ro, rd, L + vec3(0.0, -0.104, -0.072), vec3(0.078, 0.006, 0.006), nn); if (k < t) { t = k; n = nn; }
  k = boxN(ro, rd, L + vec3(0.0, -0.104, 0.072), vec3(0.078, 0.006, 0.006), nn); if (k < t) { t = k; n = nn; }
  k = boxN(ro, rd, L + vec3(-0.072, -0.104, 0.0), vec3(0.006, 0.006, 0.078), nn); if (k < t) { t = k; n = nn; }
  k = boxN(ro, rd, L + vec3(0.072, -0.104, 0.0), vec3(0.006, 0.006, 0.078), nn); if (k < t) { t = k; n = nn; }
  for (int i = 0; i < 4; i++) {
    vec2 c = vec2(i < 2 ? -0.072 : 0.072, (i == 0 || i == 2) ? -0.072 : 0.072);
    k = boxN(ro, rd, L + vec3(c.x, 0.0, c.y), vec3(0.0065, 0.1, 0.0065), nn); if (k < t) { t = k; n = nn; }
  }
  /* a middle band, so the cage reads as forged, not a frame */
  k = boxN(ro, rd, L + vec3(0.0, 0.035, -0.072), vec3(0.075, 0.004, 0.004), nn); if (k < t) { t = k; n = nn; }
  k = boxN(ro, rd, L + vec3(0.0, 0.035, 0.072), vec3(0.075, 0.004, 0.004), nn); if (k < t) { t = k; n = nn; }
  return t;
}

/* the lantern's chain: a thin vertical rod from the lamp to the vault */
float chainHit(vec3 ro, vec3 rd) {
  vec2 o = ro.xz - uLight.xz, d = rd.xz;
  float a = dot(d, d); if (a < 1e-8) return INF;
  float b = dot(o, d), c = dot(o, o) - 0.0001;
  float h = b * b - a * c; if (h < 0.0) return INF;
  float t = (-b - sqrt(h)) / a;
  float y = ro.y + rd.y * t;
  return (t > 1e-4 && y > uLight.y + 0.16 && y < 3.6) ? t : INF;
}

struct Surf { vec3 p; vec3 n; vec3 albedo; float rough; float metal; float emit; int kind; };

/* flagstones: staggered rows, mortar grooves, a few damp stones */
void flagstone(vec3 p, inout Surf s) {
  vec2 q = vec2(p.x, p.z);
  float row = floor(q.y / 0.46);
  q.x += mod(row, 2.0) * 0.31;
  vec2 cell = floor(q / vec2(0.62, 0.46));
  vec2 f = fract(q / vec2(0.62, 0.46)) * vec2(0.62, 0.46);
  vec2 e = min(f, vec2(0.62, 0.46) - f);
  float edge = min(e.x, e.y);
  float h = hash(cell + 7.0);
  float grout = smoothstep(0.004, 0.016, edge);
  float grain = fbm(p.xz * 9.0);
  s.albedo = mix(vec3(0.035, 0.035, 0.04), vec3(0.1, 0.1, 0.112) * (0.6 + 0.65 * h) * (0.8 + 0.4 * grain), grout);
  float damp = step(0.74, h) * smoothstep(0.02, 0.07, edge);
  s.rough = mix(0.9, 0.16 + 0.1 * grain, damp);
  vec2 g = vec2(e.x < e.y ? sign(f.x - 0.31) : 0.0, e.x < e.y ? 0.0 : sign(f.y - 0.23));
  float dip = (1.0 - grout) * 0.55;
  s.n = normalize(vec3(g.x * dip, 1.0, g.y * dip) + vec3(grain - 0.5, 0.0, vnoise(p.xz * 13.0) - 0.5) * 0.08);
}

/* ashlar: running bond blocks, darker mortar, chipped faces */
void ashlar(vec2 q, vec3 nAxis, vec3 tA, vec3 tB, inout Surf s) {
  float row = floor(q.y / 0.29);
  q.x += mod(row, 2.0) * 0.28;
  vec2 cell = floor(q / vec2(0.56, 0.29));
  vec2 f = fract(q / vec2(0.56, 0.29)) * vec2(0.56, 0.29);
  vec2 e = min(f, vec2(0.56, 0.29) - f);
  float edge = min(e.x, e.y);
  float h = hash(cell + 3.1);
  float grout = smoothstep(0.004, 0.02, edge);
  float grain = fbm(q * 7.0 + h * 9.0);
  s.albedo = mix(vec3(0.03, 0.03, 0.035), vec3(0.105, 0.1, 0.115) * (0.55 + 0.7 * h) * (0.75 + 0.5 * grain), grout);
  s.rough = 0.9;
  float dip = (1.0 - grout) * 0.6;
  vec2 g = vec2(e.x < e.y ? sign(f.x - 0.28) : 0.0, e.x < e.y ? 0.0 : sign(f.y - 0.145));
  s.n = normalize(nAxis + (tA * g.x + tB * g.y) * dip + (tA * (grain - 0.5) + tB * (vnoise(q * 11.0) - 0.5)) * 0.12);
}

/* closest surface along a ray: triangles, planes, lantern, chain */
bool trace(vec3 ro, vec3 rd, out Surf s, out float t, inout int cost) {
  int tri; vec2 bc;
  float tb = bvh(ro, rd, INF, false, tri, bc, cost);
  int which;
  float tp = planes(ro, rd, which);
  float tl = sphereHit(ro, rd, uLight, uLightR);
  float tch = chainHit(ro, rd);
  vec3 ln;
  float tlan = lantern(ro, rd, ln);
  t = min(min(min(tb, tp), min(tl, tch)), tlan);
  if (t >= INF) return false;
  s.p = ro + rd * t;
  s.emit = 0.0; s.metal = 0.0; s.kind = 0;
  if (t == tl) { s.kind = 9; s.n = normalize(s.p - uLight); s.albedo = vec3(1); s.rough = 1.0; s.emit = 1.0; return true; }
  if (t == tlan) { s.kind = 7; s.n = ln; s.albedo = vec3(0.13, 0.125, 0.14); s.rough = 0.45; s.metal = 0.9; return true; }
  if (t == tch) { s.kind = 8; s.n = normalize(vec3(s.p.x - uLight.x, 0.0, s.p.z - uLight.z)); s.albedo = vec3(0.16, 0.16, 0.18); s.rough = 0.5; s.metal = 0.9; return true; }
  if (t == tb) {
    vec4 v0 = texelFetch(uTris, tc(tri * 3), 0);
    vec3 n0 = texelFetch(uNorms, tc(tri * 3), 0).xyz, n1 = texelFetch(uNorms, tc(tri * 3 + 1), 0).xyz, n2 = texelFetch(uNorms, tc(tri * 3 + 2), 0).xyz;
    s.n = normalize(n0 * (1.0 - bc.x - bc.y) + n1 * bc.x + n2 * bc.y);
    /* thin blades are seen from both sides: face the normal toward the ray */
    if (dot(s.n, rd) > 0.0) s.n = -s.n;
    int m = int(v0.w);
    vec4 ma = texelFetch(uMats, ivec2(m * 2, 0), 0), mb = texelFetch(uMats, ivec2(m * 2 + 1, 0), 0);
    s.albedo = ma.rgb; s.rough = ma.a; s.metal = mb.x; s.emit = mb.y; s.kind = 1 + m;
    /* stone triangles share the ashlar grain so the carving reads as cut stone */
    if (mb.z > 0.5) {
      float g = fbm(s.p.xy * 6.0 + s.p.z * 3.0);
      s.albedo *= 0.7 + 0.55 * g;
    }
    return true;
  }
  if (which == 1) { s.n = vec3(0, 1, 0); flagstone(s.p, s); s.kind = 100; }
  else if (which == 2) { s.n = vec3(0, 0, 1); ashlar(s.p.xy, vec3(0, 0, 1), vec3(1, 0, 0), vec3(0, 1, 0), s); s.kind = 101; }
  else if (which == 3) { vec3 nx = vec3(-sign(s.p.x), 0, 0); s.n = nx; ashlar(s.p.zy, nx, vec3(0, 0, 1), vec3(0, 1, 0), s); s.kind = 102; }
  else { s.n = which == 4 ? vec3(0, -1, 0) : vec3(0, 0, -1); s.albedo = vec3(0.05, 0.05, 0.06); s.rough = 0.95; s.kind = 103; }
  return true;
}

/* shadow rays test the triangles only: the lantern always hangs inside the
   room's planes, and the daylight is a high window cut in the vault */
bool occluded(vec3 ro, vec3 rd, float dist) {
  vec3 ln;
  if (lantern(ro, rd, ln) < dist) return true;
  int tri; vec2 bc; int c = 0;
  return bvh(ro, rd, dist, true, tri, bc, c) < dist;
}

/* ---------- shading ---------- */
vec3 fresnel(vec3 f0, float c) { return f0 + (1.0 - f0) * pow(1.0 - c, 5.0); }
float ggx(float nh, float a) { float a2 = a * a; float d = nh * nh * (a2 - 1.0) + 1.0; return a2 / (PI * d * d); }
float smith(float nv, float nl, float a) { float k = (a + 1.0) * (a + 1.0) / 8.0; return (nv / (nv * (1.0 - k) + k)) * (nl / (nl * (1.0 - k) + k)); }

vec3 brdf(Surf s, vec3 v, vec3 l) {
  vec3 h = normalize(v + l);
  float nl = max(dot(s.n, l), 0.0), nv = max(dot(s.n, v), 1e-3), nh = max(dot(s.n, h), 0.0), vh = max(dot(v, h), 0.0);
  float a = max(s.rough * s.rough, 0.002);
  vec3 f0 = mix(vec3(0.04), s.albedo, s.metal);
  vec3 F = fresnel(f0, vh);
  vec3 spec = F * ggx(nh, a) * smith(nv, nl, a) / max(4.0 * nv * nl, 1e-4);
  vec3 diff = (1.0 - F) * (1.0 - s.metal) * s.albedo / PI;
  return (diff + spec) * nl;
}

/* light reaching a surface point: the lantern (soft, by sampling its
   sphere), a faint cold fill, and in daylight a high window */
vec3 direct(Surf s, vec3 v) {
  vec3 L = vec3(0);
  vec3 lp = uLight + rndSphere() * uLightR;
  vec3 dl = lp - s.p;
  float d2 = dot(dl, dl), d = sqrt(d2);
  vec3 l = dl / d;
  if (dot(s.n, l) > 0.0 && !occluded(s.p + s.n * 2e-3, l, d - uLightR)) L += brdf(s, v, l) * uLightCol / d2;
  vec3 sunDir = normalize(vec3(-0.45, 0.78, 0.42));
  if (uDay > 0.0 && dot(s.n, sunDir) > 0.0) {
    vec3 sl = normalize(sunDir + rndSphere() * 0.04);
    if (!occluded(s.p + s.n * 2e-3, sl, 8.0)) L += brdf(s, v, sl) * vec3(1.0, 0.98, 0.95) * 2.4 * uDay;
  }
  L += s.albedo * (1.0 - s.metal * 0.6) * mix(vec3(0.009, 0.009, 0.013), vec3(0.09, 0.095, 0.11), uDay);
  return L;
}

/* in-scattered lantern light along a camera segment of length T */
vec3 haze(vec3 ro, vec3 rd, float T) {
  vec3 rel = uLight - ro;
  float t0 = dot(rel, rd);
  float h = sqrt(max(dot(rel, rel) - t0 * t0, 1e-4));
  float s = (atan((T - t0) / h) - atan(-t0 / h)) / h;
  return uLightCol * uHaze * s;
}

vec3 cosineDir(vec3 n) {
  float r1 = rnd(), r2 = rnd();
  float a = 2.0 * PI * r1, r = sqrt(r2);
  vec3 t = normalize(abs(n.y) < 0.99 ? cross(n, vec3(0, 1, 0)) : cross(n, vec3(1, 0, 0)));
  vec3 b = cross(n, t);
  return normalize(t * cos(a) * r + b * sin(a) * r + n * sqrt(1.0 - r2));
}

void main() {
  ivec2 px = ivec2(gl_FragCoord.xy);
  seed = uint(px.x) * 1973u + uint(px.y) * 9277u + uint(uFrame) * 26699u;
  seed = pcg(seed);

  vec2 jitter = vec2(rnd(), rnd()) - 0.5;
  vec2 ndc = ((gl_FragCoord.xy + jitter) / uRes) * 2.0 - 1.0;
  float aspect = uRes.x / uRes.y;
  vec3 rd = normalize(uFwd + uRight * ndc.x * uTan * aspect + uUp * ndc.y * uTan);
  vec3 ro = uCam;

  int cost = 0;
  Surf s; float t;
  bool hit = trace(ro, rd, s, t, cost);
  vec3 col = vec3(0);

  if (uMode == 1) { col = hit ? s.n * 0.5 + 0.5 : vec3(0); col *= col; }
  else if (uMode == 2) { col = vec3(hit ? exp(-t * 0.42) : 0.0); col *= col; }
  else if (uMode == 3) {
    float c = float(cost) / 120.0;
    col = mix(vec3(0.02, 0.01, 0.06), vec3(0.42, 0.33, 1.0), clamp(c, 0.0, 1.0));
    col = mix(col, vec3(1.0, 0.96, 0.9), clamp(c - 1.0, 0.0, 1.0));
    col *= col;
  } else if (hit) {
    vec3 thr = vec3(1);
    col += haze(ro, rd, t);
    for (int bounce = 0; bounce < 2; bounce++) {
      vec3 v = -rd;
      if (s.kind == 9) { col += thr * uLightCol * (bounce == 0 ? 0.32 : 0.12); break; }
      if (s.emit > 0.0) col += thr * s.albedo * s.emit;
      col += thr * direct(s, v);
      if (bounce == 1) break;
      /* choose the next direction */
      vec3 nd;
      float nv = max(dot(s.n, v), 1e-3);
      vec3 f0 = mix(vec3(0.04), s.albedo, s.metal);
      float specP = s.metal > 0.5 ? 1.0 : (s.rough < 0.4 ? 0.5 : 0.1);
      if (rnd() < specP) {
        vec3 r = reflect(rd, s.n);
        nd = normalize(r + rndSphere() * s.rough * s.rough * 0.9);
        if (dot(nd, s.n) <= 0.0) nd = r;
        thr *= fresnel(f0, nv) / specP;
      } else {
        nd = cosineDir(s.n);
        thr *= s.albedo * (1.0 - s.metal) / (1.0 - specP);
      }
      ro = s.p + s.n * 2e-3;
      rd = nd;
      if (!trace(ro, rd, s, t, cost)) break;
    }
  }
  vec3 prev = texelFetch(uPrev, px, 0).rgb;
  /* a NaN would sit in the running mean forever: drop that sample. Clamp
     fireflies (rare paths that find the lantern through a mirror) so they
     cannot dominate a pixel's mean */
  if (any(isnan(col)) || any(isinf(col))) col = uBlend >= 1.0 ? vec3(0) : prev;
  col = min(col, vec3(2.5));
  outColor = vec4(mix(prev, col, uBlend), 1.0);
}
`;

export const DISPLAY = `#version 300 es
precision highp float;
uniform sampler2D uAccum;
uniform float uExposure;
uniform vec2 uOut;
in vec2 vUv;
out vec4 outColor;
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec3 c = texture(uAccum, vUv).rgb * uExposure;
  c = aces(c);
  c = pow(c, vec3(1.0 / 2.2));
  c += (h(gl_FragCoord.xy) - 0.5) / 255.0;
  outColor = vec4(c, 1.0);
}
`;
