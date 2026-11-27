import { VERT, TRACE, DISPLAY } from './shaders';
import { TEX_W, type Packed } from './bvh';
import type { Material } from './scene';
import type { Vec3 } from './geometry';

/* WebGL2 progressive raytracer for the armory window.

   Each frame traces one sample per pixel into a float accumulation buffer
   (ping-pong pair) and displays the running mean, tone-mapped. While the
   lantern moves, history is capped at a few frames so shadows follow the
   light instead of smearing; once it rests, samples accumulate until the
   image converges (MAX_SPP) and then the renderer does no work at all.

   Resolution adapts: the trace buffer is a fraction of the canvas, lowered
   when frames run slow and raised again when there is headroom, and the
   display pass upsamples it with linear filtering. */

export const MAX_SPP = 640;
const MOVING_HISTORY = 3;

export type View = 0 | 1 | 2 | 3; /* beauty, normals, depth, BVH cost */

export class ArmoryRenderer {
  readonly gl: WebGL2RenderingContext;
  private trace: WebGLProgram;
  private display: WebGLProgram;
  private vao: WebGLVertexArrayObject;
  private targets: { tex: WebGLTexture; fbo: WebGLFramebuffer }[] = [];
  private sceneTex: Record<'tris' | 'norms' | 'nodes' | 'mats', WebGLTexture | null> = { tris: null, norms: null, nodes: null, mats: null };
  private uT: Record<string, WebGLUniformLocation | null> = {};
  private uD: Record<string, WebGLUniformLocation | null> = {};
  private read = 0;
  private w = 1;
  private h = 1;
  private frameNo = 0;
  private hasTris = 0;

