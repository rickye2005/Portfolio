// What happens behind the pages of the portfolio window: one landscape that every section shows in its own way,
// and section titles made out of the section you are leaving: its own texture gathers into the next word, slams solid, then drops into its tab.
import { VERT, TERRAIN, FRAG, DESK, atlas, wordField } from "./shader.js?v=2";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), seg = (v, a, b) => clamp((v - a) / (b - a)), sm = t => t * t * (3 - 2 * t), lerp = (a, b, k) => a + (b - a) * k;
const IDS = ["home", "projects", "experience", "resume", "interests", "contact"], LAST = IDS.length - 1, BAR = 38, DOCK = 54;
// every title has its own typeface: [word, font family, softened edges]
const WORDS = [["RICK YE", "BBH Bogle"], ["PROJECTS", "T Projects"], ["EXPERIENCE", "BBH Bogle"], ["RESUME", "T Resume"], ["INTERESTS", "T Interests"], ["CONTACT", "T Contact", 3]];
const WHITE = [.96, .96, .97], BLACK = [.035, .035, .04], INK = [WHITE, BLACK, WHITE, BLACK, WHITE, BLACK];
// particles. a: strand, place on the strand, random, layer (0 always there, 1 and 2 only join to spell a word); b: this particle's spot in the word, and whether it stays there
const FLOWV = `attribute vec4 a; attribute vec3 b; uniform vec2 uRes,uBox,uMouse; uniform vec4 uRow; uniform vec3 uC; uniform float uRowW,uDpr,uT,uW,uCalm,uHand,uG,uCell,uMode,uNr; varying float vA,vI,vH;
void main(){ float r=a.x, i=a.y, r1=fract(a.z*91.7), r2=fract(a.z*517.3), t=uT*(.17+.035*sin(r*3.1))+r*7.31-i*(2.5+.5*sin(r*1.9));
  float ph=.65*sin(r*2.3)+.5*sin(uT*.07+r*1.9), T=t+r*1.7; vec2 p=vec2(.5+(.37+.13*sin(r*5.1))*sin(T)+.06*sin(T*2.+r*4.), .5+(.36+.11*sin(r*3.7+1.))*cos(T+ph)+.07*sin(T*2.+r*2.6));
  vec2 px=p*uRes; px+=vec2(sin(i*34.-uT*3.1+r*2.),cos(i*29.-uT*2.7+r))*7.*smoothstep(.0,.3,i);
  if(uMode<.5) px=vec2(fract((r+i)/uNr+(r1-.5)*.34+.012*sin(uT*.21+a.z*40.)), fract(r2+uT*.0035*(.4+r1)))*uRes;
  vec2 m=(uMouse*.5+.5)*uRes, d=px-m; float l=length(d); px+=normalize(d+.001)*74.*exp(-l*l/17000.)*uHand;
  float rw=0.; if(r<1.5&&uRowW>.001&&a.w<.5){ float q=fract(i+uT*.018*(r<.5?1.:-1.)); vec2 g=vec2(mix(uRow.x,uRow.y,q), r<.5?uRow.z:uRow.w); rw=clamp(uRowW*1.6-.6*abs(q-.5)*2.,0.,1.); rw=rw*rw*(3.-2.*rw); px=mix(px,g,rw); }
  float inside=smoothstep(uBox.x-70.,uBox.x+30.,px.x)*smoothstep(uBox.y+70.,uBox.y-30.,px.x);
  float k=clamp(uG*1.95-.60*mix(i,r1,.45),0.,1.), e=k*k*(3.-2.*k); // the head of each strand goes first and the rest follows it in
  vec2 w=uC.xy+b.xy*uC.z, v=w-px; px=mix(px,w,e)+vec2(-v.y,v.x)*.20*sin(e*3.14159)*(a.z-.25); px+=vec2(sin(uT*6.+a.z*40.),cos(uT*5.3+a.z*90.))*uC.z*(.0045*sin(e*3.14159)+.0007*e);
  float rest; if(uMode<.5){ rest=(.10+.34*r1)*(.65+.35*sin(uT*(.5+r2)+a.z*50.))*uW; vH=1.; } else { rest=pow(1.-i,.8)*smoothstep(0.,.02,i+.012)*uW*mix(1.,mix(1.,.13,inside),uCalm); rest=mix(rest,.86*uW,rw); vH=max(max(smoothstep(.75,.0,i),rw*.9),e); }
  vA=mix(rest*step(a.w,.5),.97*uW,smoothstep(.0,.55,e))*mix(1.,b.z,smoothstep(.80,1.,e)); vI=floor(mod(a.z*32.+floor(uT*1.7+i*26.+r),32.));
  gl_Position=vec4(px/uRes*2.-1.,0.,1.); float big=uCell*uC.z; gl_PointSize=(uMode<.5 ? mix(1.6+2.6*r2,big*1.02,e) : mix(mix(mix(10.,19.,pow(1.-i,1.2)),10.5,rw),max(big*1.16,5.),e))*uDpr; }`;
