// Two materials with real depth. A height is worked out first, at about half size: how far the ferrofluid or the padding stands off the page, in px.
// The page then looks at that height from a camera and lights it like a product shot.
const COMMON = `
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float word(sampler2D s, vec2 uv){ vec2 c = clamp(uv, vec2(.003), vec2(.997)); return texture2D(s, c).r + length((uv-c)*vec2(1.,.4375)); }
float field(vec2 p){ vec2 uv = vec2((p.x-uC.x)/uC.z+.5, (p.y-uC.y)/(uC.z*.4375)+.5); float a = word(uWA, uv); if(uE > 0.) a = mix(a, word(uWB, uv), uE); return uC.z*a; }
float soft(vec2 p, float r){ return .25*(field(p+vec2(r,0.))+field(p-vec2(r,0.))+field(p+vec2(0.,r))+field(p-vec2(0.,r))); }`;
export const HEIGHT = `
precision highp float; varying vec2 vU; uniform vec2 uRes, uMouse, uBox, uClip; uniform vec3 uC; uniform vec4 uHitA, uHitB; uniform float uT, uScroll, uHand, uE, uWd, uGt, uOf; uniform vec2 uPg; uniform int uKd; uniform sampler2D uWA, uWB;
${COMMON}
float smn(float a, float b, float k){ float h = max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
// ---- the magnetic liquid: drops that lie in the margins of a page, or wait just off screen, and run together into a word ----
float gG = 0., gO = 0.; // how far the drops have set off towards the word, and whether they start off screen. One that would pass behind the writing on a page shrinks away first
float aim(float j){ return uC.x+(j/7.-.5)*uC.z*.78; } // eight places along the word where the liquid pours in
float pools(vec2 p){
  float d = 1e4, H = uRes.y, S = uC.z; for(int i=0; i<8; i++){ float f = float(i), sd = mod(f,2.), a = h21(vec2(f,3.7)), b = h21(vec2(f,9.1)), m = max(sd<.5?uBox.x:uRes.x-uBox.y, 0.), r = min(m*.30, 74.)*(.45+.75*a);
    r *= smoothstep(44.,96.,m)*step(f,4.5); vec2 c = vec2(mix(r*.35, max(m-r-26.,r*.35), b), mod(H*(f*.31+.13)+uScroll*.30*(.7+.6*a), H*1.36)-H*.18); if(sd > .5) c.x = uRes.x-c.x; c += vec2(sin(uT*.23+f*2.1),cos(uT*.19+f*1.3))*r*.12;
    float q = smoothstep(0.,1.,clamp(gG*1.7-.08*f,0.,1.)), g = max(r, S*.034*step(1e-3,gG)), od = m < 60. ? 1. : gO; c = mix(c, vec2(sd<.5 ? -S*.10 : uRes.x+S*.10, uC.y+(b-.5)*H*.62), od);
    vec2 t = vec2(aim(mod(f*3.,8.)), uC.y); c = mix(c,t,q); g *= mix(1.,.80,q)*(1.-smoothstep(.66,1.,gG)); g *= 1.-smoothstep(-g*1.9,-g*.7,min(c.x-uBox.x,uBox.y-c.x))*smoothstep(-g*1.5-50.,-g*.9,c.y-uClip.y); if(g < 1.) continue; vec2 v = p-c; v.x *= 1.-.52*sin(3.1416*q); d = smn(d, length(v)-g, S*.055); }
  return d;
}
float wordy(vec2 p, float r){ // the word fills from those eight places outwards, the way liquid finds its way through a channel
  if(uWd < .42) return 1e4; float S = uC.z, cl = min(uClip.y-p.y, p.y-uClip.x), j = clamp(floor(((p.x-uC.x)/(S*.78)+.5)*7.+.5),0.,7.), ro = S*mix(-.03,.24,smoothstep(.44,.98,uWd));
  return soft(p,r) - S*.0036 + smoothstep(ro-S*.060,ro,length(p-vec2(aim(j),uC.y)))*S*.075 + max(0.,46.-cl)*1.6; }
float still(vec2 p, out float dw){ dw = wordy(p, uC.z*.0032); return smn(dw, pools(p), max(8.,uC.z*.060*(1.-smoothstep(.72,1.,uWd)))); }
void main(){
  vec2 p = vU*uRes; float S = uC.z, dw; bool lo = p.y < uClip.x; gG = lo ? 0. : uGt; gO = lo ? step(abs(uPg.y-1.),.5) : uOf;
  if(uKd == 2){
    float d = still(p,dw), tw = dw, wb = smoothstep(S*.004,-S*.004,dw-d-S*.012), w = S*mix(.0480,.0205,wb), mg = 0., sw = 0.; vec2 m = (uMouse*.5+.5)*uRes, q = p-m; float far = length(q);
    if(uHand > .01 && far < S*.26){ float x; mg = uHand*smoothstep(S*.050,-S*.006,still(m,x)); if(mg > .01){ sw = mg*exp(-far*far/(S*S*.0085)); float loose = 1.-smoothstep(S*.05,S*.01,x); d = smn(d, far-S*(.040*mg-.014)+S*.2*(1.-loose), max(1.,S*.085*mg*loose)); mg *= mix(.30,1.,loose); } } // a magnet under the cursor: what lies near it swells and is drawn in
    float t = 1.-clamp(-d/w,0.,1.), h = d<0. ? S*mix(.0300,.0200,wb)*sqrt(max(0.,1.-t*t))*(1.+.35*sw) : 0.; // drops are domes, letters are rounded bars
    if(sw > .02 && d < 0.){ float g = far/(S*.082); h += mg*S*.078*pow(max(0.,1.-g),2.4)*smoothstep(0.,-S*.010,d); } // and is drawn up into one long, smooth point right under it
    gl_FragColor = vec4(h, d, smoothstep(26.,6.,tw), 1.); return;
  }
  // ---- a puffer jacket: long quilted panels, each one a pillow, sewn together with thick cord, and a word blown up out of it. It hangs still: only your hand moves it ----
  float s = min(uRes.y*.162, 150.); vec2 q = p; q.y += s*(.070*sin(q.x/s*.40+.6)+.05*vn(q/s*.55)); float y = q.y/s, row = floor(y), t = y-row, e = min(t,1.-t), n = row*7.3;
  float len = s*(4.7+.9*h21(vec2(row,2.))), X = q.x/len+fract(row*.5)+.22*h21(vec2(row,4.)), cx = floor(X), fx = (X-cx)*len, dx = min(fx,len-fx), dy = e*s, u0 = 1.-clamp(dy/(s*.5),0.,1.), u1 = 1.-clamp(dx/(s*.46),0.,1.), b = sqrt(max((1.-u0*u0)*(1.-u1*u1),0.)), rr = s*.22, de = (dx<rr && dy<rr) ? rr-length(vec2(rr-dx,rr-dy)) : min(dx,dy); n += cx*3.1;
  // every crease starts at a stitch, is sharpest there and runs out into the padding
  vec2 z = q/s + .03*sin(q.yx/s*7.); float c1 = vn(vec2(z.x*4.2,n)), c2 = vn(vec2(z.x*9.5+c1,n+3.)), c3 = vn(vec2(z.x*4.2+9.,n+5.)), c4 = vn(vec2(z.x*9.5+c3,n+8.)), c5 = vn(vec2(z.y*4.6,n+11.)), T = 1.-t;
  float cu = c1*c1*exp(-T*(4.+4.*c2))+c2*c2*exp(-T*10.)*.8, cd = c3*c3*exp(-t*(4.+4.*c4))+c4*c4*exp(-t*10.)*.8, cv = c5*c5*exp(-dx/s*5.);
  float h = s*(.35*b*(.90+.20*vn(z*.8+n)) - (.135*(cu+cd) + .12*cv)*smoothstep(0.,.16,de/s) + (vn(z*vec2(2.1,2.4)+n)-.5)*.050*b), sm = max(de,0.), lt = 0., th = 0.;
  // the cord: short, slightly slanted lengths of it, one after the other along every seam, across and down, each pulling the cloth in a little at its ends
  float st = s*.245, r0 = s*.040, hl = st*.345, sg = t<.5 ? t*s : (t-1.)*s, sr = t<.5 ? row : row+1., al = q.x/st+.37*mod(sr*1.7,1.), nv = 4., sv = s/nv, sx = fx<len*.5 ? fx : fx-len; bool dn = abs(sx) < abs(sg) && dy > s*.09; // dn: this one runs down the seam between two panels
  float along = dn ? (fract(t*nv)-.5)*sv : (fract(al)-.5)*st, over = dn ? sx : sg, pl = dn ? sv : st, half_ = pl*.345; h += s*.026*(.5-.5*cos(6.2832*(along/pl+.5)))*exp(-abs(over)/(s*.085))*smoothstep(0.,s*.05,abs(over));
  float sy = over-along*.17, sd = length(vec2(max(abs(along)-half_,0.),sy));
  if(sd < r0+1.){ th = smoothstep(r0+.6,r0-.6,sd); float bow = 1.-pow(abs(along/pl*2.),3.)*.8; h = mix(h, s*.045+sqrt(max(r0*r0-sd*sd,0.))*1.25*bow + .60*abs(sin((along*.80+sy*1.05)*3.1416/(r0*.95))), th); }
  if(uWd > .002){ float cl = min(uClip.y-p.y, p.y-uClip.x), am = uWd*smoothstep(0.,60.,cl), dl = soft(p,S*.0022), g = S*.0075, w = S*.026;
    float o = smoothstep(g*.6,g*7.5,dl), in_ = am*(1.-smoothstep(g*4.,g*6.,dl)); th *= 1.-in_; h = mix(h, h*mix(.34,1.,o), am); // the padding is held down around the letters, and its own cord stops short of them
    h += am*S*.010*exp(-pow((dl-g*3.7)/(g*1.3),2.)); sm = mix(sm, min(sm+(1.-o)*99., abs(dl-g*1.30)), step(.3,am));
    if(dl < g){ float db = .5*(soft(p,S*.0060)+soft(p,S*.0110)), k = 1.-clamp(-(mix(dl,db,smoothstep(0.,-S*.008,dl))-S*.002)/w,0.,1.), pf = sqrt(max(0.,1.-k*k)), cs = vn(p*(.040*1290./S))*.6+vn(p*(.085*1290./S)+7.)*.4; float L = S*.034*pf*(.95+.10*vn(p*(6./S))) - S*.0062*pow(cs,1.5)*exp(dl/(S*.012))*smoothstep(0.,-S*.003,dl); h = mix(h, max(L,0.)+h*.12, am*smoothstep(g*.4,-g*.3,dl)); }
    lt = am*smoothstep(.9,-.9,dl); }
  vec2 m = p-(uMouse*.5+.5)*uRes; float md = length(m)/s; // press it with the cursor and it gives
  h -= uHand*s*(.19*exp(-md*md/.20)*(.35+.65*b) - .010*sin(atan(m.y,m.x)*7.+3.*vn(p/s*2.))*exp(-pow((md-.66)/.26,2.)));
  gl_FragColor = vec4(h, sm, lt, th);
}`;
// the cord sewn around the letters: one point for every stitch, laid along the outline
export const SEWV = `attribute vec3 a; uniform vec2 uRes, uClip; uniform vec3 uC; uniform float uSc, uLn; varying vec2 vD; varying float vL, vF;
void main(){ vec2 p = uC.xy+a.xy*uC.z; vD = vec2(cos(a.z),sin(a.z)); vL = uLn*uC.z; vF = smoothstep(10.,60.,min(uClip.y-p.y,p.y-uClip.x)); gl_Position = vec4(p/uRes*2.-1.,0.,1.); gl_PointSize = vL*1.5*uSc; }`;
export const SEWF = `precision highp float; uniform float uWd, uS; varying vec2 vD; varying float vL, vF;
void main(){ vec2 l = vec2(gl_PointCoord.x-.5,.5-gl_PointCoord.y)*vL*1.5; float x = dot(l,vD), y = dot(l,vec2(-vD.y,vD.x))-x*.16, r = uS*.0033, hl = vL*.335, d = length(vec2(max(abs(x)-hl,0.),y)), m = smoothstep(r+.6,r-.6,d)*smoothstep(.45,.95,uWd)*vF; if(m < .01) discard;
  gl_FragColor = vec4(uS*.0060+sqrt(max(r*r-d*d,0.))*1.25*(1.-pow(abs(x/vL*2.),3.)*.8)+.55*abs(sin((x*.80+y*1.05)*3.1416/(r*.92))), 9., 0., m); }`;
