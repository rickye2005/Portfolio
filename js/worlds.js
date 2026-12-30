// What happens behind the pages of the portfolio window: one quiet landscape that every section shows in its own way,
// and section titles made out of the section you are leaving: its own texture gathers into the next word, slams solid, then drops into its tab.
import { VERT, TERRAIN, FRAG, SIM, DESK, PITCH, atlas, wordField } from "./shader.js?v=10";
import { HEIGHT, SEWV, SEWF, GRAIN } from "./matter.js?v=3";
import { ROBOT } from "./robot.js?v=1";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), seg = (v, a, b) => clamp((v - a) / (b - a)), sm = t => t * t * (3 - 2 * t), lerp = (a, b, k) => a + (b - a) * k;
const IDS = ["home", "projects", "experience", "resume", "interests", "contact"], LAST = IDS.length - 1, BAR = 38, DOCK = 54;
// every title has its own typeface: [word, font family, softened edges]
const WORDS = [["RICK YE", "BBH Bogle"], ["PROJECTS", "T Projects"], ["EXPERIENCE", "BBH Bogle"], ["RESUME", "T Resume"], ["INTERESTS", "T Interests"], ["CONTACT", "T Contact", 3]];
const WHITE = [.96, .96, .97], BLACK = [.035, .035, .04], INK = [WHITE, WHITE, WHITE, WHITE, WHITE, BLACK];
// the symbols. a: strand, place on the strand, random, layer (0 always there, the others only join to spell a word); b: this particle's spot in the word, and whether it stays there
const FLOWV = `attribute vec4 a; attribute vec3 b; attribute vec2 c; uniform vec2 uRes,uBox,uMouse; uniform vec4 uRow; uniform vec3 uC; uniform vec2 uClip,uPg; uniform float uRowW,uDpr,uT,uW,uCalm,uHand,uG,uCell,uNr,uWan,uUp,uDv; varying float vA,vI,vH;
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
// how loud it is at one place in the spectrum at one moment: a beat, a few hills that swell and trade places, and a restless top end
float loud(float x, float t){ float bt=fract(t*2.05), bar=floor(t*2.05), kick=exp(-bt*3.6)*(.72+.28*sin(bar*2.4)), sn=exp(-fract(t*1.025+.5)*4.4), hill=0.;
  hill+=1.15*kick*exp(-pow((x+.36)/.12,2.)); hill+=.95*sn*exp(-pow((x-.40-.07*sin(t*.7))/.10,2.)); hill+=1.5*pow(vn(vec2(x*4.4+3.+t*.25,t*1.3)),3.6); hill+=.75*pow(vn(vec2(x*10.-t*.5,t*2.6)),3.2)*(.45+kick+.6*sn);
  return hill*(.62+.80*vn(vec2(x*15.,t*6.)))+.030*vn(vec2(x*24.,t*7.)); }
float rise(float x, float v, float px){ float gr=clamp(uUp*1.9-abs(x)*.55-(1.-v)*.35,0.,1.), up=loud(x,uT-(1.-v)*.62)*mix(.58,1.,v); vec2 mp=(uMouse*.5+.5)*uRes;
  up+=.50*uHand*exp(-pow((px-mp.x)/(uRes.x*.045),2.))*(.6+.6*vn(vec2(x*15.,uT*6.)))*mix(.4,1.,v)*smoothstep(.40,.55,mp.y/uRes.y); return (1.-exp(-up*1.30))*gr; }
float zz(float v){ return mix(1.62,1.,v); } float floorY(float v){ return uRes.y*(uRes.x<uRes.y?mix(.605,.455,pow(v,1.12)):mix(.690,.520,pow(v,1.12))); }
void main(){ float r=a.x, i=a.y, r1=fract(a.z*91.7), t=uT*(.095+.02*sin(r*3.1))+r*7.31-i*(2.5+.5*sin(r*1.9));
  float ph=.65*sin(r*2.3)+.5*sin(uT*.07+r*1.9), T=t+r*1.7; vec2 p=vec2(.5+(.37+.13*sin(r*5.1))*sin(T)+.06*sin(T*2.+r*4.), .5+(.36+.11*sin(r*3.7+1.))*cos(T+ph)+.07*sin(T*2.+r*2.6));
  vec2 px=p*uRes; px+=vec2(sin(i*34.-uT*1.4+r*2.),cos(i*29.-uT*1.2+r))*3.*smoothstep(.0,.3,i);
  vec2 m=(uMouse*.5+.5)*uRes, d=px-m; float l=length(d); px+=normalize(d+.001)*30.*exp(-l*l/12000.)*uHand;
  float rw=0.; if(r<1.5&&uRowW>.001&&a.w<.5){ float q=fract(i+uT*.018*(r<.5?1.:-1.)); vec2 g=vec2(mix(uRow.x,uRow.y,q), r<.5?uRow.z:uRow.w); rw=clamp(uRowW*1.6-.6*abs(q-.5)*2.,0.,1.); rw=rw*rw*(3.-2.*rw); px=mix(px,g,rw); }
  float land=0., up=0.; if(a.w>.5&&uWan>.5){ // the hills: the nearest row is what is playing now, and each row behind it is a moment older
    float v=c.y, x=c.x, hid=0., A=min(uRes.y*.355,uRes.x*.50); px.x=uRes.x*(.5+x*.66/zz(v)); up=rise(x,v,px.x); px.y=floorY(v)+up*A;
    for(int k=1;k<5;k++){ float n=v+float(k)*uDv; if(n<1.001) hid=max(hid,smoothstep(-2.,9.,floorY(n)+rise((px.x/uRes.x-.5)*zz(n)/.66,n,px.x)*A-px.y)); } // a nearer ridge hides what is behind it
    land=clamp(uUp*1.9-abs(x)*.55-(1.-v)*.35,0.,1.)*mix(.13,1.,smoothstep(.03,.52,up))*mix(.34,1.,v)*(1.-.93*hid); }
  float inside=smoothstep(uBox.x-70.,uBox.x+30.,px.x)*smoothstep(uBox.y+70.,uBox.y-30.,px.x);
  float k=clamp(uG*1.95-.60*mix(i,r1,.45),0.,1.), e=k*k*(3.-2.*k); // the head of each strand goes first and the rest follows it in
  vec2 w=uC.xy+b.xy*uC.z, v=w-px; px=mix(px,w,e)+vec2(-v.y,v.x)*.07*sin(e*3.14159)*(a.z-.25);
  float rest=pow(1.-i,.8)*smoothstep(0.,.02,i+.012)*.55*uW*mix(1.,mix(1.,.50,inside),uCalm)*step(r,uNr*.20)*.62*uWan; rest=mix(rest,.5*uW,rw); vH=max(max(smoothstep(.75,.0,i),rw*.9),e);
  rest=a.w>.5?land*.90*uW:rest; vH=max(vH,smoothstep(.12,.62,up)*step(.01,land)); vA=mix(rest,.97*uW,smoothstep(.0,.55,e))*mix(1.,b.z,smoothstep(.80,1.,e)); 
  float su=px.y-uClip.y, sb=uClip.x-px.y, sd=max(su,sb); vA*=1.-smoothstep(-10.,4.,sd)*max(smoothstep(.2,.6,e), (su>sb?uPg.x:uPg.y)>.5?1.:0.); vI=floor(mod(a.z*32.+floor(uT*.5+i*26.+r)+floor(up*7.),32.));
  gl_Position=vec4(px/uRes*2.-1.,0.,1.); float big=uCell*uC.z; gl_PointSize=mix(a.w>.5&&uWan>.5?mix(6.,9.6,c.y)*(.90+.75*up)*clamp(uRes.x/1300.,.80,1.25):mix(mix(9.,15.,pow(1.-i,1.2)),9.5,rw),max(big*1.16,5.),e)*uDpr; }`;
