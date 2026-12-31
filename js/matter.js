// Two materials with real depth. A height is worked out first, at about half size: how far the ferrofluid or the padding stands off the page, in px.
// The page then looks at that height from a camera and lights it like a product shot.
const COMMON = `
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float word(sampler2D s, vec2 uv){ vec2 c = clamp(uv, vec2(.003), vec2(.997)); return texture2D(s, c).r + length((uv-c)*vec2(1.,.4375)); }
float field(vec2 p){ vec2 uv = vec2((p.x-uC.x)/uC.z+.5, (p.y-uC.y)/(uC.z*.4375)+.5); float a = word(uWA, uv); if(uE > 0.) a = mix(a, word(uWB, uv), uE) - .0032*sin(3.14159*uE); return uC.z*a; }
float soft(vec2 p, float r){ return .25*(field(p+vec2(r,0.))+field(p-vec2(r,0.))+field(p+vec2(0.,r))+field(p-vec2(0.,r))); }`;
// the jacket's two fronts. uZip: how high the slider is, how far the open part stands apart, how far both fronts are still pulled aside, and whether there is a zipper at all
const FRONT = `
uniform vec4 uZip; float gapAt(float y){ float k = max(y-uZip.x,0.); return uZip.z + uZip.y*(1.-exp(-k/(uRes.y*.40)))*k/(k+70.); }`;
export const HEIGHT = `
precision highp float; varying vec2 vU; uniform vec2 uRes, uMouse, uBox, uClip; uniform vec3 uC; uniform vec4 uHitA, uHitB; uniform float uT, uScroll, uHand, uE, uWd, uGt, uOf; uniform vec2 uPg; uniform vec4 uBl[5], uBs[5]; uniform int uKd; uniform float uPrint; uniform sampler2D uWA, uWB;
${COMMON}${FRONT}
float smn(float a, float b, float k){ float h = max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
// ---- the magnetic liquid: drops that lie in the margins of a page, or wait just off screen, and run together into a word ----
float gG = 0., gO = 0.; // how far the drops have set off towards the word, and whether they start off screen. One that would pass behind the writing on a page shrinks away first
float aim(float j){ return uC.x+(j/7.-.5)*uC.z*.78; } // eight places along the word where the liquid pours in
float gR; // how big the drop under this point is, so that each one is a whole dome
float pools(vec2 p){
  float rs = 0., rn = 1e-5, d = 1e4, H = uRes.y, S = uC.z; for(int i=0; i<8; i++){ float f = float(i), sd = mod(f,2.), b = h21(vec2(f,9.1)), m = max(sd<.5?uBox.x:uRes.x-uBox.y, 0.), r = 0., st = 0.; vec2 c = vec2(sd<.5?0.:uRes.x,H*.5), sv = vec2(1.,0.);
    if(i < 5){ c = uBl[i].xy; r = uBl[i].z; sv = uBs[i].xy; st = uBs[i].z; } // five of them are the balls that roll about in the margins: where each one is comes from worlds.js, which moves them like real weights
    float q = smoothstep(0.,1.,clamp(gG*1.7-.08*f,0.,1.)), g = max(r, S*.034*step(1e-3,gG)), od = m < 60. ? 1. : gO; c = mix(c, vec2(sd<.5 ? -S*.10 : uRes.x+S*.10, uC.y+(b-.5)*H*.62), od);
    vec2 t = vec2(aim(mod(f*3.,8.)), uC.y); c = mix(c,t,q); g *= mix(1.,.80,q)*(1.-smoothstep(.66,1.,gG)); g *= 1.-smoothstep(-g*1.9,-g*.7,min(c.x-uBox.x,uBox.y-c.x))*smoothstep(-g*1.5-50.,-g*.9,c.y-uClip.y); if(g < 1.) continue;
    vec2 v = p-c, sn = vec2(-sv.y,sv.x); st *= (1.-q)*(1.-od); v = sv*dot(v,sv)/(1.+st) + sn*dot(v,sn)*(1.+st*.55); v.x *= 1.-.52*sin(3.1416*q); float ds = length(v)-g, wt = exp(-max(ds,-g)/(S*.026)); rs += g*wt; rn += wt; d = smn(d, ds, S*.055*max(gG,.12)); }
  gR = rs/rn; return d;
}
float wordy(vec2 p, float r){ // the word fills from those eight places outwards, the way liquid finds its way through a channel
  if(uWd < .42) return 1e4; float S = uC.z, cl = min(uClip.y-p.y, p.y-uClip.x), j = clamp(floor(((p.x-uC.x)/(S*.78)+.5)*7.+.5),0.,7.), ro = S*mix(-.03,.24,smoothstep(.44,.98,uWd));
  return soft(p,r) - S*.0036 + smoothstep(ro-S*.060,ro,length(p-vec2(aim(j),uC.y)))*S*.075 + max(0.,46.-cl)*1.6; }
float still(vec2 p, out float dw){ dw = wordy(p, uC.z*.0032); return smn(dw, pools(p), max(8.,uC.z*.060*(1.-smoothstep(.72,1.,uWd)))); }
void main(){
  vec2 p = vU*uRes; float S = uC.z, dw; bool lo = p.y < uClip.x; gG = lo ? 0. : uGt; gO = lo ? step(abs(uPg.y-1.),.5) : uOf;
  if(uKd == 2){
    float d = still(p,dw), tw = dw, wb = smoothstep(S*.004,-S*.004,dw-d-S*.012), d0 = d, w = 0., mg = 0., sw = 0.; vec2 m = (uMouse*.5+.5)*uRes, q = p-m; float far = length(q); w = mix(max(gR,S*.012), S*.0205, wb); float H = min(S*.0300, w*.66);
    if(uHand > .01 && uWd > .86 && far < S*.26){ float x = wordy(m,S*.0032); mg = uHand*smoothstep(.86,.90,uWd)*smoothstep(S*.060,-S*.030,x); if(mg > .01){ sw = mg*exp(-far*far/(S*S*.0046)); float loose = 1.-smoothstep(S*.05,S*.01,x); d = smn(d, far-S*(.046*mg-.012)+S*.2*(1.-loose), max(1.,S*.120*mg*loose)); } } // a magnet under the cursor: the finished letters near it swell softly. The drops on their way in take no notice of it
    w += max(d0-d,0.)*(1.-wb); float t = 1.-clamp(-d/w,0.,1.), h = d<0. ? mix(H,S*.0200,wb)*sqrt(max(0.,1.-t*t))*(1.+mix(.62,.28,wb)*sw) : 0.; // drops are domes, letters are rounded bars
    gl_FragColor = vec4(h, d, smoothstep(26.,6.,tw), 1.); return;
  }
  if(uKd == 3){ // ---- black leather with a double row of stitching all the way round, and a word pressed into it ----
    float wide = smoothstep(480.,900.,uRes.x), sp = mix(4.8,9.,wide), mg = mix(10.,min(34.,uRes.x*.028),wide), pc = mix(15.,18.,wide); vec2 hf_ = vec2(uRes.x*.5-mg, (uRes.y-92.)*.5-mg), q = abs(p-vec2(uRes.x*.5,54.+(uRes.y-92.)*.5)); float ra = mix(34.,64.,wide); vec2 a = q-hf_+ra; float d = length(max(a,0.))+min(max(a.x,a.y),0.)-ra;
    float l1 = hf_.y-ra, l2 = l1+ra*1.5708, L = l2+hf_.x-ra, l = a.x>0. && a.y>0. ? l1+ra*atan(a.y,a.x) : a.x>a.y ? q.y : l2+hf_.x-ra-q.x, pt = L/floor(L/pc+.5), x = (fract(l/pt+.5)-.5)*pt, y = abs(d)-sp, r0 = mix(2.1,2.7,wide), hl = pt*.33, th = 0., cl = min(uClip.y-p.y, p.y-uClip.x), am = smoothstep(.30,.95,uWd)*smoothstep(0.,60.,cl), dl = uWd > .002 ? soft(p,S*.0016) : 1e4, sk = 1.-smoothstep(.0,.35,uWd)*smoothstep(0.,60.,cl)*(1.-smoothstep(S*.030,S*.075,dl)); // sk: the border stops short of a word that is as wide as the screen
    float h = (vn(p*.0045)-.5)*16.+(vn(p*.013+7.)-.5)*3. + sk*(4.5*exp(-pow((abs(d)-sp*2.1)/(sp*1.22),2.)) - 6.*exp(-d*d/(sp*1.8))); h -= sk*1.6*exp(-(pow(abs(x)-pt*.5,2.)+y*y)/7.); // the seam, the padding either side of it, and a hole at the end of every stitch
    float sy = y-x*.10, sd = length(vec2(max(abs(x)-hl,0.),sy)); if(sd < r0+1.){ th = sk*smoothstep(r0+.6,r0-.6,sd); h = mix(h, h+1.+sqrt(max(r0*r0-sd*sd,0.))*1.2*(1.-pow(abs(x/pt*2.),3.)*.8)+.45*abs(sin((x*.8+sy*1.05)*3.1416/(r0*.95))), th); }
    float lt = 0.; if(uWd > .002){ h -= am*(S*.0105*(1.-smoothstep(-S*.0016,S*.0004,dl)) + S*.0016*exp(-max(dl,0.)/(S*.0030))); lt = am*smoothstep(.8,-.8,dl); }
    vec2 m = p-(uMouse*.5+.5)*uRes; h -= uHand*7.*exp(-dot(m,m)/5200.); gl_FragColor = vec4(h, 9., lt, th); return;
  }
  // ---- a puffer jacket: fat quilted baffles running out from a zipper, sewn with thick cord. It hangs still: only the zipper and your hand move it ----
  float mid = uRes.x*.5, sd = p.x < mid ? -1. : 1., xm = abs(p.x-mid)-(uZip.w > .5 ? gapAt(p.y) : 0.); if(uZip.w > .5 && xm < -2.){ gl_FragColor = vec4(0.,99.,0.,0.); return; }
  float s = min(uRes.y*.25, 230.), k0 = min(uRes.y*.162, 150.), tp = uZip.w > .5 ? 17.*1.32*clamp(uRes.y/900.,.68,1.2)*clamp(uRes.x/1000.,.52,1.) : -1e3; vec2 pm = vec2(mid+sd*xm, p.y), q = pm; // pm: the place on the cloth itself, wherever that front hangs right now
  q.y += s*(.045*sin(q.x/s*.60+.8*sd)+.05*vn(q/s*.6) - .11*pow(xm/(uRes.x*.5),2.)); float y = (q.y-uC.y)/s+20.5, row = floor(y), t = y-row, e = min(t,1.-t), n = row*7.3+sd*3.1;
  float dx = max(xm-tp,0.), dy = e*s, u0 = 1.-clamp(dy/(s*.5),0.,1.), u1 = 1.-clamp(dx/(s*.40),0.,1.), b = pow(max((1.-u0*u0)*(1.-u1*u1),0.),.46), rr = s*.20, de = (dx<rr && dy<rr) ? rr-length(vec2(rr-dx,rr-dy)) : min(dx,dy);
  // every crease starts at a stitch, is sharpest there and runs out into the padding
  vec2 z = q/s + .03*sin(q.yx/s*7.); float c1 = vn(vec2(z.x*5.4,n)), c2 = vn(vec2(z.x*12.5+c1,n+3.)), c3 = vn(vec2(z.x*5.4+9.,n+5.)), c4 = vn(vec2(z.x*12.5+c3,n+8.)), c5 = vn(vec2(z.y*6.0,n+11.)), T = 1.-t;
  float cu = c1*c1*exp(-T*(4.4+4.*c2))+c2*c2*exp(-T*12.)*.7, cd = c3*c3*exp(-t*(4.4+4.*c4))+c4*c4*exp(-t*12.)*.7, cv = c5*c5*exp(-dx/s*5.5);
  float h = s*(.50*b*(.91+.18*vn(z*.9+n)) - (.125*(cu+cd) + .13*cv)*smoothstep(0.,.14,de/s) + (vn(z*vec2(2.4,2.7)+n)-.5)*.045*b), sm = max(de,0.), lt = 0., th = 0.;
  // the cord: short, slightly slanted lengths of it, one after the other along every seam, each pulling the cloth in a little at its ends
  float st = k0*.255, r0 = k0*.045, half_ = st*.345, over = t<.5 ? t*s : (t-1.)*s, sr = t<.5 ? row : row+1., along = (fract(q.x/st+.37*mod(sr*1.7,1.))-.5)*st; h += k0*.030*(.5-.5*cos(6.2832*(along/st+.5)))*exp(-abs(over)/(k0*.085))*smoothstep(0.,k0*.05,abs(over));
  float sy = over-along*.17, sq = length(vec2(max(abs(along)-half_,0.),sy)); if(sq < r0+1. && xm > tp+r0){ th = smoothstep(r0+.6,r0-.6,sq); float bow = 1.-pow(abs(along/st*2.),3.)*.8; h = mix(h, k0*.045+sqrt(max(r0*r0-sq*sq,0.))*1.25*bow + .60*abs(sin((along*.80+sy*1.05)*3.1416/(r0*.95))), th); }
  if(uWd > .002 && uPrint > .5){ float cl = min(uClip.y-p.y, p.y-uClip.x), dl = soft(pm,S*.0014); lt = uWd*smoothstep(0.,60.,cl)*smoothstep(.9,-.9,dl); h += 1.4*uWd*smoothstep(1.4,-1.8,dl); } // printed: the ink lies on the cloth and goes wherever it goes
  else   if(uWd > .002){ float cl = min(uClip.y-p.y, p.y-uClip.x), am = uWd*smoothstep(0.,60.,cl), dl = soft(p,S*.0022), g = S*.0075, w = S*.026;
    float o = smoothstep(g*.6,g*7.5,dl), in_ = am*(1.-smoothstep(g*4.,g*6.,dl)); th *= 1.-in_; h = mix(h, h*mix(.34,1.,o), am); // the padding is held down around the letters, and its own cord stops short of them
    float rg = exp(-pow((dl-g*3.7)/(g*1.3),2.)); if(rg > .01){ vec2 ee = vec2(S*.007,0.); rg *= smoothstep(.35,.95,length(vec2(soft(p+ee,S*.004)-soft(p-ee,S*.004),soft(p+ee.yx,S*.004)-soft(p-ee.yx,S*.004)))/(ee.x*2.)); } h += am*S*.010*rg; sm = mix(sm, min(sm+(1.-o)*99., abs(dl-g*1.30)), step(.3,am));
    if(dl < g){ float db = .5*(soft(p,S*.0060)+soft(p,S*.0110)), k = 1.-clamp(-(mix(dl,db,smoothstep(0.,-S*.008,dl))-S*.002)/w,0.,1.), pf = sqrt(max(0.,1.-k*k)), cs = vn(p*(.040*1290./S))*.6+vn(p*(.085*1290./S)+7.)*.4; float L = S*.034*pf*(.95+.10*vn(p*(6./S))) - S*.0062*pow(cs,1.5)*exp(dl/(S*.012))*smoothstep(0.,-S*.003,dl); h = mix(h, max(L,0.)+h*.12, am*smoothstep(g*.4,-g*.3,dl)); }
    lt = am*smoothstep(.9,-.9,dl); }
  vec2 m = p-(uMouse*.5+.5)*uRes; float md = length(m)/s; // press it with the cursor and it gives
  h -= uHand*s*(.19*exp(-md*md/.20)*(.35+.65*b) - .010*sin(atan(m.y,m.x)*7.+3.*vn(p/s*2.))*exp(-pow((md-.66)/.26,2.)));
  gl_FragColor = vec4(h, sm, lt, th);
}`;
// the cord sewn around the letters: one point for every stitch, laid along the outline
export const SEWV = `attribute vec4 a; uniform vec2 uRes, uClip; uniform vec3 uC; uniform float uSc, uLn, uTo; varying vec2 vD; varying float vL, vF;
void main(){ vec2 p = uC.xy+a.xy*uC.z; vD = vec2(cos(a.z),sin(a.z)); vL = uLn*uC.z; vF = smoothstep(10.,60.,min(uClip.y-p.y,p.y-uClip.x))*step(a.w,uTo); gl_Position = vec4(p/uRes*2.-1.,0.,1.); gl_PointSize = vL*1.5*uSc; }`;
export const SEWF = `precision highp float; uniform float uWd, uS, uFat; varying vec2 vD; varying float vL, vF;
void main(){ vec2 l = vec2(gl_PointCoord.x-.5,.5-gl_PointCoord.y)*vL*1.5; float x = dot(l,vD), y = dot(l,vec2(-vD.y,vD.x))-x*.16, r = uS*mix(.0033,.0043,uFat), hl = vL*.335, d = length(vec2(max(abs(x)-hl,0.),y)), m = smoothstep(r+.6,r-.6,d)*uWd*vF; if(m < .01) discard;
  gl_FragColor = vec4(uS*mix(.0060,.0125,uFat)+sqrt(max(r*r-d*d,0.))*mix(1.25,1.7,uFat)*(1.-pow(abs(x/vL*2.),3.)*.8)+.55*abs(sin((x*.80+y*1.05)*3.1416/(r*.92))), 9., 0., m); }`;