  spp = 0;
  scale = 0.55;
  triCount = 0;
  view: View = 0;
  day = 0;
  light: Vec3 = [0, 2.0, -1.02];
  lightPower = 1;
  /* look: tuned against the rendered page; see DESIGN.md */
  power = 1.15;
  exposure = 1.6;
  hazeDensity = 0.0055;
  /* where the light was when the history in the buffer was gathered. Starts
     at infinity, not NaN: every comparison with NaN is false, so a NaN
     start would never register a move and the old lantern would linger in
     the running mean (this was a real bug) */
  private lastLight: Vec3 = [Infinity, Infinity, Infinity];
  private dts: number[] = [];
  private lastAt = 0;
  private dpr = 1;
  private cssW = 1;
  private cssH = 1;

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('no WebGL2');
    if (!gl.getExtension('EXT_color_buffer_float')) throw new Error('no float render targets');
    this.gl = gl;
    this.trace = this.program(VERT, TRACE);
    this.display = this.program(VERT, DISPLAY);
    for (const n of ['uTris', 'uNorms', 'uNodes', 'uMats', 'uPrev', 'uRes', 'uFrame', 'uBlend', 'uCam', 'uFwd', 'uRight', 'uUp', 'uTan', 'uLight', 'uLightR', 'uLightCol', 'uDay', 'uHaze', 'uMode', 'uHasTris'])
      this.uT[n] = gl.getUniformLocation(this.trace, n);
    for (const n of ['uAccum', 'uExposure', 'uOut']) this.uD[n] = gl.getUniformLocation(this.display, n);
    const vao = gl.createVertexArray()!;
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.vao = vao;
  }

  private program(vs: string, fs: string) {
    const gl = this.gl;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader failed');
      return s;
    };
    const p = gl.createProgram()!;
    gl.attachShader(p, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, 'aPos');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link failed');
    return p;
  }

  private dataTex(old: WebGLTexture | null, data: Float32Array, width: number) {
    const gl = this.gl;
    if (old) gl.deleteTexture(old);
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, width, data.length / 4 / width, 0, gl.RGBA, gl.FLOAT, data);
    return t;
  }

  setScene(bvh: Packed, materials: (Material & { stone?: boolean })[]) {
    this.sceneTex.nodes = this.dataTex(this.sceneTex.nodes, bvh.nodes, TEX_W);
    this.sceneTex.tris = this.dataTex(this.sceneTex.tris, bvh.tris, TEX_W);
    this.sceneTex.norms = this.dataTex(this.sceneTex.norms, bvh.norms, TEX_W);
    const m = new Float32Array(materials.length * 8);
    materials.forEach((mt, i) => {
      m.set([mt.albedo[0], mt.albedo[1], mt.albedo[2], Math.min(1, Math.max(0.02, mt.rough)), mt.metal, mt.emit ?? 0, mt.stone ? 1 : 0, 0], i * 8);
    });
    this.sceneTex.mats = this.dataTex(this.sceneTex.mats, m, materials.length * 2);
    this.triCount = bvh.triCount;
    this.hasTris = bvh.triCount > 0 ? 1 : 0;
    this.reset();
  }

  resize(cssW: number, cssH: number, dpr: number) {
    this.cssW = cssW;
    this.cssH = cssH;
    this.dpr = Math.min(dpr, 1.5);
    const cw = Math.max(2, Math.round(cssW * this.dpr)), ch = Math.max(2, Math.round(cssH * this.dpr));
    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw;
      this.canvas.height = ch;
    }
    this.allocate();
  }

  private allocate() {
    const gl = this.gl;
    const w = Math.max(2, Math.round(this.canvas.width * this.scale)), h = Math.max(2, Math.round(this.canvas.height * this.scale));
    if (w === this.w && h === this.h && this.targets.length) return;
    this.w = w;
    this.h = h;
    for (const t of this.targets) {
      gl.deleteTexture(t.tex);
      gl.deleteFramebuffer(t.fbo);
    }
    this.targets = [0, 1].map(() => {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, null);
      const fbo = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { tex, fbo };
    });
    /* float textures are not filterable without OES_texture_float_linear */
    if (!gl.getExtension('OES_texture_float_linear')) {
      for (const t of this.targets) {
        gl.bindTexture(gl.TEXTURE_2D, t.tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      }
    }
    this.reset();
  }

  reset() {
    this.spp = 0;
  }

  get converged() {
    return this.spp >= MAX_SPP;
  }

  get resolutionShare() {
    return this.scale;
  }

  /* one sample, then display. Returns false when there was nothing to do. */
  frame(now: number): boolean {
    const step = Math.hypot(this.light[0] - this.lastLight[0], this.light[1] - this.lastLight[1], this.light[2] - this.lastLight[2]);
    if (step > 0.0008) {
      this.lastLight = [...this.light] as Vec3;
      /* a real move throws the history away, so nothing is left where the
         lantern was; a small one (the end of a swing) keeps a few frames so
         the shadows slide instead of crawling with noise */
      if (step > 0.03) this.spp = 0;
      else if (this.spp > MOVING_HISTORY) this.spp = MOVING_HISTORY;
    }
    if (this.converged) return false;

    /* adapt resolution to how fast frames actually arrive */
    if (this.lastAt) {
      this.dts.push(now - this.lastAt);
      if (this.dts.length >= 24) {
        const avg = this.dts.reduce((a, b) => a + b, 0) / this.dts.length;
        this.dts = [];
        const before = this.scale;
        if (avg > 26 && this.scale > 0.3) this.scale = Math.max(0.3, this.scale * 0.8);
        else if (avg < 18 && this.scale < 0.85) this.scale = Math.min(0.85, this.scale * 1.12);
        if (this.scale !== before) this.allocate();
      }
    }
    this.lastAt = now;

    const gl = this.gl;
    const src = this.targets[this.read], dst = this.targets[1 - this.read];
    gl.bindVertexArray(this.vao);
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fbo);
    gl.viewport(0, 0, this.w, this.h);
    gl.useProgram(this.trace);
    const bind = (unit: number, tex: WebGLTexture | null, name: string) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(this.uT[name], unit);
    };
    bind(0, this.sceneTex.tris, 'uTris');
    bind(1, this.sceneTex.norms, 'uNorms');
    bind(2, this.sceneTex.nodes, 'uNodes');
    bind(3, this.sceneTex.mats, 'uMats');
    bind(4, src.tex, 'uPrev');
    const u = this.uT;
    gl.uniform2f(u.uRes, this.w, this.h);
    gl.uniform1i(u.uFrame, this.frameNo++);
    gl.uniform1f(u.uBlend, 1 / (this.spp + 1));
    const { cam, f, r, up } = this.camera();
    gl.uniform3f(u.uCam, ...cam);
    gl.uniform3f(u.uFwd, ...f);
    gl.uniform3f(u.uRight, ...r);
    gl.uniform3f(u.uUp, ...up);
    gl.uniform1f(u.uTan, TAN);
    gl.uniform3f(u.uLight, ...this.light);
    gl.uniform1f(u.uLightR, 0.04);
    const P = this.power * this.lightPower;
    gl.uniform3f(u.uLightCol, 0.8 * P, 0.76 * P, 1.0 * P);
    gl.uniform1f(u.uDay, this.day);
    gl.uniform1f(u.uHaze, this.hazeDensity);
    gl.uniform1i(u.uMode, this.view);
    gl.uniform1i(u.uHasTris, this.hasTris);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.read = 1 - this.read;
    this.spp++;
    this.present();
    return true;
  }

  /* tone-map the running mean onto the canvas */
  present() {
    const gl = this.gl;
    const dst = this.targets[this.read];
    gl.bindVertexArray(this.vao);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(this.display);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, dst.tex);
    gl.uniform1i(this.uD.uAccum, 0);
    gl.uniform1f(this.uD.uExposure, this.view === 0 ? this.exposure : 1.0);
    gl.uniform2f(this.uD.uOut, this.canvas.width, this.canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* the current image as a data URL, for re-rendering the poster stills
     (drawn and read in one task, so the buffer is still intact) */
  still(type = 'image/webp', quality = 0.72) {
    this.present();
    return this.canvas.toDataURL(type, quality);
  }

  /* the camera: looking a little left of the rack, so the arsenal sits in
     the right of the frame, where the backdrop is fully opaque */
  camera() {
    const cam: Vec3 = [0.1, 1.3, 2.15], target: Vec3 = [-0.38, 1.24, -2.0];
    const f = norm([target[0] - cam[0], target[1] - cam[1], target[2] - cam[2]]);
    const r = norm(cr(f, [0, 1, 0]));
    const up = cr(r, f);
    return { cam, f, r, up };
  }

  /* a scene point to CSS pixels on the canvas */
  project(p: Vec3): [number, number] {
    const { cam, f, r, up } = this.camera();
    const v: Vec3 = [p[0] - cam[0], p[1] - cam[1], p[2] - cam[2]];
    const z = dot(v, f);
    const aspect = this.cssW / this.cssH;
    const x = dot(v, r) / (z * TAN * aspect), y = dot(v, up) / (z * TAN);
    return [((x + 1) / 2) * this.cssW, ((1 - y) / 2) * this.cssH];
  }

  /* CSS pixels on the canvas to the point on the plane z = planeZ */
  unproject(px: number, py: number, planeZ: number): Vec3 {
    const { cam, f, r, up } = this.camera();
    const aspect = this.cssW / this.cssH;
    const x = (px / this.cssW) * 2 - 1, y = 1 - (py / this.cssH) * 2;
    const d: Vec3 = [0, 1, 2].map((k) => f[k] + r[k] * x * TAN * aspect + up[k] * y * TAN) as Vec3;
    const t = (planeZ - cam[2]) / d[2];
    return [cam[0] + d[0] * t, cam[1] + d[1] * t, planeZ];
  }

  dispose() {
    const gl = this.gl;
    for (const t of this.targets) {
      gl.deleteTexture(t.tex);
      gl.deleteFramebuffer(t.fbo);
    }
    Object.values(this.sceneTex).forEach((t) => t && gl.deleteTexture(t));
    gl.deleteProgram(this.trace);
    gl.deleteProgram(this.display);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}

const TAN = Math.tan((40 * Math.PI) / 360);
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cr = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: Vec3): Vec3 => {
  const l = Math.hypot(a[0], a[1], a[2]);
  return [a[0] / l, a[1] / l, a[2] / l];
};