const FLOWF = `precision highp float; uniform sampler2D uGly; varying float vA,vI,vH; void main(){ if(vA<.004) discard; vec2 l=vec2(gl_PointCoord.x,1.-gl_PointCoord.y); float g=texture2D(uGly,(vec2(mod(vI,8.),floor(vI/8.))+l*.96+.02)/vec2(8.,4.)).r; gl_FragColor=vec4(mix(vec3(.42,.42,.44),vec3(.97),vH*vH),g*vA); }`;

const beat = (t, n) => Math.sin(t * Math.PI * 2 / n) * Math.sin(Math.PI * t / n); // one slow push up and one down, so a single thick swell goes out and the surface ends level
class Painter {
  constructor(cv) {
    this.cv = cv; this.low = matchMedia("(pointer: coarse)").matches; const g = this.g = cv.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
    if (!g || !(g.getExtension("EXT_color_buffer_float") || g.getExtension("EXT_color_buffer_half_float"))) throw new Error("WebGL2 not available");
    this.pTer = this.prog(VERT, TERRAIN); this.pHgt = this.prog(VERT, HEIGHT); this.pSew = this.prog(SEWV, SEWF); this.hx = {}; this.pMain = this.prog(VERT, FRAG); this.pFlow = this.prog(FLOWV, FLOWF); this.pDesk = this.prog(VERT, DESK); this.pSim = this.prog(VERT, SIM); this.pBot = this.prog(VERT, ROBOT);
    this.vq = g.createVertexArray(); g.bindVertexArray(this.vq); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    const nr = this.low ? 6 : 11, ni = this.low ? 60 : 96, nl = 4, a = new Float32Array(nr * ni * nl * 4); for (let r = 0, k = 0; r < nr; r++) for (let i = 0; i < ni; i++) for (let l = 0; l < nl; l++, k++) a.set([r, (i + l / nl * .9) / ni, Math.random(), l], k * 4);
    this.nr = nr; this.nf = nr * ni * nl; this.vf = g.createVertexArray(); g.bindVertexArray(this.vf); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, a, g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0);
    const rows = this.rows = this.low ? 11 : 16, cols = Math.floor(nr * ni * (nl - 1) / rows), c = new Float32Array(this.nf * 2); for (let k = 0, q = 0; k < this.nf; k++) if (a[k * 4 + 3]) { const m = (q * 37) % (rows * cols), y = Math.floor(m / cols), x = m % cols; q++; c.set([((x + (y % 2) * .5) / (cols - .5) * 2 - 1) * 1.02, y / (rows - 1)], k * 2); } // where each symbol sits in the landscape: across, and near or far
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, c, g.STATIC_DRAW); g.enableVertexAttribArray(2); g.vertexAttribPointer(2, 2, g.FLOAT, false, 0, 0); this.up = 0;
    this.lea = this.tex(); { const p = this.prog(VERT, GRAIN), fb = g.createFramebuffer(); g.bindTexture(g.TEXTURE_2D, this.lea); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, 1024, 1024, 0, g.RGBA, g.UNSIGNED_BYTE, null); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.lea, 0); g.viewport(0, 0, 1024, 1024); g.bindVertexArray(this.vq); g.useProgram(p.p); g.drawArrays(g.TRIANGLES, 0, 3); g.bindFramebuffer(g.FRAMEBUFFER, null); g.deleteFramebuffer(fb); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); for (const w of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, w, g.REPEAT); }
    this.gly = this.tex(); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, atlas(this.low ? 48 : 64)); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    this.ter = this.tex(); this.fb = g.createFramebuffer(); this.scale = 1; this.slow = 0; this.t = 0; this.shk = 0; this.hits = []; this.hand = 0; this.handT = 0; this.bump = 0; this.m = [0, 0]; this.mt = [0, 0]; this.words = []; this.row = [0, 0, 0, 0]; this.rowW = 0; this.rowOn = false; this.fl = 1; this.box = [0, 0];
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); this.dead = true; root.classList.remove("worlds"); root.classList.add("flat"); });
    this.resize();
  }
  prog(v, f) {
    const g = this.g, p = g.createProgram(), sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); g.attachShader(p, o); };
    sh(g.VERTEX_SHADER, "#version 300 es\n#define attribute in\n#define varying out\n#define texture2D texture\n" + v); sh(g.FRAGMENT_SHADER, "#version 300 es\n#define varying in\n#define texture2D texture\n#define gl_FragColor oCol\n" + f.replace(/^\s*precision highp float;/, "precision highp float; out vec4 oCol;"));
    g.bindAttribLocation(p, 0, "position"); g.bindAttribLocation(p, 0, "a"); g.bindAttribLocation(p, 1, "b"); g.bindAttribLocation(p, 2, "c"); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p));
    const u = {}; for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i < n; i++) { const nm = g.getActiveUniform(p, i).name; u[nm] = g.getUniformLocation(p, nm); } return { p, u };
  }
  tex() { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; }
  word(i) { const g = this.g, [txt, font, soft] = WORDS[i], f = wordField(txt, `"${font}"`, soft || 0); f.tex = this.tex(); g.pixelStorei(g.UNPACK_ALIGNMENT, 4); g.texImage2D(g.TEXTURE_2D, 0, g.R16F, f.W, f.H, 0, g.RED, g.FLOAT, f.d); this.spots(f); this.sew(f); delete f.d; this.words[i] = f; }
  // the word as a mosaic on an even grid inside the letters, column by column so each strand fills its own stretch.
  // b: x, y, and 1 for the symbol that stays in a square that several arrive at
  spots(f) {
    const { d, W, H } = f, n = this.nf, g = this.g, max = this.low ? 690 : 890; let a = 0; for (let k = 0; k < d.length; k++) if (d[k] < 0) a++; const at = (x, y) => d[Math.min(H - 1, Math.max(0, Math.round(y))) * W + Math.min(W - 1, Math.max(0, Math.round(x)))];
    let c = Math.sqrt(a / max), o; for (;; c *= 1.025) { o = []; for (let x = c / 2, q = 0; x < W; x += c, q++) { const col = []; for (let y = c / 2; y < H; y += c) if (at(x, y) * W < c * .26) col.push([x / W - .5, (y - H / 2) / W]); if (q % 2) col.reverse(); o.push(...col); } if (o.length <= max) break; }
    const b = new Float32Array(n * 3); let last = -1; for (let k = 0; k < n; k++) { const t = Math.floor(k * o.length / n); b.set([o[t][0], o[t][1], t === last ? 0 : 1], k * 3); last = t; }
    f.vb = g.createBuffer(); f.cell = c / W; g.bindVertexArray(null); g.bindBuffer(g.ARRAY_BUFFER, f.vb); g.bufferData(g.ARRAY_BUFFER, b, g.STATIC_DRAW);
  }
  // walks around every letter a little way outside its edge and sets down a stitch at even steps: x, y, direction
  sew(f) {
    const { d, W, H } = f, iso = .0098, L = f.ln = .0215, seen = new Uint8Array(W * H), out = [], g = this.g, at = (x, y) => { x = Math.min(W - 2, Math.max(0, x)); y = Math.min(H - 2, Math.max(0, y)); const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * W + i; return (d[k] * (1 - u) + d[k + 1] * u) * (1 - v) + (d[k + W] * (1 - u) + d[k + W + 1] * u) * v; };
    for (let y0 = 3; y0 < H - 3; y0 += 3) for (let x0 = 3; x0 < W - 3; x0++) {
      if (seen[y0 * W + x0] || Math.abs(at(x0, y0) - iso) * W > .7) continue; let x = x0, y = y0, len = 0; const path = [];
      for (let k = 0; k < 6000; k++) { const a = at(x + 3, y) - at(x - 3, y), b = at(x, y + 3) - at(x, y - 3), m = Math.hypot(a, b) || 1, e = (at(x, y) - iso) * W * .8; x += -b / m - a / m * e; y += a / m - b / m * e; path.push([x, y, Math.atan2(a, -b)]); len++; for (let v = -4; v <= 4; v++) for (let u = -4; u <= 4; u++) { const q = Math.round(y + v) * W + Math.round(x + u); if (q >= 0 && q < seen.length) seen[q] = 1; } if (len > 40 && Math.hypot(x - path[0][0], y - path[0][1]) < 1.6) break; }
      const n = Math.round(path.length / (L * W)); if (n < 3 || path.length > 5900) continue; const pick = Array.from({ length: n }, (_, k) => { const q = path[Math.floor(k * path.length / n)], ox = Math.sin(q[2]), oy = -Math.cos(q[2]); return at(q[0] + ox * .011 * W, q[1] + oy * .011 * W) < iso + .0075 || at(q[0] + ox * .034 * W, q[1] + oy * .034 * W) < iso + .010 ? null : q; });
      for (let k = 0; k < n; k++) { const q = pick[k]; if (!q) continue; let run = 1; for (let u = 1; u < 3 && pick[(k + u) % n]; u++) run++; for (let u = 1; u < 3 && pick[(k - u + n * 2) % n]; u++) run++; if (run > 2) out.push(q[0] / W - .5, (q[1] - H / 2) / W, q[2], k / n); } // never a lone stitch or two
    }
    f.sb = g.createBuffer(); f.sn = out.length / 4; g.bindVertexArray(null); g.bindBuffer(g.ARRAY_BUFFER, f.sb); g.bufferData(g.ARRAY_BUFFER, new Float32Array(out), g.STATIC_DRAW);
  }
  resize() {
    const g = this.g, w = this.w = innerWidth, h = this.h = this.cv.clientHeight || innerHeight, cap = this.low ? 1.6e6 : 4.2e6; this.dpr = Math.min(Math.min(devicePixelRatio || 1, this.low ? 1.75 : 2), Math.sqrt(cap / (w * h))) * this.scale;
    this.cv.width = Math.round(w * this.dpr); this.cv.height = Math.round(h * this.dpr); this.tw = Math.ceil(w / 3); this.th = Math.ceil(h / 3); const hs = Math.max(.42, Math.min(1, this.dpr * .62)); this.hw = Math.round(w * hs); this.hh = Math.round(h * hs); g.bindTexture(g.TEXTURE_2D, this.ter); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, this.tw, this.th, 0, g.RGBA, g.HALF_FLOAT, null);
    g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.ter, 0); g.bindFramebuffer(g.FRAMEBUFFER, null);
    this.S = Math.min(w * (w < 700 ? .94 : .86) / .872, h * .46 / .32 * (w < 700 ? .9 : 1)); this.cy = (innerHeight - DOCK + BAR) / 2; if (this.D) this.D.fresh = true;
  }
  // something heavy lands: a ripple runs out through the terrain and the page gives a little
  hit(x, y, a) { this.hits.push({ x, y, a: a * .10, age: 0 }); this.shk = Math.max(this.shk, a * 1.5); }
  frame(dt, P) {
    if (this.dead) return; const g = this.g, k = 1 - Math.exp(-dt * (P.act === 2 ? 20 : 7)), H = this.h; this.t += dt; this.m = this.m.map((v, i) => lerp(v, this.mt[i], k)); this.hand = lerp(this.hand, this.handT, 1 - Math.exp(-dt * 6)); this.bump = lerp(this.bump, P.act === 3 ? this.handT : 0, 1 - Math.exp(-dt * 5)); this.up = P.wan ? Math.min(1, this.up + dt / 1.7) : this.up; this.rowW = lerp(this.rowW, this.rowOn ? 1 : 0, 1 - Math.exp(-dt * 6));
    this.hits.forEach(h => h.age += dt); this.hits = this.hits.filter(h => h.age < 2.6).slice(-2); this.shk *= Math.exp(-dt * 13); const hv = i => { const h = this.hits[i]; return h ? [h.x, H - h.y, h.age, h.a] : [0, 0, 9, 0]; }, rs = () => (Math.random() - .5) * this.shk;
    const set = (p, o) => { g.useProgram(p.p); for (const n in o) { const l = p.u[n], v = o[n]; if (!l) continue; if (typeof v === "number") g.uniform1f(l, v); else if (v.int !== undefined) g.uniform1i(l, v.int); else g["uniform" + v.length + "fv"](l, v); } }, bind = (u, t) => { g.activeTexture(g.TEXTURE0 + u); g.bindTexture(g.TEXTURE_2D, t); };
    const q2 = v => Math.round(v * this.dpr / 2) * 2 / this.dpr, clip = P.clip ? P.clip.map(q2) : [-1e5, 1e5]; this.fl = Math.min(1, this.fl + dt / .6);
    const base = { uClip: clip, uPg: P.pg || [P.A, P.B], uRes: [this.w, H], uMouse: this.m, uT: this.t, uScroll: P.scroll, uDpr: this.dpr, uCalm: P.calm, uHand: this.hand, uBox: this.box }; g.disable(g.BLEND); g.bindVertexArray(this.vq);
    if (P.A || P.B) { g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.viewport(0, 0, this.tw, this.th); set(this.pTer, { ...base, uBump: this.bump, uHitA: hv(0), uHitB: hv(1) }); g.drawArrays(g.TRIANGLES, 0, 3); g.bindFramebuffer(g.FRAMEBUFFER, null); }
    const a = this.words[P.wa] || this.words[1] || this.words[0], b = this.words[P.wb] || a; if (a) { bind(0, a.tex); bind(1, b.tex); } bind(2, this.gly);
    const pc = [this.w / 2, H - this.cy, P.S], see = [P.A, P.B, ...(P.clip ? P.pg : [])], M = P.mat || {}; // the height of the liquid (2) and of the padding (4), when either is on screen
    for (const k of [2, 3, 4]) if (see.includes(k) || (k === 2 && M.gt > 0)) {
      const u = k === 2 ? 4 : k === 3 ? 6 : 5, hx = this.hx[k] ||= { t: this.tex() }; g.activeTexture(g.TEXTURE0 + u); g.bindTexture(g.TEXTURE_2D, hx.t); if (hx.w !== this.hw || hx.h !== this.hh) { hx.w = this.hw; hx.h = this.hh; g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, hx.w, hx.h, 0, g.RGBA, g.HALF_FLOAT, null); }
      g.bindTexture(g.TEXTURE_2D, null); g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, hx.t, 0); g.viewport(0, 0, hx.w, hx.h); const wd = a ? (k === 2 ? M.goo : k === 3 ? M.lea : M.pad) || 0 : 0;
      set(this.pHgt, { ...base, uKd: { int: k }, uWA: { int: 0 }, uWB: { int: 1 }, uE: P.e, uC: pc, uWd: wd, uGt: M.gt || 0, uOf: M.of || 0 }); g.drawArrays(g.TRIANGLES, 0, 3);
      if (k > 2 && wd > (k > 3 ? .4 : .02) && a.sn) { g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA); g.bindVertexArray(this.vs ||= g.createVertexArray()); g.bindBuffer(g.ARRAY_BUFFER, a.sb); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0); set(this.pSew, { ...base, uC: pc, uS: P.S, uSc: this.hw / this.w, uLn: a.ln, uWd: k > 3 ? seg(wd, .45, .95) : M.sewn, uTo: k > 3 ? 1 : seg(wd, .04, .82) + (wd > .8 ? .1 : 0) }); g.drawArrays(g.POINTS, 0, a.sn); g.disable(g.BLEND); g.bindVertexArray(this.vq); }
      bind(u, hx.t); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.ter, 0); g.bindFramebuffer(g.FRAMEBUFFER, null);
    }
    bind(3, this.ter); bind(7, this.lea); g.viewport(0, 0, this.cv.width, this.cv.height);
    set(this.pMain, { ...base, uM: P.m, uE: P.e, uTitle: a ? P.title : 0, uFlat: P.flat, uEmerge: 1, uLit: 1, uA: { int: P.A }, uB: { int: P.B }, uWA: { int: 0 }, uWB: { int: 1 }, uGly: { int: 2 }, uTer: { int: 3 }, uH2: { int: 4 }, uH4: { int: 5 }, uH3: { int: 6 }, uLea: { int: 7 }, uShake: [rs(), rs()], uC: [this.w / 2, H - this.cy, P.S], uInk: P.ink, uG: P.gather, uSame: P.same }); g.drawArrays(g.TRIANGLES, 0, 3);
    if (P.flow > .003 && a && (P.wan || this.rowW > .01)) { g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA); g.bindVertexArray(this.vf); g.bindBuffer(g.ARRAY_BUFFER, a.vb); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 3, g.FLOAT, false, 0, 0); set(this.pFlow, { ...base, uGly: { int: 2 }, uW: P.flow * this.fl, uWan: P.wan, uUp: this.up, uDv: 1 / (this.rows - 1), uG: P.swarm, uC: [this.w / 2, H - this.cy, P.S], uCell: a.cell, uNr: this.nr, uRowW: this.rowW, uRow: [this.row[0], this.row[1], H - this.row[2], H - this.row[3]] }); g.drawArrays(g.POINTS, 0, this.nf); }
    if (dt > .026 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - .5); if (this.slow > 45 && this.scale > .5) { this.scale *= .82; this.slow = 0; this.resize(); } // keep it smooth: a notch less detail if frames run long
  }
  // ---------- the desktop: still, and only redrawn while something moves ----------
  pool() { // two small textures that hold the wave, one read while the other is written
    const g = this.g, D = this.D, n = [Math.ceil(this.w / PITCH) + 1, Math.ceil(this.h / PITCH) + 1]; if (D.n && D.n[0] === n[0] && D.n[1] === n[1]) return;
    D.n = n; D.t = [0, 1].map(k => { const t = D.t ? D.t[k] : this.tex(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, n[0], n[1], 0, g.RGBA, g.HALF_FLOAT, new Uint16Array(n[0] * n[1] * 4)); return t; });
  }
  solids(steps) { // what stands on the desktop: windows, icons, the taskbar. New ones land with a small wave, moving ones push, closing ones let go
    const D = this.D, seen = new Map(), P = PITCH, vis = e => e.checkVisibility ? e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) : e.offsetWidth > 0;
    for (const e of $$("#gate.on .login,#desk .win,#pwr-dlg .pbox,#desk .ic,#desk .task,#apptask")) { if (seen.size > 10 || !vis(e)) continue; const b = e.getBoundingClientRect(); if (b.width > 8 && b.height > 8) seen.set(e, [b.left / P, b.top / P, b.right / P, b.bottom / P]); }
    const drop = (o, n, a) => { if (o.z) return; o.z = o.n = n; o.a = a; D.awake = 5; };
    for (const [e, q] of seen) {
      let o = D.box.get(e); if (o) o.gone = false; const login = e.matches(".login"); if (!o) { D.box.set(e, o = { q, z: 0, on: 1 }); if (login) drop(o, 44, .040); else if (e.matches(".win,.pbox") && D.box.size > 1) drop(o, 40, .020); }
      const a = q.map((x, i) => x - o.q[i]), far = Math.max(...a.map(Math.abs)); o.q = q; o.v = [0, 0]; if (far > .02) D.awake = 5;
      if (far > 16) drop(o, 40, .020); else if (far > .02) o.v = [(a[0] + a[2]) / 2, (a[1] + a[3]) / 2].map(x => clamp(x / steps * .13, -.07, .07));
    }
    for (const [e, o] of D.box) if (!seen.has(e)) { if (!o.gone) { o.gone = true; o.v = [0, 0]; o.z = 0; if (e.matches(".login")) drop(o, 44, .040); else if (e.matches(".win,.pbox")) drop(o, 40, .020); } if (!o.z) D.box.delete(e); } // it stays solid until its last wave has left
  }
  desk(dt) {
    const D = this.D ||= { fresh: true, awake: 0, box: new Map(), acc: 0, n: null, at: null, to: null, press: 0, down: false, kick: 0, amp: 0, bot: null, tick: 0, age: 0 }; if (this.dead) return;
    D.age += dt; const B = this.robot(dt); const ready = this.words[0] || D.age > 2.5; D.awake = Math.max(0, D.awake - dt); D.acc = Math.min(D.acc + dt * 120, 7); const steps = Math.floor(D.acc), was = D.awake > 0; D.acc -= steps;
    if (ready && steps && (was || D.tick++ % 8 === 0)) this.solids(steps);
    if (!D.awake && !was && !D.fresh && !B) return;
    const g = this.g; this.pool(); g.disable(g.BLEND); g.bindVertexArray(this.vq);
    if (D.fresh && !D.awake) for (const t of D.t) { g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, D.n[0], D.n[1], 0, g.RGBA, g.HALF_FLOAT, new Uint16Array(D.n[0] * D.n[1] * 4)); }
    if (D.awake && steps) {
      const p = this.pSim, rc = new Float32Array(48), rv = new Float32Array(48), a = D.at || D.to || [-99, -99], b = D.to || a, len = Math.hypot(b[0] - a[0], b[1] - a[1]), go = len > .01 && len < 60, m = $(".marq"), sel = m ? m.getBoundingClientRect() : null;
      if (D.down || D.press > 0) { D.press += dt; if (!D.down && D.press > .05) { D.amp = Math.min(.17, .085 + D.press * .07); D.kick = 40; D.press = 0; } if (D.press) D.awake = Math.max(D.awake, 5); }
      g.useProgram(p.p); g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.viewport(0, 0, D.n[0], D.n[1]); g.uniform1i(p.u.uS, 0); g.uniform2f(p.u.uN, D.n[0], D.n[1]); g.uniform4fv(p.u.uSel, sel ? [sel.left, sel.top, sel.right, sel.bottom].map(x => x / PITCH) : [0, 0, -1, -1]);
      for (let k = 0; k < steps; k++) {
        rc.fill(-99); rv.fill(0); let i = 0; for (const o of D.box.values()) { if (i > 11) break; rc.set(o.q, i * 4); rv.set([o.v[0], o.v[1], o.z ? o.a * beat(o.n - o.z, o.n) : 0, o.on], i * 4); if (o.z) o.z--; i++; }
        const l = k / steps, n = (k + 1) / steps; g.uniform4fv(p.u["uRc[0]"], rc); g.uniform4fv(p.u["uRv[0]"], rv); g.uniform4f(p.u.uPt, lerp(a[0], b[0], go ? l : 1), lerp(a[1], b[1], go ? l : 1), lerp(a[0], b[0], go ? n : 1), lerp(a[1], b[1], go ? n : 1));
        g.uniform1f(p.u.uKick, D.kick ? D.amp * beat(40 - D.kick, 40) : 0); if (D.kick) D.kick--;
        g.uniform4f(p.u.uPk, go ? Math.min(.014, len / steps * .011) : 0, D.press && !sel ? Math.min(1.5, .25 + D.press * 1.6) : 0, go ? .16 : 0, .986);
        g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, D.t[1], 0); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, D.t[0]); g.drawArrays(g.TRIANGLES, 0, 3); D.t.reverse();
      }
      g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.ter, 0); g.bindFramebuffer(g.FRAMEBUFFER, null); D.at = D.to;
    }
    D.fresh = false; const p = this.pDesk, R = D.bot, bind = (u, t) => { g.activeTexture(g.TEXTURE0 + u); g.bindTexture(g.TEXTURE_2D, t); };
    if (R && B) { // the model, two points for every slash
      const q = this.pBot, n = [R.nx * 2, R.ny * 2]; R.t ||= this.tex(); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, R.t); if (R.tw !== n[0] || R.th !== n[1]) { [R.tw, R.th] = n; g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, n[0], n[1], 0, g.RGBA, g.UNSIGNED_BYTE, null); }
      g.bindTexture(g.TEXTURE_2D, null); g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, R.t, 0); g.viewport(0, 0, n[0], n[1]); g.useProgram(q.p); g.uniform2f(q.u.uLook, R.x, R.y); g.uniform1f(q.u.uT, R.br); g.drawArrays(g.TRIANGLES, 0, 3);
      g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.ter, 0); g.bindFramebuffer(g.FRAMEBUFFER, null);
    }
    bind(0, D.t[0]); if (R && R.t) bind(1, R.t); g.viewport(0, 0, this.cv.width, this.cv.height); g.useProgram(p.p); g.uniform1i(p.u.uS, 0); g.uniform1i(p.u.uRb, 1);
    g.uniform2f(p.u.uRes, this.w, this.h); g.uniform2f(p.u.uN, D.n[0], D.n[1]); g.uniform1f(p.u.uDpr, this.dpr); g.uniform1f(p.u.uK, seg(D.awake, 0, .5)); g.uniform1f(p.u.uUp, R ? R.up : 0); if (R) { g.uniform4f(p.u.uRr, R.left, R.top, R.w, R.h); g.uniform2f(p.u.uCl, R.cx, R.cy); } g.drawArrays(g.TRIANGLES, 0, 3);
  }
  // ---------- the robot on the wallpaper ----------
  // where it stands: to the right of the terminal on a wide screen, in the middle above it on a phone
  stand() {
    const R = this.D.bot, W = innerWidth, H = innerHeight - DOCK, wide = W > 1000, h = wide ? Math.min(H * .94, (W * .46) * 1.136) : Math.min(H * .62, W * 1.1), w = h / 1.136, c = Math.max(4.6, h / 108);
    R.cx = c; R.cy = c * 1.5; R.nx = Math.round(w / R.cx); R.ny = Math.round(h / R.cy); R.w = R.nx * R.cx; R.h = R.ny * R.cy; R.left = wide ? Math.min(W - R.w * .985, W * .775 - R.w / 2) : (W - R.w) / 2; R.top = wide ? H - R.h : Math.max(8, H * .03); R.ww = W; R.wh = H; R.moved = true;
  }
  robot(dt) { // true while it has to be drawn again
    const D = this.D, R = D.bot; if (!R) return false; if (R.ww !== innerWidth || R.wh !== innerHeight - DOCK) this.stand(); R.t0 += dt; const up = R.up; R.up = Math.min(1, R.up + dt / 1.5);
    let e = D.to ? [D.to[0] * PITCH, D.to[1] * PITCH] : null; const f = window.__introRunning && $("#mouse"); if (f && f.style.opacity === "1") { const b = f.getBoundingClientRect(); e = [b.left, b.top]; } // while the intro is moving its own cursor, it watches that one
    const hx = R.left + R.w * .5, hy = R.top + R.h * .175, far = Math.max(420, R.h * .72), on = sm(seg(R.t0, 1.0, 1.9)); // it wakes with its head down, then looks up at you
    const tx = e ? clamp(Math.atan2(e[0] - hx, far), -1.02, 1.02) : 0, ty = e ? clamp(Math.atan2(e[1] - hy, far * 1.1), -.42, .62) : 0, gx = tx * on, gy = lerp(.60, ty, on), k = Math.min(dt, .04);
    R.vx += ((gx - R.x) * 70 - R.vx * 15) * k; R.vy += ((gy - R.y) * 70 - R.vy * 15) * k; R.x += R.vx * k; R.y += R.vy * k; // a head with some weight to it
    R.still = Math.abs(gx - R.x) + Math.abs(gy - R.y) + Math.abs(R.vx) + Math.abs(R.vy) < .004 ? R.still + dt : 0; const live = 1 - seg(R.still, 6, 8); R.br += dt * live; const go = up < 1 || R.still < 8 || R.moved; R.moved = false; if (!go) return false; R.n = (R.n | 0) + 1; return up < 1 || R.still < .1 || dt > .02 || R.n % 2 === 0; // it breathes for a while, then stands still
  }
  boot() { const D = this.D; if (!D || this.dead || D.bot) return !!D; D.bot = { up: 0, t0: 0, x: 0, y: .6, vx: 0, vy: 0, br: 0, still: 0 }; this.stand(); D.awake = 5; return true; }
  touch(x, y, jump) { const D = this.D; if (!D) return; D.to = [x / PITCH, y / PITCH]; if (jump || !D.at) D.at = D.to; D.awake = 5; }
  press(on) { const D = this.D; if (!D) return; D.down = on; if (on) D.press = Math.max(D.press, .001); D.awake = 5; }
}