const FLOWF = `precision highp float; uniform sampler2D uGly; uniform float uMode; varying float vA,vI,vH; void main(){ if(vA<.004) discard; if(uMode<.5){ gl_FragColor=vec4(vec3(.96),vA); return; } vec2 l=vec2(gl_PointCoord.x,1.-gl_PointCoord.y); float g=texture2D(uGly,(vec2(mod(vI,8.),floor(vI/8.))+l*.96+.02)/vec2(8.,4.)).r; gl_FragColor=vec4(mix(vec3(.42,.42,.44),vec3(.97),vH*vH),g*vA); }`;

class Painter {
  constructor(cv) {
    this.cv = cv; this.low = matchMedia("(pointer: coarse)").matches; const g = this.g = cv.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
    if (!g || !(g.getExtension("EXT_color_buffer_float") || g.getExtension("EXT_color_buffer_half_float"))) throw new Error("WebGL2 not available");
    this.pTer = this.prog(VERT, TERRAIN); this.pMain = this.prog(VERT, FRAG); this.pFlow = this.prog(FLOWV, FLOWF); this.pDesk = this.prog(VERT, DESK);
    this.vq = g.createVertexArray(); g.bindVertexArray(this.vq); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    const nr = this.low ? 6 : 11, ni = this.low ? 40 : 64, nl = this.low ? 4 : 3, a = new Float32Array(nr * ni * nl * 4); for (let r = 0, k = 0; r < nr; r++) for (let i = 0; i < ni; i++) for (let l = 0; l < nl; l++, k++) a.set([r, (i + l / nl * .9) / ni, Math.random(), l], k * 4);
    this.nr = nr; this.nf = nr * ni * nl; this.vf = g.createVertexArray(); g.bindVertexArray(this.vf); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, a, g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0);
    this.gly = this.tex(); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, atlas(this.low ? 48 : 64)); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    this.ter = this.tex(); this.fb = g.createFramebuffer(); this.scale = 1; this.slow = 0; this.t = 0; this.shk = 0; this.hits = []; this.hand = 0; this.handT = 0; this.bump = 0; this.m = [0, 0]; this.mt = [0, 0]; this.words = []; this.row = [0, 0, 0, 0]; this.rowW = 0; this.rowOn = false; this.box = [0, 0];
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); this.dead = true; root.classList.remove("worlds"); root.classList.add("flat"); });
    this.resize();
  }
  prog(v, f) {
    const g = this.g, p = g.createProgram(), sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); g.attachShader(p, o); };
    sh(g.VERTEX_SHADER, "#version 300 es\n#define attribute in\n#define varying out\n#define texture2D texture\n" + v); sh(g.FRAGMENT_SHADER, "#version 300 es\n#define varying in\n#define texture2D texture\n#define gl_FragColor oCol\n" + f.replace(/^\s*precision highp float;/, "precision highp float; out vec4 oCol;"));
    g.bindAttribLocation(p, 0, "position"); g.bindAttribLocation(p, 0, "a"); g.bindAttribLocation(p, 1, "b"); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const nm = g.getActiveUniform(p, i).name; u[nm] = g.getUniformLocation(p, nm); } return { p, u };
  }
  tex() { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; }
  word(i) { const g = this.g, [txt, font, soft] = WORDS[i], f = wordField(txt, `"${font}"`, soft || 0); f.tex = this.tex(); g.pixelStorei(g.UNPACK_ALIGNMENT, 4); g.texImage2D(g.TEXTURE_2D, 0, g.R16F, f.W, f.H, 0, g.RED, g.FLOAT, f.d); this.spots(f); delete f.d; this.words[i] = f; }
  // the word as a mosaic on an even grid inside the letters, column by column so each strand fills its own stretch. Twice: fine for pixels, and with
  // room for one readable symbol per square. b: x, y, and 1 for the particle that stays in a square that several arrive at
  spots(f) {
    const { d, W, H } = f, n = this.nf, g = this.g; let a = 0; for (let k = 0; k < d.length; k++) if (d[k] < 0) a++; const at = (x, y) => d[Math.min(H - 1, Math.max(0, Math.round(y))) * W + Math.min(W - 1, Math.max(0, Math.round(x)))];
    f.set = [[n, .12], [Math.round(n * (this.low ? .72 : .42)), .26]].map(([max, near]) => {
      let c = Math.sqrt(a / max), o; for (;; c *= 1.025) { o = []; for (let x = c / 2, q = 0; x < W; x += c, q++) { const col = []; for (let y = c / 2; y < H; y += c) if (at(x, y) * W < c * near) col.push([x / W - .5, (y - H / 2) / W]); if (q % 2) col.reverse(); o.push(...col); } if (o.length <= max) break; }
      const b = new Float32Array(n * 3); let last = -1; for (let k = 0; k < n; k++) { const t = Math.floor(k * o.length / n); b.set([o[t][0], o[t][1], t === last ? 0 : 1], k * 3); last = t; }
      const vb = g.createBuffer(); g.bindVertexArray(null); g.bindBuffer(g.ARRAY_BUFFER, vb); g.bufferData(g.ARRAY_BUFFER, b, g.STATIC_DRAW); return { vb, cell: c / W };
    });
  }
  resize() {
    const g = this.g, w = this.w = innerWidth, h = this.h = this.cv.clientHeight || innerHeight, cap = this.low ? 1.6e6 : 4.2e6; this.dpr = Math.min(Math.min(devicePixelRatio || 1, this.low ? 1.75 : 2), Math.sqrt(cap / (w * h))) * this.scale;
    this.cv.width = Math.round(w * this.dpr); this.cv.height = Math.round(h * this.dpr); this.tw = Math.ceil(w / 3); this.th = Math.ceil(h / 3); g.bindTexture(g.TEXTURE_2D, this.ter); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, this.tw, this.th, 0, g.RGBA, g.HALF_FLOAT, null);
    g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.ter, 0); g.bindFramebuffer(g.FRAMEBUFFER, null);
    this.S = Math.min(w * (w < 700 ? .94 : .86) / .872, h * .46 / .32 * (w < 700 ? .9 : 1)); this.cy = (innerHeight - DOCK + BAR) / 2;
  }
  // something heavy lands: a ripple runs out through the terrain and the page gives a little
  hit(x, y, a) { this.hits.push({ x, y, a: a * .30, age: 0 }); this.shk = Math.max(this.shk, a * 9); }
  frame(dt, P) {
    if (this.dead) return; const g = this.g, k = 1 - Math.exp(-dt * (P.act === 2 ? 20 : 7)), H = this.h; this.t += dt; this.m = this.m.map((v, i) => lerp(v, this.mt[i], k)); this.hand = lerp(this.hand, this.handT, 1 - Math.exp(-dt * 6)); this.bump = lerp(this.bump, P.act === 3 ? this.handT : 0, 1 - Math.exp(-dt * 5)); this.rowW = lerp(this.rowW, this.rowOn ? 1 : 0, 1 - Math.exp(-dt * 6));
    this.hits.forEach(h => h.age += dt); this.hits = this.hits.filter(h => h.age < 2.6).slice(-2); this.shk *= Math.exp(-dt * 13); const hv = i => { const h = this.hits[i]; return h ? [h.x, H - h.y, h.age, h.a] : [0, 0, 9, 0]; }, rs = () => (Math.random() - .5) * this.shk;
    const set = (p, o) => { g.useProgram(p.p); for (const n in o) { const l = p.u[n], v = o[n]; if (!l) continue; if (typeof v === "number") g.uniform1f(l, v); else if (v.int !== undefined) g.uniform1i(l, v.int); else g["uniform" + v.length + "fv"](l, v); } }, bind = (u, t) => { g.activeTexture(g.TEXTURE0 + u); g.bindTexture(g.TEXTURE_2D, t); };
    const base = { uRes: [this.w, H], uMouse: this.m, uT: this.t, uScroll: P.scroll, uDpr: this.dpr, uCalm: P.calm, uHand: this.hand, uBox: this.box }; g.disable(g.BLEND); g.bindVertexArray(this.vq);
    if (P.A || P.B) { g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.viewport(0, 0, this.tw, this.th); set(this.pTer, { ...base, uBump: this.bump, uHitA: hv(0), uHitB: hv(1) }); g.drawArrays(g.TRIANGLES, 0, 3); g.bindFramebuffer(g.FRAMEBUFFER, null); }
    const a = this.words[P.wa] || this.words[1] || this.words[0], b = this.words[P.wb] || a; if (a) { bind(0, a.tex); bind(1, b.tex); } bind(2, this.gly); bind(3, this.ter); g.viewport(0, 0, this.cv.width, this.cv.height);
    set(this.pMain, { ...base, uM: P.m, uE: P.e, uTitle: a ? P.title : 0, uFlat: P.flat, uEmerge: 1, uLit: 1, uA: { int: P.A }, uB: { int: P.B }, uWA: { int: 0 }, uWB: { int: 1 }, uGly: { int: 2 }, uTer: { int: 3 }, uShake: [rs(), rs()], uC: [this.w / 2, H - this.cy, P.S], uInk: P.ink, uG: P.gather, uSame: P.same }); g.drawArrays(g.TRIANGLES, 0, 3);
    if (P.flow > .003 && a) { g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA); g.bindVertexArray(this.vf); const sp = a.set[P.mode]; g.bindBuffer(g.ARRAY_BUFFER, sp.vb); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 3, g.FLOAT, false, 0, 0); set(this.pFlow, { ...base, uGly: { int: 2 }, uW: P.flow, uG: P.swarm, uC: [this.w / 2, H - this.cy, P.S], uCell: sp.cell, uMode: P.mode, uNr: this.nr, uRowW: this.rowW, uRow: [this.row[0], this.row[1], H - this.row[2], H - this.row[3]] }); g.drawArrays(g.POINTS, 0, this.nf); }
    if (dt > .026 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - .5); if (this.slow > 45 && this.scale > .5) { this.scale *= .82; this.slow = 0; this.resize(); } // keep it smooth: a notch less detail if frames run long
  }
  // ---------- the desktop's wall of tiles ----------
  desk(dt) {
    if (this.dead) return; const g = this.g, w = this.w, h = this.h, s = this.low ? 20 : 22, nc = Math.ceil(w / s), nr = Math.ceil(h / s), n = nc * nr; this.t += dt; const t = this.t;
    let D = this.D; if (!D || D.nc !== nc || D.nr !== nr) { D = this.D = { nc, nr, f: new Float32Array(n), hold: new Float32Array(n), out: new Uint8Array(n * 2), rnd: Float32Array.from({ length: n }, Math.random), waves: D ? D.waves : [], ptr: D ? D.ptr : null, tex: this.tex() }; for (let k = 0; k < n; k++) D.out[k * 2 + 1] = Math.random() * 255; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST); }
    const { f, hold, out, rnd } = D, hs = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); }, sm3 = v => v * v * (3 - 2 * v), vn = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = sm3(x - a), v = sm3(y - b); return (hs(a, b) * (1 - u) + hs(a + 1, b) * u) * (1 - v) + (hs(a, b + 1) * (1 - u) + hs(a + 1, b + 1) * u) * v; };
    D.waves.forEach(q => q.age += dt); D.waves = D.waves.filter(q => q.age < q.life); const P = D.ptr; if (P) P.on = Math.max(0, P.on - dt * .9);
    for (let y = 0, k = 0; y < nr; y++) for (let x = 0; x < nc; x++, k++) { const cx = (x + .5) * s, cy = (y + .5) * s;
      if (vn(x * .052 + t * .06, y * .098 - t * .21) > .775) hold[k] = Math.max(hold[k], .05); if (P && P.on > 0) { const q = Math.hypot(cx - P.x, cy - P.y); if (q < (54 + 44 * rnd[k]) * Math.min(1, P.on * 3)) hold[k] = Math.max(hold[k], .10 + .55 * rnd[k]); }
      for (const q of D.waves) { const e = Math.hypot(cx - q.x, cy - q.y) - q.age * q.v; if (e < 0 && e > -70 - 60 * rnd[k]) hold[k] = Math.max(hold[k], q.keep || .06 + .16 * rnd[k]); }
      const a = f[k], b = hold[k] > 0 ? Math.min(1, a + dt * 6.5) : Math.max(0, a - dt * 4.2); hold[k] -= dt; if ((a <= .5) !== (b <= .5)) out[k * 2 + 1]++; f[k] = b; out[k * 2] = b * 255; }
    g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, D.tex); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage2D(g.TEXTURE_2D, 0, g.RG8, nc, nr, 0, g.RG, g.UNSIGNED_BYTE, out); g.pixelStorei(g.UNPACK_ALIGNMENT, 4); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, this.gly);
    g.disable(g.BLEND); g.bindVertexArray(this.vq); g.viewport(0, 0, this.cv.width, this.cv.height); const p = this.pDesk; g.useProgram(p.p); g.uniform2f(p.u.uRes, w, h); g.uniform1f(p.u.uS, s); g.uniform1i(p.u.uHeat, 0); g.uniform1i(p.u.uGly, 1); g.drawArrays(g.TRIANGLES, 0, 3);
  }
  wave(x, y, o) { if (this.D) { this.D.waves.push({ x, y, age: 0, v: 950, life: 2.4, ...o }); this.D.waves = this.D.waves.slice(-5); } }
}