// goes into the main shader, which already has word(), field(), aa(), vn(), h21()
export const LOOKS = `
uniform sampler2D uH2, uH3, uH4, uLea; uniform float uCoat, uCover, uPull;${FRONT}
float sbox(vec3 r, vec3 c, vec2 z, float f){ vec3 u = normalize(cross(vec3(0.,1.,0.),c)), v = cross(c,u); float k = dot(r,c); vec2 q = abs(vec2(dot(r,u),dot(r,v))/max(k,.01)); return step(0.,k)*smoothstep(z.x+f,z.x-f,q.x)*smoothstep(z.y+f,z.y-f,q.y); }
float studio(vec3 r, float dk){ // a wide softbox above and tall strips beside it. On the white table the table itself lights the liquid too; in the dark there is only a glow from above
  float b = 9.5*sbox(r,normalize(vec3(-.10,.80,.62)),vec2(.95,.24),.10) + 5.0*sbox(r,normalize(vec3(-.93,.12,.42)),vec2(.13,.75),.05) + 2.6*sbox(r,normalize(vec3(.95,.05,.36)),vec2(.09,.85),.04) + 6.5*sbox(r,normalize(vec3(-.50,-.46,.72)),vec2(.055,.55),.05) + 4.0*sbox(r,normalize(vec3(.56,-.38,.72)),vec2(.045,.55),.05);
  return mix(b + 1.1*smoothstep(.40,.02,r.z)*(.60+.40*r.y) + .05, b*.24 + 1.9*pow(smoothstep(-.10,1.,r.y),2.2) + .05 + .22*smoothstep(.30,.0,r.z)*smoothstep(-.9,.3,r.y), dk); }
float hf(vec2 q){ return textureLod(uH2, q/uRes, 0.).r; }
vec3 liquid(vec3 base, vec2 p, vec2 R, float t, float dk){ // black, glossy, magnetic. dk: 0 on the white table, 1 in the dark, where it shines like metal
  vec2 u = p/R; float c = 1., A = 0., v = 0.;
  const vec3 V = vec3(0.,-.5145,.8575); const float K = .60; // the camera stands a little in front of the table
  vec4 f = textureLod(uH2, u, 0.); float S = uC.z, Z = S*.092, far = max(f.g, 0.);
  if(far < Z*K+40.){
    float sh = 0.; for(int i=1; i<=7; i++){ float x = float(i)*S*.0062; sh = max(sh, clamp((hf(p+vec2(-.58,.81)*x)-x*.62)/(S*.010+x*.35),0.,1.)); } // its shadow, softer the further it falls
    vec4 n0 = textureLod(uH2, (p-vec2(0.,2.))/R, 0.); float ti = mix(1.,t,f.b); c *= 1.-(1.-dk*.8)*ti*(.62*sh*(1.-.4*sh) + .30*exp(-max(n0.g,0.)/(S*.007)) + .06*exp(-max(f.g,0.)/(S*.022)));
    float z = Z, dz = Z/34., hz = -1., mn = 9., zn = 0.; for(int i=0; i<34; i++){ float gp = z-hf(p-vec2(0.,z*K)); if(gp < 0.){ hz = z; break; } if(gp < mn && gp < z){ mn = gp; zn = z; } z -= dz; }
    bool hit = hz > 0.; if(!hit && mn < 1.7) hz = zn; // a ray that only just misses still counts for part of the pixel, so the outline is smooth
    if(hz > 0.){ float lo = hz, hi = hz+dz; if(hit) for(int i=0; i<5; i++){ float m = (lo+hi)*.5; if(hf(p-vec2(0.,m*K)) > m) lo = m; else hi = m; } vec2 q = p-vec2(0.,lo*K); vec4 g = textureLod(uH2, q/R, 0.); 
      float e = 1.1, w = 2.4; vec2 dd = vec2(hf(q+vec2(e,0.))-hf(q-vec2(e,0.)), hf(q+vec2(0.,e))-hf(q-vec2(0.,e)))/(2.*e)*.6 + vec2(hf(q+vec2(w,0.))-hf(q-vec2(w,0.)), hf(q+vec2(0.,w))-hf(q-vec2(0.,w)))/(2.*w)*.4;
      vec3 n = normalize(vec3(-dd,1.)), r = reflect(-V,n); r.x -= uMouse.x*.10*uHand; float nv = max(dot(n,V),0.), F0 = mix(.085,.62,dk), F = F0+(1.-F0)*pow(1.-nv,5.), s = studio(r,dk)*F*mix(.30,1.,smoothstep(-.55,.45,r.z)); vec3 hv = normalize(normalize(vec3(-.35,.75,.62))+V);
      s += .9*pow(max(dot(n,hv),0.),260.); s *= mix(.35,1.,smoothstep(0.,S*.010,g.r)); s = 1.-exp(-s*1.25); v = .012+s*.96; A = mix(1.,t,g.b)*(hit ? smoothstep(0.,1.1,lo+.4) : 1.-mn/1.7); }
  }
  return mix(base*c, vec3(v,v,v*1.01), A);
}
float hl_(vec2 q){ return textureLod(uH3, q/uRes, 0.).r; }
vec3 wLeather(vec2 p, vec2 R, float t){ // black hide under a low lamp that leans towards your hand; the word is white hide, set into it
  float e = 1.5; vec4 f = textureLod(uH3, p/R, 0.), g = textureLod(uLea, p/560., max(0.,log2(1.83/uDpr))); vec2 dd = vec2(hl_(p+vec2(e,0.))-hl_(p-vec2(e,0.)), hl_(p+vec2(0.,e))-hl_(p-vec2(0.,e)))/(2.*e), k = p/R-vec2(.42+uMouse.x*.20*uHand,.70+uMouse.y*.14*uHand); k.x *= R.x/R.y*.62;
  float lt = f.b*t, th = clamp(f.a,0.,1.), lamp = .34+.90*exp(-dot(k,k)*2.6); vec3 V = vec3(0.,0.,1.), n = normalize(vec3(-dd*.9-(g.xy-.5)*1.45*(1.-th)*(1.-.72*lt),1.)), L = normalize(vec3(-.45+uMouse.x*.45*uHand,.62+uMouse.y*.25*uHand,.70)), H = normalize(L+V), r = reflect(-V,n);
  float df = max(dot(n,L),0.), sp = pow(max(dot(n,H),0.),26.), sh = pow(max(dot(n,H),0.),7.), hide = (.010+.050*df+.085*sp+.050*sh)*mix(.45,1.,smoothstep(.15,.75,g.z))*lamp;
  float foil = .66+.17*smoothstep(-.35,.55,r.y+.25*sin(p.x*.0042+uMouse.x*1.6*uHand)) + .16*df + .08*sp; foil *= mix(.74,1.,smoothstep(.15,.70,g.z))*mix(.90,1.,min(lamp,1.)); float cord = (.16+.66*df)*mix(.55,1.,lamp*.8);
  float c = mix(mix(hide,foil,lt),cord,th); float sh_ = 0.; vec2 ld = normalize(L.xy)*clamp(R.x/1440.,.45,1.25); for(int i=1; i<8; i++) sh_ += (1.-textureLod(uH3, (p+ld*float(i)*2.3)/R, 0.).b)*(1.3-float(i)*.085); c *= 1.-.80*lt*clamp(sh_/5.6,0.,1.); // the letters are cut clean out of the black hide: its edge throws a shadow onto the white hide lying underneath
  return vec3(c,c,c*1.01); }
float hp(vec2 q){ return textureLod(uH4, q/uRes, 0.).r; }
vec3 cloth(vec2 p, vec2 R, float t){ // glossy nylon, black, with the word in white
  float e = 1.6; vec4 f = textureLod(uH4, p/R, 0.); vec2 dd = vec2(hp(p+vec2(e,0.))-hp(p-vec2(e,0.)), hp(p+vec2(0.,e))-hp(p-vec2(0.,e)))/(2.*e);
  vec3 n = normalize(vec3(-dd,1.)), V = vec3(0.,0.,1.), L = normalize(vec3(-.38+uMouse.x*.25*uHand,.78,.62)), r = reflect(-V,n); float w = f.b*t, df = max(dot(n,L),0.), nv = n.z, sm = f.g;
  float so = exp(-pow((r.y-.52)/.44,2.))*smoothstep(1.15,.20,abs(r.x-L.x*.5)), lo = exp(-pow((r.y+.74)/.15,2.)), sp = pow(max(dot(n,normalize(L+V)),0.),34.), F = pow(1.-nv,4.);
  float ao = 0.; for(int i=0; i<4; i++){ float x = float(i)*1.5708+.6; ao += clamp((hp(p+vec2(cos(x),sin(x))*13.)-f.r)/20.,0.,1.); } ao = 1.-.55*ao*.25*2.;
  float grain = (vn(p*vec2(.9,.9))-.5)*.02, ki = smoothstep(.36,.56,r.y+.05*r.x)*smoothstep(.93,.74,r.y)*smoothstep(.80,.30,abs(r.x-L.x*.4)), bl = (.030+.30*df*df+.19*so+.24*ki+.12*lo+.22*sp+.10*F)*ao, wh = (.62+.33*df+.04*lo)*mix(.50,1.,ao)+.10*so+.05*ki+.14*sp;
  float c = mix(bl*mix(.86,.50,gCalm), wh, w); c *= mix(mix(.22,.60,w),1.,smoothstep(0.,7.,sm))*mix(mix(.50,.86,w),1.,smoothstep(0.,min(uRes.y*.25,230.)*.19,sm)); // the seam sits deep between two fat baffles
  float tw = (.15+.62*df)*mix(.45,1.,ao)+.05*sp; c = mix(c, tw*mix(.92,.62,gCalm), clamp(f.a,0.,1.)); // the cord is dull cotton, not shiny
  return vec3(c,c,c*1.01) + grain*.5;
}
// ---- the zipper. Lengths are in units of zs, about a pixel on a laptop ----
float rb_(vec2 p, vec2 b, float r){ vec2 q = abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
float toothD(vec2 p, float gp, float zs){ float P = 15.*zs, d = 99.; for(int i=0; i<2; i++){ float sd = i==0 ? -1. : 1., x = sd*(p.x-uRes.x*.5)-gp, y = (fract(p.y/P+(i==0 ? .5 : 0.))-.5)*P; d = min(d, rb_(vec2(x-1.*zs,y), vec2(7.*zs,P*.262), 2.4*zs)); } return d; }
float slideD(vec2 l){ return rb_(l, vec2(mix(12.5,18.,smoothstep(-20.,20.,l.y)),21.), 6.5); }
float slideH(vec2 l){ return smoothstep(0.,-5.5,slideD(l))*7. + 5.*smoothstep(0.,-4.,rb_(l+vec2(0.,1.), vec2(4.8,14.), 4.4)); }
vec2 pullL(vec2 l){ l += vec2(0.,8.); float c = cos(uPull), s = sin(uPull); return vec2(c*l.x+s*l.y, c*l.y-s*l.x); }
float pullD(vec2 l){ return max(rb_(l+vec2(0.,30.), vec2(mix(5.,8.6,smoothstep(-4.,-50.,l.y)),29.), 5.), -rb_(l+vec2(0.,46.), vec2(3.7,6.6), 3.6)); }
float chromeV(vec2 g, float gain){ vec3 n = normalize(vec3(-g,1.)), V = vec3(0.,-.30,.954), r = reflect(-V,n); r.x -= uMouse.x*.10*uHand; float nv = max(dot(n,V),0.), F = .60+.40*pow(1.-nv,5.); return .016+.95*(1.-exp(-studio(r,1.)*F*gain)); }
vec3 zipper(vec3 col, vec2 p, float gp, float cv){
  float zs = 1.32*clamp(uRes.y/900.,.68,1.2)*clamp(uRes.x/1000.,.52,1.), mid = uRes.x*.5, ax = abs(p.x-mid)-gp, tp = 17.*zs; vec2 l = (p-vec2(mid,uZip.x))/zs, e = vec2(.8,0.);
  if(ax < tp+2. && ax > -12.*zs){
    float in_ = smoothstep(-.7,.7,ax)*smoothstep(.9,-.9,ax-tp), wv = .5+.5*sin((p.x+p.y)*1.9/zs), c = .026+.020*wv+.020*smoothstep(tp,0.,ax); c = mix(c, .60+.16*wv, clamp(textureLod(uH4,p/uRes,0.).b,0.,1.)); c *= .55+.45*smoothstep(0.,5.*zs,tp-ax); col = mix(col, vec3(c), in_*cv); // the tape
    float d = toothD(p,gp,zs); col *= 1.-.5*cv*exp(-max(d,0.)/(2.6*zs)); if(d < 1.){ float w = 3.4*zs; vec2 g = vec2(smoothstep(0.,-w,toothD(p+e,gp,zs))-smoothstep(0.,-w,toothD(p-e,gp,zs)), smoothstep(0.,-w,toothD(p+e.yx,gp,zs))-smoothstep(0.,-w,toothD(p-e.yx,gp,zs)))*4.2*zs/(2.*e.x); float v = chromeV(g,1.0)*.82; col = mix(col, vec3(v,v,v*1.01), smoothstep(.7,-.7,d)*cv); }
  }
  if(abs(l.x) < 90. && abs(l.y) < 100.){
    float d = slideD(l); col *= 1.-.55*cv*exp(-max(slideD(l+vec2(-2.,5.)),0.)/7.); if(d < 1.){ vec2 k = vec2(.7,0.), g = vec2(slideH(l+k)-slideH(l-k), slideH(l+k.yx)-slideH(l-k.yx))/(2.*k.x); float v = chromeV(g*.85,1.25); col = mix(col, vec3(v,v,v*1.01), smoothstep(.7,-.7,d*zs)*cv); }
    vec2 q = pullL(l); float f = pullD(q); col *= 1.-.45*cv*exp(-max(pullD(pullL(l+vec2(-3.,6.))),0.)/6.)*step(0.,f); if(f < 1.){ vec2 k = vec2(.7,0.); float w = 3.6; vec2 g = vec2(smoothstep(0.,-w,pullD(pullL(l+k)))-smoothstep(0.,-w,pullD(pullL(l-k))), smoothstep(0.,-w,pullD(pullL(l+k.yx)))-smoothstep(0.,-w,pullD(pullL(l-k.yx))))*3.6/(2.*k.x); float v = chromeV(g+vec2(0.,-.10),1.35); col = mix(col, vec3(v,v,v*1.01), smoothstep(.7,-.7,f*zs)*cv); }
  }
  return col; }
vec3 wPuffer(vec2 p, vec2 R, float t){ // both fronts, what shows between them, and the zipper that brings them together
  if(uZip.w < .5) return cloth(p,R,t); float gp = gapAt(p.y), ax = abs(p.x-R.x*.5)-gp; vec3 col;
  if(ax < 1.){ vec3 b = gp > .5 ? wLeather(p,R,1.) : vec3(.01); b *= 1.-.72*exp(min(ax,0.)/34.)*smoothstep(0.,26.,gp); col = ax > -1. ? mix(b, cloth(p,R,t), smoothstep(-.7,.7,ax)) : b; } else col = cloth(p,R,t); // the fronts lie on top and throw a shadow
  return zipper(col, p, gp, 1.-uCover*(1.-smoothstep(uC.z*.030,uC.z*.046,field(p)))); }`;