// ---------- setting up ----------
const still = matchMedia("(prefers-reduced-motion: reduce)").matches, cv = $("#world"); let pt = null;
if (!still) try { pt = new Painter(cv); } catch (e) { console.warn("Plain backgrounds:", e.message); }
root.classList.add(pt ? "worlds" : "flat");
if (pt) run();

function run() {
  const fly = $("#fly"), ft = $("#fly text"), tabs = $$("#apps a"), h2 = $("#h-home"), S = () => window.SFX || {}, inapp = () => root.classList.contains("inapp") && !document.hidden;
  let gaps = [], tops = [], vh = 1;
  const measure = () => { if (!inapp()) return; vh = innerHeight; gaps = $$(".chap-in").map(g => { const r = g.getBoundingClientRect(); return { y: r.top + scrollY, h: r.height }; }); tops = IDS.map((id, i) => i ? gaps[i - 1].y + gaps[i - 1].h - BAR - (id === "contact" || (id === "interests" && innerWidth > 1000) ? 0 : Math.min(54, vh * .05)) : 0); };
  new ResizeObserver(measure).observe($("main")); addEventListener("resize", () => { if (pt.w !== innerWidth || Math.abs(pt.h - (cv.clientHeight || innerHeight)) > 1) pt.resize(); pt.cy = (innerHeight - DOCK + BAR) / 2; measure(); });

  // ---------- one title in flight: from its tab (k = 0) to the middle of the screen (k = 1) ----------
  const slot = i => { if (!i) { const r = h2.getBoundingClientRect(), n = h2.querySelectorAll("span"), a = n[0].getBoundingClientRect(), b = n[n.length - 1].getBoundingClientRect(); return { x: (a.left + b.right) / 2, y: r.top + r.height / 2, w: b.right - a.left, name: 1 }; } const r = tabs[i].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width * .66 }; };
  let shown = null, cut = "";
  function setFly(i, k, out) {
    const f = i === null ? null : pt.words[i]; if (!f) { if (shown !== null) { fly.style.visibility = "hidden"; shown = null; } return; }
    if (shown !== i) { shown = i; ft.textContent = WORDS[i][0]; ft.style.fontFamily = `"${WORDS[i][1]}"`; fly.style.visibility = "visible"; }
    // out, for the name on the first page: one even glide to the middle. In: it falls into its tab
    const a = slot(i), W = f.w * pt.S, u = 1 - k, e = out ? sm(k) : 1 - Math.pow(u, 1.9), ey = out ? sm(k) : 1 - Math.pow(u, 2.6), w = a.w * Math.pow(W / a.w, e), s = w / f.w, fs = f.fs * s / f.W;
    ft.setAttribute("font-size", fs.toFixed(2)); ft.setAttribute("x", (lerp(a.x, innerWidth / 2, out ? sm(k) : 1 - Math.pow(u, 1.6)) + f.bx * s).toFixed(2)); ft.setAttribute("y", (lerp(a.y, pt.cy, ey) + f.by * s).toFixed(2));
    ft.style.opacity = a.name ? 1 : seg(k, 0, .1); const y = lerp(a.y, pt.cy, ey); ft.setAttribute("fill", (y > innerHeight - DOCK - 8 && !a.name) || !(INK[i][0] > .5) ? "#09090a" : "#f5f5f7"); // black ink once it is over the white taskbar
  }

  // ---------- the change from section i to section j ----------
  // w: 0 at rest in i, 0 to .86 its texture gathers into the new word, 1 solid, to 1.9 the new theme spreads out from it, 2.28 to 2.8 it falls into its tab.
  const tone = i => INK[i][0] > .5, rest = i => ({ A: i, B: i, m: 0, e: 0, scroll: scrollY, calm: 1, title: 0, flat: 0, S: pt.S, wa: i || 1, wb: i || 1, ink: INK[i], flow: i === 0 || i === 2 ? 1 : 0, wan: i ? 0 : 1, swarm: 0, gather: 0, same: 0, act: i, fi: null, fk: 0, out: false });
  function change(P, i, j, w) {
    P.A = i; P.B = j; P.wa = P.wb = j; P.same = tone(i) === tone(j) ? 1 : 0; P.m = seg(w, 1.06, 1.9); P.flat = 1; if (w <= 1.06) P.B = i;
    const kept = w < 1.06 ? 0 : 1 - seg(w, 2.2, 2.28), made = w < 1.9 ? Math.min(1, w / .98) : 0, wet = i === 1 || i === 2; // the liquid gathers when leaving 1 or 2 and is the title of 2; the padding does both for 4
    P.mat = { goo: Math.max(wet ? made : 0, j === 2 ? kept : 0), pad: i === 4 ? made : j === 4 ? kept : 0, lea: i === 3 ? made : j === 3 ? kept : 0, sewn: j === 3 && w >= 1.06 ? kept : 1, gt: wet && w < 1.9 ? Math.min(1, w) : 0, of: i === 1 && w < 1.9 ? 1 : j === 2 ? 1 - sm(seg(w, 1.9, 2.8)) : 0 };
    P.title = seg(w, .95, 1.03); P.swarm = !i && w < 1.3 ? Math.min(1, w) : 0; P.gather = w <= 1.06 ? Math.min(1, w) : 0; P.wan = i && j ? 0 : 1;
    if (w >= 1.9) { P.A = P.B = P.wa = j; P.m = P.e = 0; P.flat = seg(w, 2.2, 2.28); if (w >= 2.28) { P.title = 0; P.fi = j; P.fk = 1 - seg(w, 2.28, 2.8); } }
    P.ink = w < 1.9 ? INK[i] : INK[j]; P.calm = w < 1.5 ? 1 - seg(w, .25, .8) : seg(w, 2.28, 2.8); P.flow = w < 1.3 ? (!i ? 1 - seg(w, 1, 1.1) : 0) : (!j ? seg(w, 1.6, 2.2) : 0); P.act = w < 1.55 ? i : j; if (P.fi !== null && P.fk <= 0) P.fi = null; P.S = pt.S * (1 + punch);
  }
  let punch = 0;
  const tabHit = (i, a) => { const t = tabs[i], r = t.getBoundingClientRect(); t.classList.remove("springy"); t.classList.add("pressing", "landed"); setTimeout(() => t.classList.remove("pressing"), 90); setTimeout(() => t.classList.remove("landed"), 460); const d = $("#apptask"); d.animate([{ transform: "none" }, { transform: `translateY(${2 * a}px)` }, { transform: "none" }], { duration: 260, easing: "ease-out" }); pt.hit(r.left + r.width / 2, innerHeight - 40, .5 * a); };
  const spring = i => { const t = tabs[i]; t.classList.remove("springy"); void t.offsetWidth; t.classList.add("springy"); setTimeout(() => t.classList.remove("springy"), 300); };
  // sounds and knocks that belong to moments in the change
  function moments(i, j, a, b) {
    const up = q => a < q && b >= q, dn = q => a > q && b <= q;
    if (dn(2.79) && j) { spring(j); S().tup && S().tup(); }
    if (up(1) || dn(2.28)) { punch = .018; pt.hit(innerWidth / 2, pt.cy, 1); S().slam && S().slam(.55); }
    if (up(2.8)) { if (j) tabHit(j, 1); S().slam && S().slam(.35); }
  }
  let cur = 0, tabNow = -1; const mark = i => { if (i === tabNow) return; tabNow = i; tabs.forEach((t, k) => t.setAttribute("aria-current", k === i)); };

  // ---------- clicking a tab: straight from this title to that one ----------
  let jump = null, g0 = null, w0 = 0, live = false, prev = 0;
  function go(id) {
    let j = IDS.indexOf(id); if (id === "top") j = 0; if (j < 0) return false; measure(); if (jump) return true;
    if (j === cur && g0 === null) { scrollTo({ top: tops[j], behavior: "smooth" }); return true; }
    jump = { i: cur, j, w: 0, wait: .15, to: tops[j] }; g0 = null; root.classList.add("hop"); return true;
  }
  window.WORLDS = { go, robot: () => pt.boot() };

  // where in a change the scroll position asks to be: gathering follows your scroll, the slam and the drop always finish at full speed once they start
  const want = (g, q) => { const [a, b, s, c, d, e] = [.64, 1.12, 1.23, 1.32, 1.72, 1.85]; return q < a ? 0 : q < b ? .86 * (q - a) / (b - a) : q < s ? .86 : q < c ? 1.06 : q < d ? lerp(1.06, 1.9, (q - c) / (d - c)) : q < e ? 2.2 : 2.8; };
  const pace = w => w < .86 ? 1.6 : w < 1.06 ? 2 : w < 1.9 ? 2 : w < 2.28 ? 3.2 : 1.55; // units per second

  function step(dt) {
    let P, top = -1e5, bot = 1e5; punch *= Math.exp(-dt * 14); const y = scrollY;
    if (jump) {
      const J = jump, a = J.w; if (J.wait > 0) J.wait -= dt; else J.w = Math.min(2.8, J.w + dt * (J.w < .86 ? 1.55 : J.w < 1.06 ? 2 : J.w < 1.9 ? 1.8 : J.w < 2.28 ? 2.8 : 2)); P = rest(J.i); change(P, J.i, J.j, J.w); moments(J.i, J.j, a, J.w);
      if (J.w > 1.45 && !J.moved) { J.moved = true; cur = J.j; scrollTo({ top: J.to, behavior: "instant" }); measure(); if (Math.abs(tops[J.j] - J.to) > 2) scrollTo({ top: tops[J.j], behavior: "instant" }); }
      mark(J.w < 2.8 ? (J.w < 1.55 ? J.i : -1) : J.j); if (J.w >= (J.j ? 2.8 : 2.5)) root.classList.remove("hop"); if (J.w >= 2.8) { jump = null; cur = J.j; w0 = 0; }
    } else {
      let g = -1, q = 0; for (let k = 0; k < gaps.length; k++) { q = (y - gaps[k].y) / vh + 1; if (q > 0 && q < gaps[k].h / vh + (g0 === k && w0 < 2.8 ? 1 : .55)) { g = k; break; } }
      if (g < 0 && g0 !== null) { // the space between the two pages has left the screen, and its title leaves with it
        const down = y > gaps[g0].y, end = down ? 2.8 : 0;
        if (w0 !== end) { w0 = end; punch = 0; pt.fl = 0; pt.shk = 0; if (down) tabHit(g0 + 1, .5); }
      }
      if (g >= 0) {
        if (g !== g0) { if (g0 !== null || Math.abs(g - cur) > 1 || !live) w0 = want(g, q) > 2.2 ? 2.8 : 0; else w0 = cur > g ? 2.8 : 0; g0 = g; }
        // going back up, the change keeps pace with the hand
        const t = want(g, q), a = w0, sp = t > w0 ? pace(w0) * (q > gaps[g].h / vh ? 2.6 : 1) : pace(w0 - 1e-4) * (1.4 + 2.2 * (w0 - t)); w0 += clamp(t - w0, -sp * dt, sp * dt); if (Math.abs(t - w0) < .0005) w0 = t;
        P = rest(g); change(P, g, g + 1, w0); top = gaps[g].y - y; bot = top + gaps[g].h; P.pg = [g, g + 1]; P.clip = [pt.h - bot, pt.h - top]; if (live) moments(g, g + 1, a, w0); cur = P.act; mark(w0 >= 2.8 ? g + 1 : w0 < 1.55 ? g : -1); if (q > gaps[g].h / vh + .5 || q < .02) { if (w0 === 2.8 || w0 === 0) g0 = null; }
      } else { cur = 0; for (let k = 1; k <= LAST; k++) if (y >= gaps[k - 1].y + gaps[k - 1].h - vh * .6) cur = k; g0 = null; P = rest(cur); mark(cur); }
    }
    live = true;
    // in Experience the drifting symbols line up along the borders of the job under the pointer
    const r = row && !jump && cur === 2 && g0 === null ? row.getBoundingClientRect() : null; pt.rowOn = !!r; if (r) { const k = pt.rowW < .05 ? 1 : 1 - Math.exp(-dt * 11), t = [r.left, r.right, r.top, r.bottom]; pt.row = pt.row.map((v, i) => i < 2 ? t[i] : lerp(v, t[i], k)); }
    const bx = $(cur === 0 ? ".landing" : cur === 2 ? "#tl" : cur === 1 ? ".pmd" : cur === 4 ? "#hob" : ".rgrid").getBoundingClientRect(); pt.box = cur === 5 ? [-1e4, 1e5] : [bx.left, bx.right];
    setFly(P.fi, P.fk, P.out);
    if (P.fi !== null) { // on its way to its tab, a title passes under the page as well
      const c0 = Math.max(0, top), c1 = Math.min(innerHeight, bot), T = innerHeight - DOCK, W = innerWidth, cp = c0 <= 0 && c1 >= T ? "" : `path("M0 ${c0}H${W}V${Math.max(c0, c1)}H0ZM0 ${T}H${W}V${innerHeight}H0Z")`;
      if (cut !== cp) fly.style.clipPath = cut = cp;
    }
    const nm = P.fi === 0 || (P.title > 0 && (P.wa === 0 || P.wb === 0)) ? "hidden" : ""; if (h2.style.visibility !== nm) h2.style.visibility = nm;
    // when nothing is changing, half the frames are plenty for a drifting background
    const calm = !jump && g0 === null && y === step.y && pt.shk < .2 && !pt.hits.length && !(pt.hand > .02) && !r && cur !== 0; step.y = y; step.n = (step.n | 0) + 1; step.acc = (step.acc || 0) + dt; if (calm && dt < .02 && step.n % 2) return; pt.frame(calm ? Math.min(.05, step.acc) : dt, P); step.acc = 0;
  }
  let row = null; $$(".job").forEach(j => { j.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") row = j; }); j.addEventListener("pointerleave", () => { if (row === j) row = null; }); });
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; const x = e.clientX / innerWidth * 2 - 1, y = 1 - e.clientY / pt.h * 2; if (pt.hand < .02) pt.m = [x, y]; pt.mt = [x, y]; pt.handT = e.clientY > innerHeight - DOCK || e.clientY < BAR ? 0 : 1; }, { passive: true }); root.addEventListener("pointerleave", () => { pt.handT = 0; });

  let on = false, raf = 0; const start = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }; function loop(now) { if (!on) return; raf = requestAnimationFrame(loop); if (window.__hold) return; const dt = Math.min(.05, (now - (prev || now)) / 1000) || .016; prev = now; inapp() ? step(dt) : deskStep(dt); }
  // ---------- the desktop answers to the cursor, to clicks and to fingers ----------
  const deskStep = dt => pt.desk(dt), lift = () => { if (!inapp()) pt.press(false); };
  addEventListener("pointermove", e => { if (!inapp()) pt.touch(e.clientX, e.clientY); }, { passive: true });
  addEventListener("pointerdown", e => { if (!inapp()) { pt.touch(e.clientX, e.clientY, true); pt.press(true); } }, { passive: true, capture: true }); for (const n of ["pointerup", "pointercancel", "blur"]) addEventListener(n, lift);
  let state = ""; const wake = () => { const v = inapp(), now = document.hidden ? "" : v ? "app" : "desk"; if (now === state) return; const was = on; state = now; on = !!now; if (pt.D) pt.D.fresh = true; if (!v) { if (live) setFly(null); live = false; jump = null; g0 = null; root.classList.remove("hop"); if (on && !was) { prev = 0; start(); } return; } root.classList.remove("hop"); jump = null; g0 = null; tabNow = -1; prev = 0; measure(); live = false; if (scrollY < innerHeight * .5) pt.up = 0; if (!was) start(); };
  new MutationObserver(wake).observe(root, { attributes: true, attributeFilter: ["class"] }); document.addEventListener("visibilitychange", wake);
  window.__step = dt => inapp() ? step(dt) : pt.desk(dt); window.__pt = pt; window.__st = () => ({ cur, g0, w0, jump });

  // titles are measured while the visitor is still on the desktop
  (async () => { for (let i = 0; i <= LAST; i++) { try { await Promise.race([document.fonts.load(`100px "${WORDS[i][1]}"`, WORDS[i][0]), new Promise(r => setTimeout(r, 5000))]); } catch (e) {} await new Promise(r => setTimeout(r, 60)); pt.word(i); } window.__words = 1; })();
  // things settle in as they arrive
  root.classList.add("rv"); const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting || !inapp() || (root.classList.contains("hop") && !(jump && jump.moved))) return; io.unobserve(e.target); e.target.classList.add("in"); }), { threshold: .06, rootMargin: "0px 0px -11% 0px" });
  $$(".job,.rpic").forEach(e => io.observe(e));
  wake();
}