// ---------- setting up ----------
const still = matchMedia("(prefers-reduced-motion: reduce)").matches, cv = $("#world"); let pt = null;
if (!still) try { pt = new Painter(cv); } catch (e) { console.warn("Plain backgrounds:", e.message); }
root.classList.add(pt ? "worlds" : "flat");
if (pt) run();

function run() {
  const fly = $("#fly"), ft = $("#fly text"), tabs = $$("#apps a"), h2 = $("#h-home"), S = () => window.SFX || {}, inapp = () => root.classList.contains("inapp") && !document.hidden;
  let gaps = [], tops = [], vh = 1;
  const measure = () => { if (!inapp()) return; vh = innerHeight; gaps = $$(".chap-in").map(g => { const r = g.getBoundingClientRect(); return { y: r.top + scrollY, h: r.height }; }); tops = IDS.map((id, i) => i ? gaps[i - 1].y + gaps[i - 1].h - BAR - (id === "contact" ? 0 : Math.min(54, vh * .05)) : 0); };
  new ResizeObserver(measure).observe($("main")); addEventListener("resize", () => { if (pt.w !== innerWidth || Math.abs(pt.h - (cv.clientHeight || innerHeight)) > 1) pt.resize(); pt.cy = (innerHeight - DOCK + BAR) / 2; measure(); });

  // ---------- one title in flight: from its tab (k = 0) to the middle of the screen (k = 1) ----------
  const slot = i => { if (!i) { const r = h2.getBoundingClientRect(), n = h2.querySelectorAll("span"), a = n[0].getBoundingClientRect(), b = n[n.length - 1].getBoundingClientRect(); return { x: (a.left + b.right) / 2, y: r.top + r.height / 2, w: b.right - a.left, name: 1 }; } const r = tabs[i].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width * .66 }; };
  let shown = null;
  function setFly(i, k) {
    const f = i === null ? null : pt.words[i]; if (!f) { if (shown !== null) { fly.style.visibility = "hidden"; shown = null; } return; }
    if (shown !== i) { shown = i; ft.textContent = WORDS[i][0]; ft.style.fontFamily = `"${WORDS[i][1]}"`; fly.style.visibility = "visible"; }
    // it falls like something heavy
    const a = slot(i), W = f.w * pt.S, u = 1 - k, e = 1 - Math.pow(u, 1.9), ey = 1 - Math.pow(u, 2.6), w = a.w * Math.pow(W / a.w, e), s = w / f.w, fs = f.fs * s / f.W;
    ft.setAttribute("font-size", fs.toFixed(2)); ft.setAttribute("x", (lerp(a.x, innerWidth / 2, 1 - Math.pow(u, 1.6)) + f.bx * s).toFixed(2)); ft.setAttribute("y", (lerp(a.y, pt.cy, ey) + f.by * s).toFixed(2));
    ft.style.opacity = a.name ? 1 : seg(k, 0, .1); const y = lerp(a.y, pt.cy, ey); ft.setAttribute("fill", (y > innerHeight - DOCK - 8 && !a.name) || !(INK[i][0] > .5) ? "#09090a" : "#f5f5f7"); // black ink once it is over the white taskbar
  }

  // ---------- the change from section i to section j ----------
  // w: 0 at rest in i, 0 to .86 its texture gathers into the new word, 1 slams solid, to 1.9 the new theme spreads out from it, 2.28 to 2.8 it falls into its tab
  const tone = i => INK[i][0] > .5, rest = i => ({ A: i, B: i, m: 0, e: 0, scroll: scrollY, calm: 1, title: 0, flat: 0, S: pt.S, wa: i || 1, wb: i || 1, ink: INK[i], flow: i === 2 || !i ? 1 : 0, mode: i ? 1 : 0, swarm: 0, gather: 0, same: 0, act: i, fi: null, fk: 0 });
  function change(P, i, j, w) {
    P.A = i; P.B = j; P.wa = P.wb = j; P.same = tone(i) === tone(j) ? 1 : 0; P.m = seg(w, 1.06, 1.9); P.title = seg(w, .95, 1.03); P.flat = 1; P.swarm = w < 1.3 ? Math.min(1, w) : 0; P.gather = w < 1.06 ? Math.min(1, w) : 0; if (w <= 1.06) P.B = i;
    if (w >= 1.9) { P.A = P.B = j; P.m = 0; P.flat = seg(w, 2.2, 2.28); if (w >= 2.28) { P.title = 0; P.fi = j; P.fk = 1 - seg(w, 2.28, 2.8); } }
    P.ink = w < 1.9 ? INK[i] : INK[j]; P.calm = w < 1.5 ? 1 - seg(w, .25, .8) : seg(w, 2.28, 2.8); P.mode = (w < 1.3 ? i : j) ? 1 : 0; P.flow = w < 1.3 ? (i === 2 || !i ? 1 - seg(w, 1, 1.1) : 0) : (j === 2 || !j ? seg(w, 1.6, 2.1) : 0); P.act = w < 1.55 ? i : j; if (P.fi !== null && P.fk <= 0) P.fi = null; P.S = pt.S * (1 + punch);
  }
  let punch = 0;
  const tabHit = (i, a) => { const t = tabs[i], r = t.getBoundingClientRect(); t.classList.remove("springy"); t.classList.add("pressing", "landed"); setTimeout(() => t.classList.remove("pressing"), 90); setTimeout(() => t.classList.remove("landed"), 460); const d = $("#apptask"); d.animate([{ transform: "none" }, { transform: `translateY(${4 * a}px)` }, { transform: "translateY(-1px)" }, { transform: "none" }], { duration: 260, easing: "ease-out" }); pt.hit(r.left + r.width / 2, innerHeight - 40, .75 * a); };
  const spring = i => { const t = tabs[i]; t.classList.remove("springy"); void t.offsetWidth; t.classList.add("springy"); setTimeout(() => t.classList.remove("springy"), 300); };
  // sounds and knocks that belong to moments in the change
  function moments(i, j, a, b) {
    const up = q => a < q && b >= q, dn = q => a > q && b <= q;
    if (dn(2.79) && j) { spring(j); S().tup && S().tup(); }
    if (up(1) || dn(2.28)) { punch = .06; pt.hit(innerWidth / 2, pt.cy, 1); S().slam && S().slam(1); }
    if (up(1.9)) { punch = .03; pt.hit(innerWidth / 2, pt.cy, .55); }
    if (up(2.8)) { if (j) tabHit(j, 1); else { const a = slot(0); pt.hit(a.x, a.y, .8); } S().slam && S().slam(.55); }
  }
  let cur = 0, tabNow = -1; const mark = i => { if (i === tabNow) return; tabNow = i; tabs.forEach((t, k) => t.setAttribute("aria-current", k === i)); };

  // ---------- clicking a tab: straight from this title to that one ----------
  let jump = null, g0 = null, w0 = 0, live = false, prev = 0;
  function go(id) {
    let j = IDS.indexOf(id); if (id === "top") j = 0; if (j < 0) return false; measure(); if (jump) return true;
    if (j === cur && g0 === null) { scrollTo({ top: tops[j], behavior: "smooth" }); return true; }
    jump = { i: cur, j, w: 0, to: tops[j] }; g0 = null; root.classList.add("hop"); return true;
  }
  window.WORLDS = { go, wave: (x, y, o) => pt.wave(x, y, o) };

  // where in a change the scroll position asks to be: gathering follows your scroll, the slam and the drop always finish at full speed once they start
  const want = (g, q) => { const [a, b, s, c, d, e] = g ? [.32, .94, 1.06, 1.16, 1.54, 1.67] : [.08, .84, .96, 1.06, 1.46, 1.62]; return q < a ? 0 : q < b ? .86 * (q - a) / (b - a) : q < s ? .86 : q < c ? 1.06 : q < d ? lerp(1.06, 1.9, (q - c) / (d - c)) : q < e ? 2.2 : 2.8; };
  const pace = w => w < .86 ? 1.6 : w < 1.06 ? 2 : w < 1.9 ? 2 : w < 2.28 ? 3.2 : 1.55; // units per second

  function step(dt) {
    let P; punch *= Math.exp(-dt * 14); const y = scrollY;
    if (jump) {
      const J = jump, a = J.w; J.w = Math.min(2.8, J.w + dt * (J.w < .86 ? 1.45 : J.w < 1.06 ? 2 : J.w < 1.9 ? 1.75 : J.w < 2.28 ? 2.6 : 1.7)); P = rest(J.i); change(P, J.i, J.j, J.w); moments(J.i, J.j, a, J.w);
      if (J.w > 1.45 && !J.moved) { J.moved = true; cur = J.j; scrollTo({ top: J.to, behavior: "instant" }); measure(); if (Math.abs(tops[J.j] - J.to) > 2) scrollTo({ top: tops[J.j], behavior: "instant" }); }
      mark(J.w < 2.8 ? (J.w < 1.55 ? J.i : -1) : J.j); if (J.w > 2.5) root.classList.remove("hop"); if (J.w >= 2.8) { jump = null; cur = J.j; w0 = 0; }
    } else {
      let g = -1, q = 0; for (let k = 0; k < gaps.length; k++) { q = (y - gaps[k].y) / vh + 1; if (q > 0 && q < gaps[k].h / vh + .55) { g = k; break; } }
      if (g < 0 && g0 !== null) { // left the gap in one flick: let the title finish its move, quickly
        const end = y > gaps[g0].y ? 2.8 : 0; if (w0 !== end) { q = end > 1 ? 9 : -1; g = g0; }
      }
      if (g >= 0) {
        if (g !== g0) { if (g0 !== null || Math.abs(g - cur) > 1 || !live) w0 = want(g, q) > 2.2 ? 2.8 : 0; else w0 = cur > g ? 2.8 : 0; g0 = g; }
        const t = want(g, q), a = w0, rush = q > 2.05 || q < -.2 ? 2.6 : 1, sp = pace(t > w0 ? w0 : w0 - 1e-4) * rush; w0 += clamp(t - w0, -sp * dt, sp * dt); if (Math.abs(t - w0) < .0005) w0 = t;
        P = rest(g); change(P, g, g + 1, w0); if (live) moments(g, g + 1, a, w0); cur = P.act; mark(w0 >= 2.8 ? g + 1 : w0 < 1.55 ? g : -1); if (q > gaps[g].h / vh + .5 || q < .02) { if (w0 === 2.8 || w0 === 0) g0 = null; }
      } else { cur = 0; for (let k = 1; k <= LAST; k++) if (y >= gaps[k - 1].y + gaps[k - 1].h - vh * .6) cur = k; g0 = null; P = rest(cur); mark(cur); }
      root.classList.toggle("mid", g0 !== null && w0 > .5 && w0 < 2.6 && (q > 2.05 || q < -.2));
    }
    live = true;
    // in Experience the drifting symbols line up along the borders of the job under the pointer
    const r = row && !jump && cur === 2 && g0 === null ? row.getBoundingClientRect() : null; pt.rowOn = !!r; if (r) { const k = pt.rowW < .05 ? 1 : 1 - Math.exp(-dt * 11), t = [r.left, r.right, r.top, r.bottom]; pt.row = pt.row.map((v, i) => i < 2 ? t[i] : lerp(v, t[i], k)); }
    const bx = $(cur === 2 ? "#tl" : cur === 1 ? ".pmd" : cur === 4 ? "#hob" : ".rgrid").getBoundingClientRect(); pt.box = cur === 5 ? [-1e4, 1e5] : [bx.left, bx.right];
    if (cur < 2) { const o = 1 - seg(y / vh, .02, .22), o2 = 1 - seg(y / vh, .20, .46); for (const e of land) e.style.opacity = o; h2.style.opacity = o2; }
    setFly(P.fi, P.fk); const nm = P.fi === 0 || (P.title > 0 && (P.wa === 0 || P.wb === 0)) ? "hidden" : ""; if (h2.style.visibility !== nm) h2.style.visibility = nm;
    // when nothing is changing, half the frames are plenty for a drifting background
    const calm = !jump && g0 === null && y === step.y && pt.shk < .2 && !pt.hits.length && !(pt.hand > .02 && cur !== 0) && !r; step.y = y; step.n = (step.n | 0) + 1; step.acc = (step.acc || 0) + dt; if (calm && dt < .02 && step.n % 2) return; pt.frame(calm ? Math.min(.05, step.acc) : dt, P); step.acc = 0;
  }
  const land = $$(".landing .lrow, .landing .lrule, .landing .ldown, .landing .lk");
  let row = null; $$(".job").forEach(j => { j.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") row = j; }); j.addEventListener("pointerleave", () => { if (row === j) row = null; }); });
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; const x = e.clientX / innerWidth * 2 - 1, y = 1 - e.clientY / pt.h * 2; if (pt.hand < .02) pt.m = [x, y]; pt.mt = [x, y]; pt.handT = e.clientY > innerHeight - DOCK || e.clientY < BAR ? 0 : 1; }, { passive: true }); root.addEventListener("pointerleave", () => { pt.handT = 0; });

  let on = false, raf = 0; const start = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }; function loop(now) { if (!on) return; raf = requestAnimationFrame(loop); if (window.__hold) return; const dt = Math.min(.05, (now - (prev || now)) / 1000) || .016; prev = now; inapp() ? step(dt) : deskStep(dt); }
  // ---------- the desktop: tiles answer to the cursor, to clicks and to fingers ----------
  let half = 0; const deskStep = dt => { half += dt; if (half < .015) return; pt.desk(Math.min(.05, half)); half = 0; };
  addEventListener("pointermove", e => { if (inapp() || !pt.D) return; pt.D.ptr = { x: e.clientX, y: e.clientY, on: 1 }; }, { passive: true }); addEventListener("pointerdown", e => { if (!inapp()) pt.wave(e.clientX, e.clientY); }, { passive: true });
  let state = ""; const wake = () => { const v = inapp(), now = document.hidden ? "" : v ? "app" : "desk"; if (now === state) return; const was = on; state = now; on = !!now; if (!v) { if (live) setFly(null); live = false; jump = null; g0 = null; root.classList.remove("hop", "mid"); if (on && !was) { prev = 0; start(); } return; } root.classList.remove("hop", "mid"); jump = null; g0 = null; tabNow = -1; prev = 0; measure(); live = false; if (!was) start(); };
  new MutationObserver(wake).observe(root, { attributes: true, attributeFilter: ["class"] }); document.addEventListener("visibilitychange", wake);
  window.__step = dt => inapp() ? step(dt) : pt.desk(dt); window.__pt = pt; window.__st = () => ({ cur, g0, w0, jump });

  // titles are measured while the visitor is still on the desktop
  (async () => { for (let i = 0; i <= LAST; i++) { try { await Promise.race([document.fonts.load(`100px "${WORDS[i][1]}"`, WORDS[i][0]), new Promise(r => setTimeout(r, 5000))]); } catch (e) {} await new Promise(r => setTimeout(r, 60)); pt.word(i); } window.__words = 1; })();
  // things settle in as they arrive
  root.classList.add("rv"); const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting || !inapp() || (root.classList.contains("hop") && !(jump && jump.moved))) return; io.unobserve(e.target); e.target.classList.add("in"); }), { threshold: .06, rootMargin: "0px 0px -11% 0px" });
  $$(".job,.rpic").forEach(e => io.observe(e));
  wake();
}