// goes into the main shader, which already has word(), field(), aa(), vn(), h21()
export const LOOKS = `
uniform sampler2D uH2, uH4;
float sbox(vec3 r, vec3 c, vec2 z, float f){ vec3 u = normalize(cross(vec3(0.,1.,0.),c)), v = cross(c,u); float k = dot(r,c); vec2 q = abs(vec2(dot(r,u),dot(r,v))/max(k,.01)); return step(0.,k)*smoothstep(z.x+f,z.x-f,q.x)*smoothstep(z.y+f,z.y-f,q.y); }
float studio(vec3 r, float dk){ // a wide softbox above and tall strips beside it. On the white table the table itself lights the liquid too; in the dark there is only a glow from above
  float b = 9.5*sbox(r,normalize(vec3(-.10,.80,.62)),vec2(.95,.24),.10) + 5.0*sbox(r,normalize(vec3(-.93,.12,.42)),vec2(.13,.75),.05) + 2.6*sbox(r,normalize(vec3(.95,.05,.36)),vec2(.09,.85),.04) + 6.5*sbox(r,normalize(vec3(-.50,-.46,.72)),vec2(.055,.55),.05) + 4.0*sbox(r,normalize(vec3(.56,-.38,.72)),vec2(.045,.55),.05);
  return mix(b + 1.1*smoothstep(.40,.02,r.z)*(.60+.40*r.y) + .05, b*.24 + 1.9*pow(smoothstep(-.10,1.,r.y),2.2) + .05 + .22*smoothstep(.30,.0,r.z)*smoothstep(-.9,.3,r.y), dk); }
float hf(vec2 q){ return textureLod(uH2, q/uRes, 0.).r; }
vec3 wTable(vec2 p, vec2 R){ // a clean white table under soft light
  vec2 u = p/R; float a = R.x/R.y; vec2 k = (u-vec2(.5+uMouse.x*.05*uHand,.60))*vec2(a*.60,1.); float c = .845+.105*exp(-dot(k,k)*2.2)-.05*smoothstep(.30,.0,u.y) + (h21(p)-.5)*.007; return vec3(c,c,c*1.004); }
vec3 liquid(vec3 base, vec2 p, vec2 R, float t, float dk){ // black, glossy, magnetic. dk: 0 on the white table, 1 in the dark, where it shines like metal
  vec2 u = p/R; float c = 1., A = 0., v = 0.;
  const vec3 V = vec3(0.,-.5145,.8575); const float K = .60; // the camera stands a little in front of the table
  vec4 f = textureLod(uH2, u, 0.); float S = uC.z, Z = S*.092, far = max(f.g, 0.);
  if(far < Z*K+40.){
    float sh = 0.; for(int i=1; i<=7; i++){ float x = float(i)*S*.0062; sh = max(sh, clamp((hf(p+vec2(-.58,.81)*x)-x*.62)/(S*.010+x*.35),0.,1.)); } // its shadow, softer the further it falls
    vec4 n0 = textureLod(uH2, (p-vec2(0.,2.))/R, 0.); float ti = mix(1.,t,f.b); c *= 1.-(1.-dk*.8)*ti*(.62*sh*(1.-.4*sh) + .30*exp(-max(n0.g,0.)/(S*.007)) + .06*exp(-max(f.g,0.)/(S*.022)));
    float z = Z, dz = Z/34., hz = -1.; for(int i=0; i<34; i++){ if(hf(p-vec2(0.,z*K)) > z){ hz = z; break; } z -= dz; }
    if(hz > 0.){ float lo = hz, hi = hz+dz; for(int i=0; i<5; i++){ float m = (lo+hi)*.5; if(hf(p-vec2(0.,m*K)) > m) lo = m; else hi = m; } vec2 q = p-vec2(0.,lo*K); vec4 g = textureLod(uH2, q/R, 0.); 
      float e = 1.1, w = 2.4; vec2 dd = vec2(hf(q+vec2(e,0.))-hf(q-vec2(e,0.)), hf(q+vec2(0.,e))-hf(q-vec2(0.,e)))/(2.*e)*.6 + vec2(hf(q+vec2(w,0.))-hf(q-vec2(w,0.)), hf(q+vec2(0.,w))-hf(q-vec2(0.,w)))/(2.*w)*.4;
      vec3 n = normalize(vec3(-dd,1.)), r = reflect(-V,n); r.x -= uMouse.x*.10*uHand; float nv = max(dot(n,V),0.), F0 = mix(.085,.62,dk), F = F0+(1.-F0)*pow(1.-nv,5.), s = studio(r,dk)*F*(r.z<0.?.45:1.); vec3 hv = normalize(normalize(vec3(-.35,.75,.62))+V);
      s += .9*pow(max(dot(n,hv),0.),260.); s *= mix(.35,1.,smoothstep(0.,S*.010,g.r)); s = 1.-exp(-s*1.25); v = .012+s*.96; A = mix(1.,t,g.b)*smoothstep(0.,1.1,lo+.4); }
  }
  return mix(base*c, vec3(v,v,v*1.01), A);
}
float hp(vec2 q){ return textureLod(uH4, q/uRes, 0.).r; }
vec3 wPuffer(vec2 p, vec2 R, float t){ // glossy nylon, black, with the word in white
  float e = 1.6; vec4 f = textureLod(uH4, p/R, 0.); vec2 dd = vec2(hp(p+vec2(e,0.))-hp(p-vec2(e,0.)), hp(p+vec2(0.,e))-hp(p-vec2(0.,e)))/(2.*e);
  vec3 n = normalize(vec3(-dd,1.)), V = vec3(0.,0.,1.), L = normalize(vec3(-.38+uMouse.x*.25*uHand,.78,.62)), r = reflect(-V,n); float w = f.b*t, df = max(dot(n,L),0.), nv = n.z, sm = f.g;
  float so = exp(-pow((r.y-.58)/.30,2.))*smoothstep(1.05,.25,abs(r.x-L.x*.5)), lo = exp(-pow((r.y+.74)/.15,2.)), sp = pow(max(dot(n,normalize(L+V)),0.),34.), F = pow(1.-nv,4.);
  float ao = 0.; for(int i=0; i<4; i++){ float x = float(i)*1.5708+.6; ao += clamp((hp(p+vec2(cos(x),sin(x))*13.)-f.r)/20.,0.,1.); } ao = 1.-.55*ao*.25*2.;
  float grain = (vn(p*vec2(.9,.9))-.5)*.02, ki = smoothstep(.44,.52,r.y+.05*r.x)*smoothstep(.86,.76,r.y)*smoothstep(.75,.35,abs(r.x-L.x*.4)), bl = (.042+.25*df*df+.20*so+.24*ki+.13*lo+.22*sp+.10*F)*ao, wh = (.62+.33*df+.04*lo)*mix(.50,1.,ao)+.10*so+.05*ki+.14*sp;
  float c = mix(bl*mix(.86,.50,gCalm), wh, w); c *= mix(mix(.22,.60,w),1.,smoothstep(0.,7.,sm)); // the seam sits deep
  float tw = (.15+.62*df)*mix(.45,1.,ao)+.05*sp; c = mix(c, tw*mix(.92,.62,gCalm), clamp(f.a,0.,1.)); // the cord is dull cotton, not shiny
  return vec3(c,c,c*1.01) + grain*.5;
}`;