// one tile of leather grain, made once: slope in x and y, and height
export const GRAIN = `
precision highp float; varying vec2 vU; vec2 h2(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(vec2(p.x*p.y,p.y*(p.x+3.1)*7.7)); }
vec2 vor(vec2 u, float n){ vec2 p = u*n, i = floor(p), f = fract(p); float a = 9., b = 9.; for(int y=-1; y<=1; y++) for(int x=-1; x<=1; x++){ vec2 g = vec2(float(x),float(y)), o = g+h2(mod(i+g,n)+n)*.88-f; float d = dot(o,o); if(d < a){ b = a; a = d; } else if(d < b) b = d; } return sqrt(vec2(a,b)); }
float ht(vec2 u){ vec2 w = u+.0035*vec2(sin(u.y*6.2832*9.),sin(u.x*6.2832*7.)), a = vor(w,58.), b = vor(w+.37,131.), c = vor(w,17.); return smoothstep(0.,.55,a.y-a.x)*.80+smoothstep(0.,.6,b.y-b.x)*.20-.35*smoothstep(.10,.0,c.y-c.x); }
void main(){ float e = 1./900.; gl_FragColor = vec4(vec2(ht(vU+vec2(e,0.))-ht(vU-vec2(e,0.)), ht(vU+vec2(0.,e))-ht(vU-vec2(0.,e)))*.5+.5, ht(vU)*.7+.25, 1.); }`;
