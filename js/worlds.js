// What happens behind the pages of the portfolio window: one quiet landscape that every section shows in its own way,
// and section titles made out of the section you are leaving: its own texture gathers into the next word, slams solid, then drops into its tab.
import { VERT, TERRAIN, FRAG, SIM, DESK, PITCH, atlas, wordField } from "./shader.js?v=18";
import { HEIGHT, SEWV, SEWF, GRAIN } from "./matter.js?v=7";
import { ROBOT } from "./robot.js?v=5";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), seg = (v, a, b) => clamp((v - a) / (b - a)), sm = t => t * t * (3 - 2 * t), lerp = (a, b, k) => a + (b - a) * k;
const IDS = ["home", "projects", "experience", "resume", "interests", "contact"], LAST = IDS.length - 1, BAR = 38, DOCK = 54;
// one typeface for every title: [word, font family, softened edges]
const WORDS = [["RICK YE", "BBH Bogle"], ["PROJECTS", "BBH Bogle"], ["EXPERIENCE", "BBH Bogle"], ["RESUME", "BBH Bogle"], ["INTERESTS", "BBH Bogle"], ["CONTACT", "BBH Bogle", 3]];
const WHITE = [.96, .96, .97], BLACK = [.035, .035, .04], INK = [WHITE, WHITE, WHITE, WHITE, WHITE, BLACK];
// the symbols. a: strand, place on the strand, random, layer; b: this one's spot in the word, and whether it stays there; c: its place in the landscape, across and near or far.
// The landscape itself is a sheet you can move: its heights (uHt) are worked out in swell()
const FLOWV = `attribute vec4 a; attribute vec3 b; attribute vec2 c; uniform vec2 uRes,uBox,uMouse,uHn; uniform vec3 uC; uniform vec2 uClip,uPg; uniform float uDpr,uT,uW,uCalm,uHand,uG,uCell,uNr,uUp,uDv; uniform highp sampler2D uHt; varying float vA,vI,vH;
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float hills(float x, float t){ return .66*pow(vn(vec2(x*2.2+3.+t*.09,t*.17)),2.)+.36*pow(vn(vec2(x*4.7-t*.11+9.,t*.26)),2.2)+.030*sin(x*11.+t*.7)*sin(x*4.-t*.4); } // a few low hills that take their time
float hand(float x, float v){ float u=clamp((x/1.04*.5+.5)*(uHn.x-1.),0.,uHn.x-1.001); ivec2 q=ivec2(int(u),int(v*(uHn.y-1.)+.5)); return mix(texelFetch(uHt,q,0).r,texelFetch(uHt,q+ivec2(1,0),0).r,fract(u)); }
float rise(float x, float v){ float gr=clamp(uUp*1.9-abs(x)*.55-(1.-v)*.35,0.,1.), h=hand(x,v), up=1.-exp(-hills(x,uT*.42-(1.-v)*2.1)*mix(.70,1.12,v)); return (up*(1.-.55*clamp(h,0.,1.))+h)*gr; }
float zz(float v){ return mix(1.62,1.,v); } float floorY(float v){ return uRes.y*(uRes.x<uRes.y?mix(.605,.455,pow(v,1.12)):mix(.690,.520,pow(v,1.12))); }
// the top of the hills at x, whichever row it belongs to, with the corners between rows rounded off
float crest(float x, float A){ float s=0.; for(int k=0;k<6;k++){ float n=float(k)/5.; s+=exp((floorY(n)+rise(x*zz(n),n)*A)/uRes.y*46.); } return log(s)/46.*uRes.y; }
void main(){ float r=a.x, i=a.y, r1=fract(a.z*91.7); bool strand=a.w<.5&&r<uNr*.28; vec2 px=vec2(0.); float trail=0.;
  if(strand){ // the trails: the line of the hills again, a few times over, higher, calmer and fainter each time. They drift along with the swell and answer the same hand
    float A=min(uRes.y*.355,uRes.x*.50), s=fract(i+uT*(.0050+.0012*r)), x=(s*2.-1.)*1.06, e=.055, h=.25*crest(x*.758-e,A)+.5*crest(x*.758,A)+.25*crest(x*.758+e,A), base=floorY(.35)+A*.22;
    px=vec2(uRes.x*(.5+x*.5), base+(h-base)*(1.-.15*r)+uRes.y*(.030+.038*r+.006*sin(x*5.+uT*.22-r*.9)));
    float run=.5+.5*sin(x*3.1-uT*.16-r*1.25); trail=(.30+.70*run*run)*(1.-.17*r)*smoothstep(1.05,.62,abs(x))*clamp(uUp*1.9-abs(x)*.55-.35,0.,1.); }
  float land=0., up=0.; if(!strand){
    float v=c.y, x=c.x, hid=0., A=min(uRes.y*.355,uRes.x*.50); px.x=uRes.x*(.5+x*.66/zz(v)); up=rise(x,v); px.y=floorY(v)+up*A;
    for(int k=1;k<5;k++){ float n=v+float(k)*uDv; if(n<1.001) hid=max(hid,smoothstep(-2.,9.,floorY(n)+rise((px.x/uRes.x-.5)*zz(n)/.66,n)*A-px.y)); } // a nearer ridge hides what is behind it
    land=clamp(uUp*1.9-abs(x)*.55-(1.-v)*.35,0.,1.)*mix(.16,1.,smoothstep(.02,.50,up))*mix(.34,1.,v)*(1.-.93*hid); }
  float inside=smoothstep(uBox.x-70.,uBox.x+30.,px.x)*smoothstep(uBox.y+70.,uBox.y-30.,px.x);
  // the word is written from left to right by one stream: neighbours in the landscape stay neighbours all the way down, and each has a long, soft start and finish
  float q=b.x/.88+.5, late=.60*q+.16*r1+.24*(1.-c.y), k=clamp(uG/.86*2.05-1.05*late,0.,1.), e=k*k*k*(k*(k*6.-15.)+10.);
  vec2 w=uC.xy+b.xy*uC.z, p1=px+vec2((uRes.x*.5-px.x)*.22,-uRes.y*.05), p2=vec2(mix(w.x,uRes.x*.5,.34),w.y+uRes.y*.17); float o=1.-e; px=o*o*o*px+3.*o*o*e*p1+3.*o*e*e*p2+e*e*e*w;
  px+=vec2(cos(uT*.9+q*7.),sin(uT*1.1+q*9.+c.y*3.))*uRes.y*.022*sin(3.14159*e);
  float rest=trail*.64*uW; vH=max(trail*.55,e);
  if(!strand){ rest=a.w>.5?land*.90*uW:0.; vH=max(e,smoothstep(.10,.55,up)*step(.01,land)); } vA=mix(rest,.97*uW,smoothstep(.0,.42,e))*mix(1.,b.z,smoothstep(.86,1.,e));
  float su=px.y-uClip.y, sb=uClip.x-px.y, sd=max(su,sb); vA*=1.-smoothstep(-10.,4.,sd)*max(smoothstep(.90,1.,e), (su>sb?uPg.x:uPg.y)>.5?1.:0.); vI=floor(mod(a.z*32.+floor(uT*.12+i*26.+r)+floor(up*3.),32.));
  gl_Position=vec4(px/uRes*2.-1.,0.,1.); float big=uCell*uC.z; gl_PointSize=mix(strand?8.6-.7*r:mix(6.,9.6,c.y)*(.94+.62*up)*clamp(uRes.x/1300.,.80,1.25),max(big*1.16,5.),e)*uDpr; }`;
const FLOWF = `precision highp float; uniform sampler2D uGly; varying float vA,vI,vH; void main(){ if(vA<.004) discard; vec2 l=vec2(gl_PointCoord.x,1.-gl_PointCoord.y); float g=texture2D(uGly,(vec2(mod(vI,8.),floor(vI/8.))+l*.96+.02)/vec2(8.,4.)).r; gl_FragColor=vec4(mix(vec3(.42,.42,.44),vec3(.97),vH*vH),g*vA); }`;

const beat = (t, n) => Math.sin(t * Math.PI * 2 / n) * Math.sin(Math.PI * t / n); // one slow push up and one down, so a single thick swell goes out and the surface ends level
// a motor: it only answers once it is asked to move further than `dead`, runs up to speed, holds it, brakes, and stops exactly there
const servo = (o, to, dead, top, acc, k) => { if (Math.abs(to - o.g) > dead) o.g = to; const d = o.g - o.p; if (Math.abs(d) < .006 && Math.abs(o.v) < acc * k * 1.5) { o.p = o.g; o.v = 0; return; } const w = Math.sign(d) * Math.min(top, Math.sqrt(2 * acc * .8 * Math.abs(d))); o.v += clamp(w - o.v, -acc * k, acc * k); const st = o.v * k; o.p += Math.abs(st) > Math.abs(d) && st * d > 0 ? d : st; };
const tz = x => x <= 0 ? 0 : x >= 1 ? 1 : x < .18 ? x * x / .2952 : x > .82 ? 1 - (1 - x) * (1 - x) / .2952 : (x - .09) / .82; // the same, over a set time
class Painter {
  constructor(cv) {
    this.cv = cv; this.low = matchMedia("(pointer: coarse)").matches; const g = this.g = cv.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
    if (!g || !(g.getExtension("EXT_color_buffer_float") || g.getExtension("EXT_color_buffer_half_float"))) throw new Error("WebGL2 not available");
    // the graphics card gets its programs without anyone waiting for them: first the two the login screen needs, then the rest while you read it
    this.par = g.getExtension("KHR_parallel_shader_compile"); this.hx = {}; this.pDesk = this.prog(VERT, DESK); this.pSim = this.prog(VERT, SIM);
    this.rest = () => { this.rest = null; this.pBot = this.prog(VERT, ROBOT); this.pTer = this.prog(VERT, TERRAIN); this.pSew = this.prog(SEWV, SEWF); this.pFlow = this.prog(FLOWV, FLOWF); this.pGrain = this.prog(VERT, GRAIN); this.pHgt = this.prog(VERT, HEIGHT); this.pMain = this.prog(VERT, FRAG); }; setTimeout(() => this.rest && this.rest(), 60);
    this.vq = g.createVertexArray(); g.bindVertexArray(this.vq); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    const nr = this.low ? 6 : 11, ni = this.low ? 60 : 96, nl = 4, a = new Float32Array(nr * ni * nl * 4); for (let r = 0, k = 0; r < nr; r++) for (let i = 0; i < ni; i++) for (let l = 0; l < nl; l++, k++) a.set([r, (i + l / nl * .9) / ni, Math.random(), l], k * 4);
    this.nr = nr; this.nf = nr * ni * nl; this.vf = g.createVertexArray(); g.bindVertexArray(this.vf); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, a, g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0);
    const rows = this.rows = this.low ? 11 : 16, cols = Math.floor(nr * ni * (nl - 1) / rows), c = new Float32Array(this.nf * 2); for (let k = 0, q = 0; k < this.nf; k++) if (a[k * 4 + 3]) { const m = (q * 37) % (rows * cols), y = Math.floor(m / cols), x = m % cols; q++; c.set([((x + (y % 2) * .5) / (cols - .5) * 2 - 1) * 1.02, y / (rows - 1)], k * 2); } else c.set([(Math.random() * 2 - 1) * .8, Math.floor(Math.random() * rows) / (rows - 1)], k * 2); // where each symbol sits in the landscape: across, and near or far
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, c, g.STATIC_DRAW); g.enableVertexAttribArray(2); g.vertexAttribPointer(2, 2, g.FLOAT, false, 0, 0); this.up = 0; this.cpos = c;
    { const nx = this.low ? 56 : 104, n = nx * rows; this.hg = { nx, ny: rows, h: new Float32Array(n), v: new Float32Array(n), pull: new Float32Array(n), to: new Float32Array(n), tex: this.tex(), hit: null }; g.texImage2D(g.TEXTURE_2D, 0, g.R32F, nx, rows, 0, g.RED, g.FLOAT, this.hg.h); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST); }
    this.balls = new Float32Array(20); this.bend = new Float32Array(20);
    this.gly = this.tex(); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, atlas(this.low ? 48 : 64)); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    this.ter = this.tex(); this.fb = g.createFramebuffer(); this.scale = 1; this.slow = 0; this.t = 0; this.shk = 0; this.sink = 0; this.sinkV = 0; this.pull = 0; this.hits = []; this.hand = 0; this.handT = 0; this.bump = 0; this.m = [0, 0]; this.mt = [0, 0]; this.words = []; this.fl = 1; this.box = [0, 0];
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); this.fail(); });
    this.resize();
  }
  prog(v, f) {
    const g = this.g, p = g.createProgram(), sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o); return o; };
    const o = { p, u: null, sh: [sh(g.VERTEX_SHADER, "#version 300 es\n#define attribute in\n#define varying out\n#define texture2D texture\n" + v), sh(g.FRAGMENT_SHADER, "#version 300 es\n#define varying in\n#define texture2D texture\n#define gl_FragColor oCol\n" + f.replace(/^\s*precision highp float;/, "precision highp float; out vec4 oCol;"))] };
    g.bindAttribLocation(p, 0, "position"); g.bindAttribLocation(p, 0, "a"); g.bindAttribLocation(p, 1, "b"); g.bindAttribLocation(p, 2, "c"); g.linkProgram(p); return o;
  }
  // is this program ready? Asked without now, it never makes the page wait for the answer
  ok(o, now) {
    if (o.u) return true; if (this.dead) return false; const g = this.g; if (!now && this.par && !g.getProgramParameter(o.p, this.par.COMPLETION_STATUS_KHR)) return false;
    if (!g.getProgramParameter(o.p, g.LINK_STATUS)) { console.warn("Plain backgrounds:", o.sh.map(x => g.getShaderInfoLog(x)).join(" ") + g.getProgramInfoLog(o.p)); this.fail(); return false; }
    o.u = {}; for (let i = 0, n = g.getProgramParameter(o.p, g.ACTIVE_UNIFORMS); i < n; i++) { const nm = g.getActiveUniform(o.p, i).name; o.u[nm] = g.getUniformLocation(o.p, nm); } return true;
  }
  fail() { this.dead = true; root.classList.remove("worlds"); root.classList.add("flat"); }
  // everything the pages need
  ready(now) {
    if (this.set) return true; if (this.dead) return false; if (this.rest) this.rest(); if (![this.pTer, this.pSew, this.pFlow, this.pGrain, this.pHgt, this.pMain].every(o => this.ok(o, now))) return false; const g = this.g;
    this.lea = this.tex(); const p = this.pGrain, fb = g.createFramebuffer(); g.disable(g.BLEND); g.bindTexture(g.TEXTURE_2D, this.lea); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, 1024, 1024, 0, g.RGBA, g.UNSIGNED_BYTE, null); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.lea, 0); g.viewport(0, 0, 1024, 1024); g.bindVertexArray(this.vq); g.useProgram(p.p); g.drawArrays(g.TRIANGLES, 0, 3); g.bindFramebuffer(g.FRAMEBUFFER, null); g.deleteFramebuffer(fb); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); for (const w of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, w, g.REPEAT);
    return this.set = true;
  }
  tex() { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; }
  word(i) { const g = this.g, [txt, font, soft] = WORDS[i], f = wordField(txt, `"${font}"`, soft || 0, i ? "PROJECTS" : ""); f.tex = this.tex(); g.pixelStorei(g.UNPACK_ALIGNMENT, 4); g.texImage2D(g.TEXTURE_2D, 0, g.R16F, f.W, f.H, 0, g.RED, g.FLOAT, f.d); this.spots(f); this.sew(f); delete f.d; this.words[i] = f; }
  // the word as a mosaic on an even grid inside the letters. Symbols from the left of the landscape go to the left of the word, near ones to the foot of the letters and far ones to the top, so nothing has to cross.
  // b: x, y, and 1 for the symbol that stays in a square that several arrive at
  spots(f) {
    const { d, W, H } = f, n = this.nf, g = this.g, max = this.low ? 690 : 890; let a = 0; for (let k = 0; k < d.length; k++) if (d[k] < 0) a++; const at = (x, y) => d[Math.min(H - 1, Math.max(0, Math.round(y))) * W + Math.min(W - 1, Math.max(0, Math.round(x)))];
    let c = Math.sqrt(a / max), o, tot; for (;; c *= 1.025) { o = []; tot = 0; for (let x = c / 2; x < W; x += c) { const col = []; for (let y = c / 2; y < H; y += c) if (at(x, y) * W < c * .26) col.push([x / W - .5, (y - H / 2) / W]); if (col.length) o.push(col); tot += col.length; } if (tot <= max) break; }
    const C = this.cpos, sx = k => C[k * 2] / lerp(1.62, 1, C[k * 2 + 1]); this.ord ||= Array.from({ length: n }, (_, k) => k).sort((p, q) => sx(p) - sx(q));
    const b = new Float32Array(n * 3); let done = 0; for (const col of o) { const part = this.ord.slice(Math.floor(n * done / tot), Math.floor(n * (done + col.length) / tot)).sort((p, q) => C[q * 2 + 1] - C[p * 2 + 1]); done += col.length; let last = -1; part.forEach((k, i) => { const t = Math.floor(i * col.length / part.length); b.set([col[t][0], col[t][1], t === last ? 0 : 1], k * 3); last = t; }); }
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
  // the first page's landscape is a sheet hung on springs: it rises to meet your hand, follows it, and rolls on when you leave it or flick it
  swell(dt) {
    const G = this.hg, { nx, ny, h, v, pull, to } = G, W = this.w, H = this.h, A = Math.min(H * .355, W * .5), tall = W < H, px = (this.m[0] * .5 + .5) * W, py = (this.m[1] * .5 + .5) * H, on = this.hand; let busy = on > .02 || G.hit;
    if (busy) for (let j = 0; j < ny; j++) {
      const f = j / (ny - 1), z = lerp(1.62, 1, f), fy = H * (tall ? lerp(.605, .455, Math.pow(f, 1.12)) : lerp(.690, .520, Math.pow(f, 1.12))), over = (py - fy) / A, near = over > 0 ? 1 : clamp(1 + (py - fy) / (H * .15)), row = Math.exp(-Math.pow((f - .74) / .40, 2)) * near * on, t = clamp(over, -.20, 1.04);
      for (let i = 0; i < nx; i++) { const x = W * (.5 + (i / (nx - 1) * 2 - 1) * 1.04 * .66 / z), g = (x - px) / (W * .088), k = j * nx + i; pull[k] = row * Math.exp(-g * g); to[k] = t; if (G.hit) { const u = (x - G.hit[0]) / (W * .05), q = u * u + Math.pow((f - .8) / .3, 2); v[k] += G.hit[2] * (1 - q * .9) * Math.exp(-q * .8); } }
    } else pull.fill(0);
    G.hit = null; const n = Math.max(1, Math.min(4, Math.ceil(dt * 110))), s = dt / n;
    for (let c = 0; c < n; c++) { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, y = h[k], l = i ? h[k - 1] : y, r = i < nx - 1 ? h[k + 1] : y, u = j ? h[k - nx] : y, d = j < ny - 1 ? h[k + nx] : y, w = pull[k]; v[k] += (150 * (l + r - 2 * y) + 19 * (u + d - 2 * y) - 1.1 * y - v[k] * (.62 + 8 * w) + 52 * w * (to[k] - y)) * s; } for (let k = 0; k < h.length; k++) h[k] += v[k] * s; }
    const g = this.g; g.activeTexture(g.TEXTURE8); g.bindTexture(g.TEXTURE_2D, G.tex); g.pixelStorei(g.UNPACK_ALIGNMENT, 4); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, nx, ny, g.RED, g.FLOAT, h); g.activeTexture(g.TEXTURE0);
  }
  // something heavy lands: a ripple runs out through the terrain and the page gives a little
  hit(x, y, a) { this.hits.push({ x, y, a: a * .10, age: 0 }); this.shk = Math.max(this.shk, a * 1.5); }
  frame(dt, P) {
    if (this.dead) return; const g = this.g, k = 1 - Math.exp(-dt * (P.act === 2 ? 20 : 7)), H = this.h; this.t += dt; this.m = this.m.map((v, i) => lerp(v, this.mt[i], k)); this.hand = lerp(this.hand, this.handT, 1 - Math.exp(-dt * 6)); this.bump = lerp(this.bump, P.act === 3 ? this.handT : 0, 1 - Math.exp(-dt * 5)); this.up = P.wan ? Math.min(1, this.up + dt / 1.9) : this.up; if (P.wan && dt > 0) this.swell(dt);
    this.hits.forEach(h => h.age += dt); this.hits = this.hits.filter(h => h.age < 2.6).slice(-2); this.shk *= Math.exp(-dt * 13); { const n = Math.max(1, Math.ceil(dt * 200)), q = dt / n; for (let i = 0; i < n; i++) { this.sinkV += (-420 * this.sink - 24 * this.sinkV) * q; this.sink += this.sinkV * q; } } // the page itself goes down a little under a heavy landing and comes back up
    const hv = i => { const h = this.hits[i]; return h ? [h.x, H - h.y, h.age, h.a] : [0, 0, 9, 0]; }, rs = () => (Math.random() - .5) * this.shk;
    const set = (p, o) => { this.ok(p, true); g.useProgram(p.p); for (const n in o) { const l = p.u[n], v = o[n]; if (!l) continue; if (typeof v === "number") g.uniform1f(l, v); else if (v.int !== undefined) g.uniform1i(l, v.int); else if (v.four) g.uniform4fv(l, v.four); else g["uniform" + v.length + "fv"](l, v); } }, bind = (u, t) => { g.activeTexture(g.TEXTURE0 + u); g.bindTexture(g.TEXTURE_2D, t); };
    const q2 = v => Math.round(v * this.dpr / 2) * 2 / this.dpr, clip = P.clip ? P.clip.map(q2) : [-1e5, 1e5]; this.fl = Math.min(1, this.fl + dt / .6);
    const base = { uClip: clip, uPg: P.pg || [P.A, P.B], uRes: [this.w, H], uMouse: this.m, uT: this.t, uScroll: P.scroll, uDpr: this.dpr, uCalm: P.calm, uHand: this.hand, uBox: this.box }; g.disable(g.BLEND); g.bindVertexArray(this.vq);
    if (P.A || P.B) { g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.viewport(0, 0, this.tw, this.th); set(this.pTer, { ...base, uBump: this.bump, uHitA: hv(0), uHitB: hv(1) }); g.drawArrays(g.TRIANGLES, 0, 3); g.bindFramebuffer(g.FRAMEBUFFER, null); }
    const zip = P.zip || [H - BAR - 44 * clamp(H / 900, .68, 1.2) * clamp(innerWidth / 1000, .52, 1), 0, 0, 1]; // closed, with the slider up at the collar
    const a = this.words[P.wa] || this.words[1] || this.words[0], b = this.words[P.wb] || a; if (a) { bind(0, a.tex); bind(1, b.tex); } bind(2, this.gly);
    const pc = [this.w / 2, H - this.cy, P.S], see = [P.A, P.B, ...(P.clip ? P.pg : [])], M = P.mat || {}; // the height of the liquid (2) and of the padding (4), when either is on screen
    for (const k of [2, 3, 4]) if (see.includes(k) || (k === 2 && M.gt > 0) || (k === 4 && P.coat)) {
      const u = k === 2 ? 4 : k === 3 ? 6 : 5, hx = this.hx[k] ||= { t: this.tex() }; g.activeTexture(g.TEXTURE0 + u); g.bindTexture(g.TEXTURE_2D, hx.t); if (hx.w !== this.hw || hx.h !== this.hh) { hx.w = this.hw; hx.h = this.hh; g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, hx.w, hx.h, 0, g.RGBA, g.HALF_FLOAT, null); }
      g.bindTexture(g.TEXTURE_2D, null); g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, hx.t, 0); g.viewport(0, 0, hx.w, hx.h); const wd = a ? (k === 2 ? M.goo : k === 3 ? M.lea : M.pad) || 0 : 0;
      const own = k === 3 && P.under ? { uClip: P.under } : {}; set(this.pHgt, { ...base, ...own, uKd: { int: k }, uZip: zip, uPrint: P.print ? 1 : 0, uWA: { int: k === 4 && P.coat ? 1 : 0 }, uWB: { int: 1 }, uE: P.e, uC: pc, uWd: wd, uGt: M.gt || 0, uOf: M.of || 0, "uBl[0]": { four: this.balls }, "uBs[0]": { four: this.bend } }); g.drawArrays(g.TRIANGLES, 0, 3);
      const cord = k === 4 && wd > .4 && !P.print ? [[P.wa, 1]] : []; // the stitches: which word's, and how far round they have got
      for (const [wi, far] of cord) { const f = this.words[wi]; if (!f || !f.sn || far <= 0 || wd < .02) continue; g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA); g.bindVertexArray(this.vs ||= g.createVertexArray()); g.bindBuffer(g.ARRAY_BUFFER, f.sb); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0); set(this.pSew, { ...base, ...own, uC: pc, uS: P.S, uFat: k === 3 ? 1 : 0, uSc: this.hw / this.w, uLn: f.ln, uWd: k > 3 ? seg(wd, .45, .95) : Math.min(1, wd), uTo: far }); g.drawArrays(g.POINTS, 0, f.sn); g.disable(g.BLEND); g.bindVertexArray(this.vq); }
      bind(u, hx.t); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.ter, 0); g.bindFramebuffer(g.FRAMEBUFFER, null);
    }
    bind(3, this.ter); bind(7, this.lea); g.viewport(0, 0, this.cv.width, this.cv.height);
    set(this.pMain, { ...base, uM: P.m, uE: P.e, uTitle: a ? P.title : 0, uFlat: P.flat, uEmerge: 1, uLit: 1, uA: { int: P.A }, uB: { int: P.B }, uWA: { int: 0 }, uWB: { int: 1 }, uGly: { int: 2 }, uTer: { int: 3 }, uH2: { int: 4 }, uH4: { int: 5 }, uH3: { int: 6 }, uLea: { int: 7 }, uShake: [rs(), rs() + this.sink], uC: [this.w / 2, H - this.cy, P.S], uInk: P.ink, uG: P.gather, uSame: P.same, uMet: P.met || 0, uZip: zip, uCoat: P.coat ? 1 : 0, uCover: P.A === 4 && !P.print ? M.pad || 0 : 0, uPull: this.pull }); g.drawArrays(g.TRIANGLES, 0, 3);
    if (P.flow > .003 && a && P.wan) { g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA); g.bindVertexArray(this.vf); g.bindBuffer(g.ARRAY_BUFFER, a.vb); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 3, g.FLOAT, false, 0, 0); bind(8, this.hg.tex); set(this.pFlow, { ...base, uGly: { int: 2 }, uHt: { int: 8 }, uHn: [this.hg.nx, this.hg.ny], uW: P.flow * this.fl, uUp: this.up, uDv: 1 / (this.rows - 1), uG: P.swarm, uC: [this.w / 2, H - this.cy - (P.low || 0), P.S], uCell: a.cell, uNr: this.nr }); g.drawArrays(g.POINTS, 0, this.nf); }
    if (dt > .026 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - .5); if (this.slow > 45 && this.scale > .5) { this.scale *= .82; this.slow = 0; this.resize(); } // keep it smooth: a notch less detail if frames run long
  }
  // ---------- the desktop: still, and only redrawn while something moves ----------
  surface() { return { fresh: true, awake: 0, box: new Map(), acc: 0, n: null, at: null, to: null, press: 0, down: false, kick: 0, amp: 0, bot: null, tick: 0, age: 0 }; }
  pool() { // two small textures that hold the wave, one read while the other is written
    const g = this.g, D = this.D, n = [Math.ceil(this.w / PITCH) + 1, Math.ceil(this.h / PITCH) + 1]; if (D.n && D.n[0] === n[0] && D.n[1] === n[1]) return;
    D.n = n; D.t = [0, 1].map(k => { const t = D.t ? D.t[k] : this.tex(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, n[0], n[1], 0, g.RGBA, g.HALF_FLOAT, new Uint16Array(n[0] * n[1] * 4)); return t; });
  }
  solids(steps) { // what stands on the desktop: windows, icons, the taskbar. New ones land with a small wave, moving ones push, closing ones let go
    const D = this.D, seen = new Map(), P = PITCH, vis = e => e.checkVisibility ? e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) : e.offsetWidth > 0;
    for (const e of $$("#gate.on .login,#desk .win,#pwr-dlg .pbox,#desk .ic,#desk .task,#apptask")) { if (seen.size > 10 || !vis(e)) continue; const b = e.getBoundingClientRect(); if (b.width > 8 && b.height > 8) seen.set(e, [b.left / P, b.top / P, b.right / P, b.bottom / P]); }
    const drop = (o, n, a) => { if (o.z) return; o.z = o.n = n; o.a = a; D.awake = 9; };
    for (const [e, q] of seen) {
      let o = D.box.get(e); if (o) o.gone = false; const login = e.matches(".login"); if (!o) { D.box.set(e, o = { q, z: 0, on: 1 }); if (login) drop(o, 44, .040); else if (e.matches(".win,.pbox") && D.box.size > 1) drop(o, 40, .020); }
      const a = q.map((x, i) => x - o.q[i]), far = Math.max(...a.map(Math.abs)); o.q = q; o.v = [0, 0]; if (far > .02) D.awake = 9;
      if (far > 16) drop(o, 40, .020); else if (far > .02) o.v = [(a[0] + a[2]) / 2, (a[1] + a[3]) / 2].map(x => clamp(x / steps * .13, -.07, .07));
    }
    for (const [e, o] of D.box) if (!seen.has(e)) { if (!o.gone) { o.gone = true; o.v = [0, 0]; o.z = 0; if (e.matches(".login")) drop(o, 44, .040); else if (e.matches(".win,.pbox")) drop(o, 40, .020); } if (!o.z) D.box.delete(e); } // it stays solid until its last wave has left
  }
  desk(dt) {
    if (this.dead || !this.ok(this.pDesk) || !this.ok(this.pSim)) return; if (this.pBot) this.ok(this.pBot);
    const D = this.D ||= this.surface();
    D.age += dt; const B = this.robot(dt); const ready = this.words[0] || D.age > 2.5; D.awake = Math.max(0, D.awake - dt); D.acc = Math.min(D.acc + dt * 58, 5); const steps = Math.floor(D.acc), was = D.awake > 0; D.acc -= steps;
    if (ready && steps && (was || D.tick++ % 8 === 0)) this.solids(steps);
    if (!D.awake && !was && !D.fresh && !B) return;
    const g = this.g; this.pool(); g.disable(g.BLEND); g.bindVertexArray(this.vq);
    if (D.fresh && !D.awake) for (const t of D.t) { g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, D.n[0], D.n[1], 0, g.RGBA, g.HALF_FLOAT, new Uint16Array(D.n[0] * D.n[1] * 4)); }
    if (D.awake && steps) {
      const p = this.pSim, rc = new Float32Array(48), rv = new Float32Array(48), a = D.at || D.to || [-99, -99], b = D.to || a, len = Math.hypot(b[0] - a[0], b[1] - a[1]), go = len > .01 && len < 60, m = $(".marq"), sel = m ? m.getBoundingClientRect() : null;
      if (D.down || D.press > 0) { D.press += dt; if (!D.down && D.press > .05) { D.amp = Math.min(.17, .085 + D.press * .07); D.kick = 40; D.press = 0; } if (D.press) D.awake = Math.max(D.awake, 9); }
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
      g.bindTexture(g.TEXTURE_2D, null); g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, R.t, 0); g.viewport(0, 0, n[0], n[1]); g.useProgram(q.p); g.uniform2f(q.u.uLook, R.x, R.y); g.uniform1f(q.u.uT, R.br); g.uniform4f(q.u.uBd, R.yaw, R.lean, R.hop, R.roll); g.uniform2f(q.u.uEye, R.joy, R.lid); g.uniform2f(q.u.uHand, R.hand, R.wv || 0); R.arms.forEach((A, n) => { g.uniform3fv(q.u["uE" + n], A.e); g.uniform3fv(q.u["uW" + n], A.w); }); g.drawArrays(g.TRIANGLES, 0, 3);
      g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, this.ter, 0); g.bindFramebuffer(g.FRAMEBUFFER, null);
    }
    bind(0, D.t[0]); bind(2, D.t[1]); if (R && R.t) bind(1, R.t); g.viewport(0, 0, this.cv.width, this.cv.height); g.useProgram(p.p); g.uniform1i(p.u.uS, 0); g.uniform1i(p.u.uSp, 2); g.uniform1f(p.u.uF, D.acc); g.uniform1i(p.u.uRb, 1);
    g.uniform2f(p.u.uRes, this.w, this.h); g.uniform2f(p.u.uN, D.n[0], D.n[1]); g.uniform1f(p.u.uDpr, this.dpr); g.uniform1f(p.u.uK, seg(D.awake, 0, .5)); g.uniform1f(p.u.uUp, R ? R.up : 0); if (R) { g.uniform4f(p.u.uRr, R.left, R.top, R.w, R.h); g.uniform2f(p.u.uCl, R.cx, R.cy); } g.drawArrays(g.TRIANGLES, 0, 3);
  }
  // ---------- the robot on the wallpaper ----------
  // where it stands: to the right of the terminal on a wide screen, in the middle above it on a phone
  stand() {
    const R = this.D.bot, W = innerWidth, H = innerHeight - DOCK, wide = W > 1000, h = wide ? Math.min(H * .94, (W * .46) * 1.136) : Math.min(H * .62, W * 1.1), w = h / 1.136, c = Math.max(4.6, h / 108);
    R.cx = c; R.cy = c * 1.5; R.nx = Math.round(w / R.cx); R.ny = Math.round(h / R.cy); R.w = R.nx * R.cx; R.h = R.ny * R.cy; R.left = wide ? Math.min(W - R.w * .985, W * .775 - R.w / 2) : (W - R.w) / 2; R.top = wide ? H - R.h : Math.max(8, H * .03); R.ww = W; R.wh = H; R.moved = true;
  }
  robot(dt) { // true while it has to be drawn again
    const D = this.D, R = D.bot; if (!R || !this.pBot || !this.pBot.u) return false; if (R.ww !== innerWidth || R.wh !== innerHeight - DOCK) this.stand(); R.t0 += dt; const up = R.up; R.up = Math.min(1, R.up + dt / 1.5);
    let e = D.to ? [D.to[0] * PITCH, D.to[1] * PITCH] : null; const f = window.__introRunning && $("#mouse"); if (f && f.style.opacity === "1") { const b = f.getBoundingClientRect(); e = [b.left, b.top]; } // while the intro is moving its own cursor, it watches that one
    const hx = R.left + R.w * .5, hy = R.top + R.h * .175, far = Math.max(420, R.h * .72), on = sm(seg(R.t0, .35, 1.0)); // it wakes with its head down, then looks up at you
    const tx = e ? clamp(Math.atan2(e[0] - hx, far), -1.02, 1.02) : 0, ty = e ? clamp(Math.atan2(e[1] - hy, far * 1.1), -.42, .62) : 0, shy = 1 - .72 * (R.hi >= 0 && R.hi < 2.9 ? 1 : 0), gx = tx * on * shy, gy = lerp(.60, ty * shy, on), k = Math.min(dt, .04);
    servo(R.sx, gx, .07, 3.6, 30, k); servo(R.sy, gy, .05, 2.8, 26, k); R.x = R.sx.p; R.y = R.sy.p; servo(R.sb, R.x * .34, .09, 1.1, 9, k); R.yaw = R.sb.p; R.lean = 0; // every joint is a motor: it waits, turns at one steady speed, and stops dead
    if (R.t0 > .55 && R.hi < 0 && !R.met) { R.met = 1; R.hi = 0; } const over = e && e[0] > R.left + R.w * .2 && e[0] < R.left + R.w * .8 && e[1] > R.top && e[1] < R.top + R.h * .8; if (over && !R.over && R.met && R.hi < 0) R.hi = 0; R.over = over; // a wave when it wakes, and whenever you come over to it
    if (R.hi >= 0 && (R.hi += dt) > 3.3) R.hi = -1; const T = R.hi, on2 = (a, b, c, e) => T < 0 ? 0 : tz((T - a) / (b - a)) - tz((T - c) / (e - c)), knock = (a, z) => T > a ? z * Math.exp((a - T) * 16) * Math.sin((T - a) * 48) : 0; // a move out and a move back, and the small knock when a joint hits its stop
    const sh = on2(0, .36, 2.86, 3.22), el = on2(.30, .70, 2.50, 2.90), m = Math.floor((T - .84) / .235), at = n => n < 0 || n > 5 ? 0 : n % 2 ? -.62 : .62; // shoulder, then elbow, then the wrist: left, stop, right, stop
    R.wv = on2(.62, .74, 2.38, 2.50); R.hand = T < 0 ? 0 : lerp(at(m - 1), at(m), tz(((T - .84) / .235 - m) / .56)); R.joy = R.wv; R.roll = .20 * on2(.52, .70, 2.44, 2.62) + knock(.70, .03); R.hop = 0; this.pose(R, sh + knock(.36, .05), el + knock(.70, .05));
    const bl = R.br % 3.7; R.lid = bl > 3.55 ? Math.sin((bl - 3.55) / .15 * Math.PI) : R.hi > 1 && R.hi < 1.44 ? Math.abs(Math.sin((R.hi - 1) / .22 * Math.PI)) : 0; // head on one side, a small bounce, wide eyes and a quick double blink
    R.still = !R.sx.v && !R.sy.v && !R.sb.v && R.hi < 0 ? R.still + dt : 0; const live = 1 - seg(R.still, 6, 8); R.br += dt * live; const go = up < 1 || R.still < 8 || R.moved; R.moved = false; if (!go) return false; R.n = (R.n | 0) + 1; return up < 1 || R.still < .1 || dt > .02 || R.n % 2 === 0; // it blinks for a while, then stands still
  }
  // the arms: a shoulder that lifts out to the side and an elbow that folds forward. Nothing else bends
  pose(R, sh, el) {
    R.arms.forEach((A, n) => {
      const d = n ? 1 : -1, a = n ? sh : 0, b = n ? el : 0, out = lerp(.24, 1.24, a), fwd = lerp(-.10, .84, a) - d * R.yaw * .25 * (1 - a), fold = lerp(.34, 3.10, b); // radians
      A.e = [d * (.322 + .335 * Math.sin(out) * Math.cos(fwd)), .110 - .335 * Math.cos(out), -.01 + .335 * Math.sin(out) * Math.sin(fwd)]; A.w = [A.e[0] + d * .02 * (1 - b), A.e[1] - .325 * Math.cos(fold), A.e[2] + .325 * Math.sin(fold)];
    });
  }
  boot() { if (this.dead) return false; const D = this.D ||= this.surface(); if (D.bot) return true; D.bot = { up: 0, t0: 0, x: 0, y: .6, sx: { p: 0, v: 0, g: 0 }, sy: { p: .6, v: 0, g: .6 }, sb: { p: 0, v: 0, g: 0 }, br: 0, still: 0, yaw: 0, lean: 0, hi: -1, met: 0, roll: 0, hop: 0, hand: 0, joy: 0, lid: 0, over: false, arms: [-1, 1].map(d => ({ w: [d * .425, -.48, .085], v: [0, 0, 0], e: [d * .42, -.2, -.05] })) }; this.stand(); D.awake = 9; return true; }
  touch(x, y, jump) { const D = this.D; if (!D) return; D.to = [x / PITCH, y / PITCH]; if (jump || !D.at) D.at = D.to; D.awake = 9; }
  press(on) { const D = this.D; if (!D) return; D.down = on; if (on) D.press = Math.max(D.press, .001); D.awake = 9; }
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
    ft.style.opacity = a.name ? 1 : seg(k, 0, .1); const y = lerp(a.y, pt.cy, ey); ft.setAttribute("fill", INK[i][0] > .5 || (y > innerHeight - DOCK - 8 && !a.name) ? "#f5f5f7" : "#09090a");
  }

  // ---------- the change from section i to section j ----------
  // w: 0 at rest in i, 0 to .86 its texture gathers into the new word, 1 solid, to 1.9 the new theme spreads out from it, 2.28 to 2.8 it falls into its tab.
  const tone = i => INK[i][0] > .5, rest = i => ({ A: i, B: i, m: 0, e: 0, scroll: scrollY, calm: 1, title: 0, flat: 0, S: pt.S, wa: i || 1, wb: i || 1, ink: INK[i], mat: i === 3 ? { lea: 1 } : null, flow: i === 0 ? 1 : 0, wan: i ? 0 : 1, swarm: 0, gather: 0, same: 0, act: i, fi: null, fk: 0, met: 0 });
  // hop: a tab was clicked, so this is a jump straight from one title to another and not the ground between two pages
  function change(P, i, j, w, hop) {
    P.A = i; P.B = j; P.wa = P.wb = j; P.same = tone(i) === tone(j) ? 1 : 0; P.m = seg(w, 1.06, 1.9); P.flat = 1; if (w <= 1.06) P.B = i;
    const wet = i === 1 || i === 2, met = wet && j === 3, end = met ? 2.28 : 1.9, kept = w >= 1.06 && w < 2.28 ? 1 : 0, made = w < 1.9 ? Math.min(1, w / .98) : 0, coat = i === 3 && j === 4; // coat: the jacket closes over RESUME, and INTERESTS is printed across its two fronts. wet: the liquid makes the next title. met: that title is metal and lies on leather
    P.met = met ? kept : 0; P.print = j === 4 && i !== 4;
    P.mat = { goo: Math.max(wet ? made : 0, j === 2 || met ? kept : 0), pad: coat ? (w < 2.28 ? 1 : 0) : i === 4 ? made : j === 4 ? kept : 0, lea: coat ? (w < 1.06 ? 1 : 0) : i === 3 ? (w < .25 ? 1 - w / .25 : w < 1.9 ? seg(w, .25, .98) : 0) : j === 3 && w >= 1.06 ? 1 : 0,
      gt: wet && w < end ? Math.min(1, w) : 0, of: i === 1 && w < end ? 1 : j === 2 ? 1 - sm(seg(w, 2.3, 2.8)) : 0 };
    if (i === 3 && !coat && w < .25) P.wa = P.wb = 3; // RESUME closes over before the next word is cut
    P.title = seg(w, .95, 1.03); P.swarm = !i && w < 1.3 ? Math.min(1, w) : 0; P.gather = w <= 1.06 ? Math.min(1, w) : 0; P.wan = i && j ? 0 : 1;
    if (w >= 1.9) { P.A = P.B = P.wa = j; P.m = P.e = 0; P.flat = j ? 0 : seg(w, 2.2, 2.28); if (w >= 2.28) { P.title = 0; P.fi = j; P.fk = 1 - seg(w, 2.28, 2.8); } }
    P.ink = w < 1.9 ? INK[i] : INK[j]; P.calm = w < 1.5 ? 1 - seg(w, .25, .8) : seg(w, 2.28, 2.8); P.flow = w < 1.3 ? (!i ? 1 - seg(w, 1, 1.1) : 0) : (!j ? seg(w, 1.6, 2.2) : 0); P.act = w < 1.55 ? i : j; if (P.fi !== null && P.fk <= 0) P.fi = null; P.S = pt.S * (1 + punch);
    if (coat) { P.title = P.flat = P.gather = 0; if (w < 1.06) { P.A = P.B = 3; P.wa = 3; P.coat = 1; zipTo(P, w); } else if (w < 1.9) { P.A = P.B = P.wa = 4; P.m = 0; } }
  }
  // the zipper at one moment of the change: both fronts swing in from the sides, and the slider runs from the hem up to the collar
  const zipAt = w => .93 * seg(w, .20, .86) + .07 * sm(seg(w, .86, 1.03));
  function zipTo(P, w) { const z = zipAt(w), H = pt.h, W = innerWidth, top = H - BAR - 44 * clamp(H / 900, .68, 1.2) * clamp(innerWidth / 1000, .52, 1); P.zip = [lerp(-H * .10, top, z), W * .42 * (1 - .80 * z), W * .62 * Math.pow(1 - sm(seg(w, 0, .30)), 1.2), 1]; P.closed = z; }
  let punch = 0;
  // ---------- a title in the air. It is a picture of the word in its own material: chrome, leather, nylon. It draws back, then comes down on its tab ----------
  const air = document.createElement("canvas"), ax = air.getContext("2d"); air.id = "air"; air.setAttribute("aria-hidden", "true"); document.body.append(air);
  let spr = null, held = null, shock = null, dirty = false;
  function snap(i, j, hop) { // photograph it where it lies, and cut it out along its letters
    const f = pt.words[j]; spr = null; if (!f || pt.dead) return; const P = rest(j); change(P, i, j, 2.2, hop); P.S = pt.S; if (j === 4) P.zip = [0, 0, 0, 0]; pt.frame(0, P);
    const S = pt.S, k = cv.width / innerWidth, pad = S * .03, w = f.w * S + pad * 2, h = f.h * S + pad * 2, make = () => { const c = document.createElement("canvas"); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); return [c, c.getContext("2d")]; };
    const [mask, m] = make(), [img, g] = make(), [dark, d] = make(); m.font = `${f.fs * S / f.W * k}px "${WORDS[j][1]}"`; const x = (w / 2 + f.bx * S) * k, y = (h / 2 + f.by * S) * k, tall = P.mat.goo ? S * .011 * k : 0; for (let u = 0; u <= tall; u += 2) m.fillText(WORDS[j][0], x, y - u); // metal stands up off the page, so its picture reaches a little higher than its letters
    g.drawImage(cv, -(innerWidth - w) / 2 * k, -(pt.cy - h / 2) * k); g.globalCompositeOperation = "destination-in"; g.drawImage(mask, 0, 0); d.drawImage(mask, 0, 0); d.globalCompositeOperation = "source-in"; d.fillStyle = "#0a0a0b"; d.fillRect(0, 0, dark.width, dark.height); const [lite, l] = make(); l.drawImage(mask, 0, 0); l.globalCompositeOperation = "source-in"; l.fillStyle = "#f5f5f7"; l.fillRect(0, 0, lite.width, lite.height); spr = { i, j, S, W: innerWidth, H: innerHeight, img, dark, bar: tone(j) ? img : lite, w, h, len: f.w * S };
  }
  const fits = j => spr && spr.j === j && spr.S === pt.S && spr.W === innerWidth && spr.H === innerHeight;
  function pose(u) { // u: 0 lying on the page, 1 in the tab
    const s = slot(spr.j), a = sm(seg(u, 0, .38)), b = seg(u, .38, 1), up = 1 + .075 * a, fall = b * b * b, small = up * Math.pow(s.w * 1.75 / spr.len / up, Math.pow(b, 2.9)), v = b * b * (1 - seg(b, .90, 1) * 1.35);
    return { x: lerp(innerWidth / 2, s.x, Math.pow(b, 1.8)), y: lerp(pt.cy - innerHeight * .055 * a, s.y, fall), sx: small * (1 - .14 * v), sy: small * (1 + .55 * v), r: clamp((s.x - innerWidth / 2) / innerWidth, -1, 1) * .26 * Math.sin(Math.PI * Math.min(1, b * 1.05)) * -1, b, a };
  }
  function land(j, a) { // it lands with its whole weight: the bar goes down under it and stays down for a moment, the tab swells round it, and everything comes back up slowly
    const t = tabs[j], q = t.getBoundingClientRect(), x = q.left + q.width / 2, y = innerHeight - DOCK, dock = $("#apptask"); t.classList.remove("springy"); t.classList.add("landed"); setTimeout(() => t.classList.remove("landed"), 700);
    dock.animate([{ transform: "none", easing: "cubic-bezier(.1,.9,.3,1)" }, { transform: `translateY(${13 * a}px)`, offset: .07 }, { transform: `translateY(${12 * a}px)`, offset: .19, easing: "cubic-bezier(.4,0,.25,1)" }, { transform: `translateY(${-5 * a}px)`, offset: .52, easing: "ease-in-out" }, { transform: `translateY(${1.5 * a}px)`, offset: .77 }, { transform: "none" }], { duration: 760 });
    t.animate([{ transform: `scale(${1 + .42 * a},${1 - .20 * a})`, filter: `brightness(2) drop-shadow(0 0 ${26 * a}px rgba(255,255,255,.55))`, easing: "cubic-bezier(.1,.9,.3,1)" }, { transform: `translateY(${3 * a}px) scale(${1 + .36 * a},${1 - .36 * a})`, filter: `brightness(1.4) drop-shadow(0 0 ${20 * a}px rgba(255,255,255,.4))`, offset: .08 }, { transform: `translateY(${3 * a}px) scale(${1 + .32 * a},${1 - .32 * a})`, offset: .20, easing: "cubic-bezier(.3,0,.2,1)" }, { transform: `translateY(${-13 * a}px) scale(${1 + .06 * a},${1 + .30 * a})`, filter: "none", offset: .46, easing: "ease-in-out" }, { transform: `translateY(${2 * a}px) scale(${1 + .05 * a},${1 - .10 * a})`, offset: .70 }, { transform: `translateY(${-1 * a}px) scale(1,${1 + .03 * a})`, offset: .86 }, { transform: "none", filter: "none" }], { duration: 760 });
    [$("#apptask .start"), ...tabs].forEach(o => { if (!o || o === t) return; const z = o.getBoundingClientRect(), far = (z.left + z.width / 2 - x) / Math.max(60, q.width), n = Math.abs(far), h = 12 * a * Math.exp(-Math.max(0, n - 1) / 1.8); o.animate([{ transform: "none" }, { transform: `translate(${Math.sign(far) * h * .7}px,${-h}px)`, offset: .34, easing: "ease-in" }, { transform: "none", offset: .74 }, { transform: `translateY(${-h * .12}px)`, offset: .87 }, { transform: "none" }], { duration: 620, delay: 45 + n * 30, easing: "cubic-bezier(.2,.7,.4,1)" }); }); // the ones beside it are shoved aside, nearest first
    const page = $("#" + IDS[j] + " .wrap"); if (page && a > .6) page.animate([{ transform: "none", easing: "cubic-bezier(.1,.9,.3,1)" }, { transform: "translateY(13px)", offset: .10 }, { transform: "translateY(12px)", offset: .20 }, { transform: "translateY(-3px)", offset: .58 }, { transform: "none" }], { duration: 700, easing: "ease-in-out" });
    shock = { x, y, t: 0, a, ink: tone(j) ? 0 : 1 }; pt.sinkV += 330 * a; pt.hit(x, innerHeight - 40, 1.3 * a); const q2 = .6 + .4 * a, F = S(); if ((j === 2 || j === 3) && F.metal) F.metal(q2); else if (j === 4 && F.nylon) F.nylon(q2); else F.slam && F.slam(q2, a > .6); // each in its own material
  }
  function fly2(P, top, bot) { held = P.fi !== null && P.fi > 0 && spr && spr.j === P.fi ? { u: 1 - P.fk, top, bot } : null; }
  function drawAir(dt) {
    if (!held && !shock) { if (dirty) { dirty = false; ax.setTransform(1, 0, 0, 1, 0, 0); ax.clearRect(0, 0, air.width, air.height); air.style.visibility = "hidden"; } return; }
    const W = innerWidth, H = innerHeight, T = H - DOCK, k = Math.min(devicePixelRatio || 1, 1.5); if (air.width !== Math.round(W * k) || air.height !== Math.round(H * k)) { air.width = Math.round(W * k); air.height = Math.round(H * k); } if (!dirty) { dirty = true; air.style.visibility = "visible"; } ax.setTransform(k, 0, 0, k, 0, 0); ax.clearRect(0, 0, W, H);
    if (shock) { // light runs out along the top of the taskbar
      const h = shock, u = (h.t += dt) / .62, ease = 1 - Math.pow(1 - Math.min(1, u), 3), c = h.ink ? "12,12,13" : "255,255,255"; if (u >= 1) shock = null; else {
        const R = W * .30 * h.a, g = ax.createRadialGradient(h.x, h.y, 0, h.x, h.y, R); g.addColorStop(0, `rgba(${c},${.20 * h.a * Math.pow(1 - u, 2.4)})`); g.addColorStop(.35, `rgba(${c},${.06 * h.a * Math.pow(1 - u, 2.2)})`); g.addColorStop(1, `rgba(${c},0)`); ax.save(); ax.beginPath(); ax.rect(0, 0, W, T); ax.clip(); ax.fillStyle = g; ax.fillRect(h.x - R, h.y - R, R * 2, R); ax.restore();
        const e = 40 + ease * W * .8, l = ax.createLinearGradient(h.x - e, 0, h.x + e, 0), o = (1 - u) * h.a; for (const [q, m] of [[0, 0], [.16, o], [.5, o * (1 - ease)], [.84, o], [1, 0]]) l.addColorStop(q, `rgba(${c},${m})`); ax.fillStyle = l; ax.fillRect(h.x - e, T - 3.5, e * 2, 3.5); }
    }
    if (held) {
      const { u, top, bot } = held, c0 = Math.max(0, top), c1 = Math.max(c0, Math.min(T, bot)), put = (img, p, al) => { ax.save(); ax.globalAlpha = al; ax.translate(p.x, p.y); ax.rotate(p.r); ax.scale(p.sx, p.sy); ax.drawImage(img, -spr.w / 2, -spr.h / 2, spr.w, spr.h); ax.restore(); };
      const p = pose(u), trail = p.b > .02 ? 9 : 0; for (const [y0, y1, img] of [[c0, c1, spr.img], [T, H, spr.bar]]) { if (y1 <= y0) continue; ax.save(); ax.beginPath(); ax.rect(0, y0, W, y1 - y0); ax.clip(); if (y0 < T) for (let n = 1; n <= 5; n++) put(spr.dark, { ...p, x: p.x + n * 2.2 * p.a, y: p.y + (8 + n * 7) * p.a * (1 - p.b * .6), sx: p.sx * 1.004 }, (tone(spr.j) ? .20 : .05) * p.a * (1 - p.b)); // its shadow falls away from it as it lifts
         for (let n = trail; n > 0; n--) put(img, pose(Math.max(0, u - n * .016)), .15 * (1 - n / (trail + 1)) * p.b); put(img, p, 1); ax.restore(); } // under the page, over the taskbar, with the speed left hanging behind it
    }
  }
  const spring = i => { const t = tabs[i]; t.classList.remove("springy"); void t.offsetWidth; t.classList.add("springy"); setTimeout(() => t.classList.remove("springy"), 300); };
  // sounds and knocks that belong to moments in the change
  function moments(i, j, a, b) {
    const up = q => a < q && b >= q, dn = q => a > q && b <= q;
    const G = i ? (i < 3 ? 13 : 0) : 52, at = q => Math.floor(Math.min(q, .86) / .86 * G + 1e-6), n0 = at(a), n1 = at(b); // the pieces of the next word, heard as they come in: so many between nothing and a whole word, whichever way it runs
    if (G && n0 !== n1 && S().gather) for (let k = 0; k < Math.min(3, Math.abs(n1 - n0)); k++) S().gather(i, Math.max(n0, n1) / G, Math.sign(n1 - n0));
    if (dn(2.79) && j) { spring(j); S().tup && S().tup(); }
    if (i === 3 && j === 4 && (up(1.03) || dn(1.03))) { punch = Math.max(punch, .006); S().clasp && S().clasp(); if (up(1.03)) pt.sinkV += 60; } else if (i === 3 && j === 4) { /* nothing slams while a jacket is being done up */ }
    else if (up(1) || dn(2.28)) { punch = .018; pt.hit(innerWidth / 2, pt.cy, 1); const F = S(); if (up(1) && !i && F.form) F.form(); else if (up(1) && i < 3 && F.fuse) F.fuse(i); else F.slam && F.slam(.55); }
    if (up(2.8)) { if (j) land(j, 1); else S().slam && S().slam(.35); }
  }
  // ---------- the metal balls beside the jobs: they hang on slack springs, roll to your cursor, knock into each other, and can be picked up and thrown ----------
  const h21 = (x, y) => { x = x * 123.34 % 1; y = y * 456.21 % 1; const d = x * (x + 45.32) + y * (y + 45.32); return (x + d) * (y + d) % 1; };
  const balls = [0, 1, 2, 3, 4].map(f => ({ f, side: f % 2, a: h21(f, 3.7), b: h21(f, 9.1), x: 0, y: 0, vx: 0, vy: 0, hx: 0, hy: null, r: 0, s: 0, sv: 0, nx: 1, ny: 0 })); let grip = null, over = null, room = null, roomAt = 0;
  function margins() { // how far the words really reach on either side, which changes when a job is opened
    const el = $("#tl"), b = el.getBoundingClientRect(); let l = b.left, t = b.right; if (innerWidth >= 900) { l = 1e5; t = 0; const g = document.createRange(); for (const q of $$(".job", el)) { const z = q.getBoundingClientRect(); if (z.bottom < -200 || z.top > innerHeight + 200) continue; const w = $(".when", q); if (w) { g.selectNodeContents(w); l = Math.min(l, g.getBoundingClientRect().left); } for (const e of [$(".jt", q), $(".co span", q)]) if (e) t = Math.max(t, e.getBoundingClientRect().right); if (q.classList.contains("open")) t = Math.max(t, z.right); } if (!t) { l = b.left; t = b.right; } } return [l, t];
  }
  function roll(dt, free) { // free: the page is at rest, so your hand counts
    const W = innerWidth, H = pt.h, L = pt.box[0], R = W - pt.box[1], mx = (pt.mt[0] * .5 + .5) * W, my = (pt.mt[1] * .5 + .5) * H, here = free && pt.handT > 0; let moving = false; over = null;
    for (const b of balls) {
      const m = Math.max(b.side ? R : L, 0), k = seg(m, 44, 96), r = Math.min(m * .30, 78) * (.45 + .75 * b.a) * k * k * (3 - 2 * k), hx = lerp(r * .35, Math.max(m - r - 34, r * .35), b.b), P = H * 1.36, slot_ = P * ((b.f - b.side) * .5 + .30 + .45 * b.side) / (3 - b.side), hy = ((slot_ + scrollY * (b.side ? .23 : .30)) % P + P) % P - H * .18 + Math.cos(pt.t * .19 + b.f * 1.3) * r * .12; b.r = r;
      b.hx = (b.side ? W - hx : hx) + Math.sin(pt.t * .23 + b.f * 2.1) * r * .12; if (b.hy === null || Math.abs(hy - b.hy) > H * .5 || !r) { b.x = b.hx; b.y = hy; b.vx = b.vy = b.s = b.sv = 0; if (grip === b) grip = null; } else b.y += hy - b.hy; b.hy = hy; // scrolling carries it along; round the back of the page it starts afresh
    }
    const n = Math.max(1, Math.min(4, Math.ceil(dt * 160))), s = dt / n;
    for (let c = 0; c < n; c++) {
      for (const b of balls) { if (b.r < 4) continue;
        const dx = mx - b.x, dy = my - b.y, l = Math.hypot(dx, dy), g = grip === b, w = g ? 1 : here && (b.side ? mx > pt.box[1] + 4 : mx < pt.box[0] - 4) ? Math.pow(1 - seg(l, b.r * .6, b.r + 210), 1.5) : 0, ks = g ? 420 : 74 * w, kd = g ? 26 : 1.5 + 5.5 * w, kh = 9 * (1 - Math.min(1, w * 1.6)); // near your cursor the pull home lets go and it comes to you
        b.vx += (dx * ks + (b.hx - b.x) * kh - b.vx * kd) * s; b.vy += (dy * ks + (b.hy - b.y) * kh - b.vy * kd) * s; const v = Math.hypot(b.vx, b.vy); if (v > 3200) { b.vx *= 3200 / v; b.vy *= 3200 / v; } b.x += b.vx * s; b.y += b.vy * s;
        const lo = b.side ? pt.box[1] + b.r + 28 : b.r * .55, hi = b.side ? W - b.r * .55 : pt.box[0] - b.r - 28, hitX = e => { b.x = e; if (Math.abs(b.vx) > 60) { b.nx = 1; b.ny = 0; b.sv -= Math.min(5, Math.abs(b.vx) / 260); } b.vx *= -.62; }; if (hi > lo) { if (b.x < lo && b.vx < 0) hitX(lo); else if (b.x > hi && b.vx > 0) hitX(hi); }
      }
      for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) { const p = balls[i], q = balls[j]; if (p.r < 4 || q.r < 4 || p.side !== q.side) continue; const dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || 1, gap = p.r + q.r + 5 - l; if (gap <= 0) continue; const nx = dx / l, ny = dy / l, mp = grip === p ? 1e6 : p.r * p.r, mq = grip === q ? 1e6 : q.r * q.r, t = mp + mq, vn = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny; p.x -= nx * gap * mq / t; p.y -= ny * gap * mq / t; q.x += nx * gap * mp / t; q.y += ny * gap * mp / t; if (vn < 0) { const J = -1.86 * vn; p.vx -= nx * J * mq / t; p.vy -= ny * J * mq / t; q.vx += nx * J * mp / t; q.vy += ny * J * mp / t; for (const b of [p, q]) { b.nx = nx; b.ny = ny; b.sv -= Math.min(5, -vn / 240); } } }
      for (const b of balls) { const v = Math.hypot(b.vx, b.vy); if (v > 140 && b.s >= -.01) { b.nx = b.vx / v; b.ny = b.vy / v; } b.sv += ((v > 140 ? Math.min(.20, v / 6500) : 0) - b.s) * 210 * s - b.sv * 11 * s; b.s = clamp(b.s + b.sv * s, -.24, .26); }
    }
    for (const b of balls) { pt.balls.set([b.x, b.y, b.r, 0], b.f * 4); pt.bend.set([b.nx, b.ny, b.s, 0], b.f * 4); if (Math.abs(b.vx) + Math.abs(b.vy) > 12) moving = true; if (here && b.r > 4 && Math.hypot(mx - b.x, my - b.y) < b.r * 1.12) over = b; }
    return moving;
  }
  const ballAt = e => !inapp() || !room || jump || cur !== 2 || e.target.closest("#apptask,#nav,.wbtns") ? null : balls.find(b => b.r > 4 && Math.hypot(e.clientX - b.x, pt.h - e.clientY - b.y) < b.r * 1.12) || null;
  addEventListener("pointerdown", e => { const b = e.pointerType === "mouse" && e.button === 0 && ballAt(e); if (b) { grip = b; root.classList.add("holding"); } }, true); addEventListener("mousedown", e => { if (grip) e.preventDefault(); }, true);
  let threw = false; for (const n of ["pointerup", "pointercancel", "blur"]) addEventListener(n, () => { if (grip) { grip = null; threw = true; setTimeout(() => threw = false, 0); root.classList.remove("holding"); } }, true); addEventListener("click", e => { if (threw || (e.detail && ballAt(e))) { threw = false; e.stopPropagation(); e.preventDefault(); } }, true); // a ball in front of a job takes the click
  addEventListener("pointerdown", e => { if (inapp() && cur === 0 && !e.target.closest("a,button")) pt.hg.hit = [e.clientX, pt.h - e.clientY, 3.2]; }, { passive: true }); // a click on the first page drops a stone in the landscape
  // ---------- the slider's tab hangs, and is pulled along when the zipper moves; the sound follows its speed ----------
  const zp = { y: null, v: 0, a: 0, w: 0 };
  function tug(dt, P) {
    const y = P.zip && P.coat ? P.zip[0] : null, v = y !== null && zp.y !== null && dt > 0 ? (y - zp.y) / dt : 0; zp.y = y; zp.v = lerp(zp.v, v, 1 - Math.exp(-dt * 22)); const goal = zp.v > 70 ? Math.PI * .97 : 0, n = Math.max(1, Math.ceil(dt * 240)), h = dt / n; for (let i = 0; i < n; i++) { zp.w += ((goal - zp.a) * 150 - zp.w * 13) * h; zp.a += zp.w * h; } pt.pull = zp.a;
    const speed = Math.abs(zp.v), runs = speed > 25 && y !== null && !(P.closed >= 1); if (S().zip && (runs || zp.on)) { zp.on = runs; S().zip(runs ? speed : 0, P.closed || 0, zp.v < 0 ? -1 : 1); } return speed > 5 || Math.abs(zp.w) > .05;
  }
  let cur = 0, tabNow = -1; const mark = i => { if (i === tabNow) return; tabNow = i; tabs.forEach((t, k) => t.setAttribute("aria-current", k === i)); };

  // ---------- clicking a tab: straight from this title to that one ----------
  let jump = null, g0 = null, w0 = 0, live = false, prev = 0;
  function go(id) {
    let j = IDS.indexOf(id); if (id === "top") j = 0; if (j < 0 || !pt.set) return false; measure(); if (jump) return true;
    if (j === cur && g0 === null) { scrollTo({ top: tops[j], behavior: "smooth" }); return true; }
    jump = { i: cur, j, w: 0, wait: .15, to: tops[j] }; g0 = null; root.classList.add("hop"); return true;
  }
  window.WORLDS = { go, ready: () => pt.dead || document.hidden || (pt.ready() && !!pt.words[1]), robot: () => pt.boot() }; window.__balls = balls;

  // where in a change the scroll position asks to be: gathering follows your scroll, the slam and the drop always finish at full speed once they start
  // on the first page it starts with the first turn of the wheel, and the word forms lower down and rides up with the page
  const want = (g, q) => { const [a, b, s, c, d, e] = g ? [.64, 1.12, 1.23, 1.32, 1.72, 1.85] : [Math.max(.03, 1.015 - gaps[0].y / vh), .93, 1.02, 1.12, 1.58, 1.76]; return q < a ? 0 : q < b ? .86 * (q - a) / (b - a) : q < s ? .86 : q < c ? 1.06 : q < d ? lerp(1.06, 1.9, (q - c) / (d - c)) : q < e ? 2.2 : 2.8; };
  const pace = w => w < .86 ? 1.6 : w < 1.06 ? 2 : w < 1.9 ? 2 : w < 2.28 ? 3.2 : .92; // units per second

  function bare() { // the graphics card is still preparing the pages: show the page's plain colour, never what the desktop left on the canvas
    if (pt.dead) return; const g = pt.g, c = gaps[LAST - 1] && scrollY >= gaps[LAST - 1].y + gaps[LAST - 1].h * .5 ? WHITE : BLACK; g.bindFramebuffer(g.FRAMEBUFFER, null); g.clearColor(c[0], c[1], c[2], 1); g.clear(g.COLOR_BUFFER_BIT);
  }
  function step(dt) {
    if (!pt.ready(window.__hold)) return bare(); let P, top = -1e5, bot = 1e5; punch *= Math.exp(-dt * 14); const y = scrollY;
    if (jump) {
      const J = jump, a = J.w; if (J.wait > 0) J.wait -= dt; else J.w = Math.min(2.8, J.w + dt * (J.w < .86 ? 1.55 : J.w < 1.06 ? 2 : J.w < 1.9 ? 1.8 : J.w < 2.28 ? 2.8 : 1.05)); P = rest(J.i); const undo = J.i === 4 && J.j === 3 && J.w < 1.9; if (undo) { change(P, 3, 4, 1.06 * (1 - sm(seg(J.w, 0, 1.62))) - .0001, false); P.mat.pad = 0; } else change(P, J.i, J.j, J.w, true); if (J.j && J.w >= 2.28 && a < 2.28) snap(J.i, J.j, true); if (!undo) moments(J.i, J.j, a, J.w);
      if (J.w > 1.45 && !J.moved) { J.moved = true; cur = J.j; scrollTo({ top: J.to, behavior: "instant" }); measure(); if (Math.abs(tops[J.j] - J.to) > 2) scrollTo({ top: tops[J.j], behavior: "instant" }); }
      mark(J.w < 2.8 ? (J.w < 1.55 ? J.i : -1) : J.j); if (J.w >= (J.j ? 2.8 : 2.5)) root.classList.remove("hop"); if (J.w >= 2.8) { jump = null; cur = J.j; w0 = 0; }
    } else {
      let g = -1, q = 0; for (let k = 0; k < gaps.length; k++) { q = (y - gaps[k].y) / vh + 1; if (q > 0 && q < gaps[k].h / vh + (g0 === k && w0 < 2.8 ? 1 : .55)) { g = k; break; } }
      if (g < 0 && g0 !== null) { // the space between the two pages has left the screen, and its title leaves with it
        const down = y > gaps[g0].y, end = down ? 2.8 : 0;
        if (w0 !== end) { w0 = end; punch = 0; pt.fl = 0; pt.shk = 0; if (down) land(g0 + 1, .45); }
      }
      if (g >= 0) {
        if (g !== g0) { if (g0 !== null || Math.abs(g - cur) > 1 || !live) w0 = want(g, q) > 2.2 ? 2.8 : 0; else w0 = cur > g ? 2.8 : 0; g0 = g; }
        // going back up, the change keeps pace with the hand
        const t = want(g, q), a = w0, sp = t > w0 ? pace(w0) * (q > gaps[g].h / vh ? 2.6 : 1) : pace(w0 - 1e-4) * (1.4 + 2.2 * (w0 - t)); w0 += clamp(t <= .86 && w0 <= .86 ? (t - w0) * (1 - Math.exp(-dt * 7)) : t - w0, -sp * dt, sp * dt); if (Math.abs(t - w0) < .0005) w0 = t; // while a word gathers it glides after your scroll, so a notched wheel still looks smooth
        P = rest(g); change(P, g, g + 1, w0); top = gaps[g].y - y; bot = top + gaps[g].h; if (w0 >= 2.28 && w0 < 2.8 && (a < 2.28 || !fits(g + 1))) snap(g, g + 1);
        if (g === 2 || g === 3) P.under = [-1e5, 1e5]; // RESUME, cut into the leather, stays where it is while the resume slides over it
        if (!g) { const u = top + (pt.words[1] ? pt.words[1].h : 0) * pt.S * .5 + 30 - pt.cy; P.low = u > 90 ? u : u > -90 ? (u + 90) * (u + 90) / 360 : 0; } // the spot where PROJECTS forms keeps clear of the page above it
        P.pg = [g, g + 1]; P.clip = [pt.h - bot, pt.h - top]; if (live) moments(g, g + 1, a, w0); cur = P.act; mark(w0 >= 2.8 ? g + 1 : w0 < 1.55 ? g : -1); if (q > gaps[g].h / vh + .5 || q < .02) { if (w0 === 2.8 || w0 === 0) g0 = null; }
      } else { cur = 0; for (let k = 1; k <= LAST; k++) if (y >= gaps[k - 1].y + gaps[k - 1].h - vh * .6) cur = k; g0 = null; P = rest(cur); mark(cur); }
    }
    live = true;
    const tugging = tug(dt, P);
    const near2 = cur === 2 || (g0 !== null && (g0 === 1 || g0 === 2)); if (near2 && (!room || (roomAt -= dt) <= 0)) { const n = margins(); roomAt = .12; room = room ? room : n.slice(); room.to = n; } if (!near2) room = null;
    if (room) { const k = 1 - Math.exp(-dt * 7); room[0] = lerp(room[0], room.to[0], k); room[1] = lerp(room[1], room.to[1], k); }
    const bx = cur === 2 ? null : $(cur === 0 ? ".landing" : cur === 1 ? ".pmd" : cur === 4 ? "#hob" : ".rgrid").getBoundingClientRect(); pt.box = room ? [room[0], room[1]] : cur === 5 ? [-1e4, 1e5] : bx ? [bx.left, bx.right] : pt.box;
    const rolling = room ? roll(dt, !jump && cur === 2 && w0 !== undefined && (g0 === null || w0 === 0 || w0 === 2.8)) : false; const sig = grip ? 2 : over ? 1 : 0; if (sig !== roll.sig) { roll.sig = sig; root.classList.toggle("onball", sig > 0); } if (!room) over = grip = null;
    setFly(P.fi === 0 ? 0 : null, P.fk, P.out); fly2(P, top, bot); drawAir(dt);
    if (P.fi === 0 && cut) fly.style.clipPath = cut = "";
    const nm = P.fi === 0 || (P.title > 0 && (P.wa === 0 || P.wb === 0)) ? "hidden" : ""; if (h2.style.visibility !== nm) h2.style.visibility = nm;
    // when nothing is changing, half the frames are plenty for a drifting background
    const calm = !jump && g0 === null && y === step.y && pt.shk < .2 && !pt.hits.length && !(pt.hand > .02) && !rolling && !tugging && Math.abs(pt.sinkV) < 2 && cur !== 0; step.y = y; step.n = (step.n | 0) + 1; step.acc = (step.acc || 0) + dt; if (calm && dt < .02 && step.n % 2) return; pt.frame(calm ? Math.min(.05, step.acc) : dt, P); step.acc = 0;
  }
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; const x = e.clientX / innerWidth * 2 - 1, y = 1 - e.clientY / pt.h * 2; if (pt.hand < .02) pt.m = [x, y]; pt.mt = [x, y]; pt.handT = e.clientY > innerHeight - DOCK || e.clientY < BAR ? 0 : 1; }, { passive: true }); root.addEventListener("pointerleave", () => { pt.handT = 0; });

  let on = false, raf = 0; const start = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }; function loop(now) { if (!on) return; raf = requestAnimationFrame(loop); if (window.__hold) return; const dt = Math.min(.05, (now - (prev || now)) / 1000) || .016; prev = now; inapp() ? step(dt) : deskStep(dt); }
  // ---------- the desktop answers to the cursor, to clicks and to fingers ----------
  const deskStep = dt => pt.desk(dt), lift = () => { if (!inapp()) pt.press(false); };
  addEventListener("pointermove", e => { if (!inapp()) pt.touch(e.clientX, e.clientY); }, { passive: true });
  addEventListener("pointerdown", e => { if (!inapp()) { pt.touch(e.clientX, e.clientY, true); pt.press(true); } }, { passive: true, capture: true }); for (const n of ["pointerup", "pointercancel", "blur"]) addEventListener(n, lift);
  let state = ""; const wake = () => { const v = inapp(), now = document.hidden ? "" : v ? "app" : "desk"; if (now === state) return; const was = on; state = now; on = !!now; if (pt.D) pt.D.fresh = true; if (!v) { if (live) setFly(null); held = shock = null; drawAir(0); S().zip && S().zip(0, 0, 1); live = false; jump = null; g0 = null; root.classList.remove("hop"); if (on && !was) { prev = 0; start(); } return; } root.classList.remove("hop"); jump = null; g0 = null; tabNow = -1; prev = 0; measure(); live = false; if (scrollY < innerHeight * .5) pt.up = 0; if (!was) start(); };
  new MutationObserver(wake).observe(root, { attributes: true, attributeFilter: ["class"] }); document.addEventListener("visibilitychange", wake);
  window.__step = dt => inapp() ? step(dt) : pt.desk(dt); window.__pt = pt; window.__st = () => ({ cur, g0, w0, jump });

  // titles are measured while the visitor is still on the desktop
  (async () => { for (let i = 0; i <= LAST; i++) { try { await Promise.race([document.fonts.load(`100px "${WORDS[i][1]}"`, WORDS[i][0]), new Promise(r => setTimeout(r, 5000))]); } catch (e) {} await new Promise(r => setTimeout(r, 60)); pt.word(i); } window.__words = 1; })();
  // things settle in as they arrive
  root.classList.add("rv"); const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting || !inapp() || (root.classList.contains("hop") && !(jump && jump.moved))) return; io.unobserve(e.target); e.target.classList.add("in"); }), { threshold: .06, rootMargin: "0px 0px -11% 0px" });
  $$(".job,.rpic").forEach(e => io.observe(e));
  wake();
}
