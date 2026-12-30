// Two materials with real depth. A height is worked out first, at about half size: how far the ferrofluid or the padding stands off the page, in px.
// The page then looks at that height from a camera and lights it like a product shot.
const COMMON = `
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float word(sampler2D s, vec2 uv){ vec2 c = clamp(uv, vec2(.003), vec2(.997)); return texture2D(s, c).r + length((uv-c)*vec2(1.,.4375)); }
float field(vec2 p){ vec2 uv = vec2((p.x-uC.x)/uC.z+.5, (p.y-uC.y)/(uC.z*.4375)+.5); float a = word(uWA, uv); if(uE > 0.) a = mix(a, word(uWB, uv), uE); return uC.z*a; }
float soft(vec2 p, float r){ return .25*(field(p+vec2(r,0.))+field(p-vec2(r,0.))+field(p+vec2(0.,r))+field(p-vec2(0.,r))); }`;
export const HEIGHT = `
precision highp float; varying vec2 vU; uniform vec2 uRes, uMouse, uBox, uClip; uniform vec3 uC; uniform vec4 uHitA, uHitB; uniform float uT, uScroll, uHand, uE, uWd, uGt; uniform int uKd; uniform sampler2D uWA, uWB;
${COMMON}
float smn(float a, float b, float k){ float h = max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float hit(vec2 p, vec4 h){ if(h.w < .001) return 0.; float q = length(p-h.xy)-h.z*900.; return h.w*9.*exp(-q*q/9000.)*exp(-h.z*2.2); }
// ---- ferrofluid: pools that lie in the margins of the page, and a word ----
float gG = 0.; // how far the pools have set off towards the word; on a page itself they always stay in the margins
float pools(vec2 p){
  float d = 1e4, H = uRes.y; for(int i=0; i<8; i++){ float f = float(i), sd = mod(f,2.), a = h21(vec2(f,3.7)), b = h21(vec2(f,9.1)), m = max(sd<.5?uBox.x:uRes.x-uBox.y, 0.), r = min(m*.30, 74.)*(.45+.75*a);
    r *= smoothstep(44.,96.,m)*step(f,4.5); vec2 c = vec2(mix(r*.35, max(m-r-26.,r*.35), b), mod(H*(f*.31+.13)+uScroll*.30*(.7+.6*a), H*1.36)-H*.18); if(sd > .5) c.x = uRes.x-c.x; c += vec2(sin(uT*.23+f*2.1),cos(uT*.19+f*1.3))*r*.16;
    float q = smoothstep(0.,1.,clamp(gG*1.55-.06*f,0.,1.)), g = max(r, uC.z*.030*step(1e-3,gG)); if(m < 60.) c.x = sd<.5 ? -40. : uRes.x+40.;
    vec2 t = vec2(uC.x+(mod(f*3.,8.)/7.-.5)*uC.z*.78, uC.y); c = mix(c,t,q); g *= 1.-smoothstep(.62,1.,gG); if(g < 1.) continue; vec2 v = p-c; v.x *= 1.-.45*sin(3.1416*q); d = smn(d, length(v)-g, 46.); }
  return d;
}
float wordy(vec2 p, float r){ if(uWd < .002) return 1e4; float cl = min(uClip.y-p.y, p.y-uClip.x), w = 1.-smoothstep(.12,1.,uWd); return soft(p,r) + w*w*uC.z*.062 + 300.*(1.-smoothstep(.22,.46,uWd)) + max(0.,46.-cl)*1.6; }
float fluid(vec2 p, out float dw){ dw = wordy(p, uC.z*.0045); return smn(dw, pools(p), max(8.,uC.z*.05*(1.-smoothstep(.75,1.,uWd)))); }
void main(){
  vec2 p = vU*uRes; float S = uC.z, dw; gG = p.y > uClip.y || p.y < uClip.x ? 0. : uGt;
  if(uKd == 1){
    float d = fluid(p,dw), B = S*.0200, w = S*.0205, t = 1.-clamp(-d/w,0.,1.), h = d<0. ? B*sqrt(max(0.,1.-t*t)) : 0.;
    if(d < S*.03){ float s = clamp(S*.0150,9.,21.); vec2 a = vec2(s,s*1.732), A = mod(p,a)-a*.5, C = mod(p-a*.5,a)-a*.5, g = dot(A,A)<dot(C,C)?A:C, k = p-g, m = k-(uMouse*.5+.5)*uRes; float dk = fluid(k,dw), r = length(g)/(s*.60);
      float act = smoothstep(.46,.80,vn(k*(5.2/S)+vec2(uT*.16,-uT*.11))) + 1.10*uHand*exp(-dot(m,m)/(S*S*.0062)) + hit(k,uHitA) + hit(k,uHitB) + .9*sin(3.1416*clamp(gG,0.,1.)); act = smoothstep(.06,1.05,act)*1.25; // smooth liquid until the magnet comes near, then it stands up in spikes
      h += pow(max(0.,1.-r),1.22)*smoothstep(S*.001,-s*.62,dk)*act*S*.042; }
    fluid(p,dw); gl_FragColor = vec4(h, d, smoothstep(26.,6.,dw), 1.); return;
  }
  // ---- a puffer jacket: rows of padding, creases gathered by the stitching, and a word blown up out of it ----
  float s = min(uRes.y*.180, 168.), sc = uScroll*.35; vec2 q = vec2(p.x, p.y-sc); q.y += s*(.060*sin(q.x/s*.46+.6)+.05*vn(q/s*.55)); float y = q.y/s, row = floor(y), t = y-row, e = min(t,1.-t), n = row*7.3;
  // long quilted panels, each one a pillow; the cross seams are staggered from row to row
  float len = s*(3.5+1.3*h21(vec2(row,2.))), X = q.x/len + h21(vec2(row,4.)), cx = floor(X), fx = (X-cx)*len, dx = min(fx,len-fx), dy = e*s, u0 = 1.-clamp(dy/(s*.5),0.,1.), u1 = 1.-clamp(dx/(s*.42),0.,1.), b = sqrt(max((1.-u0*u0)*(1.-u1*u1),0.)), rr = s*.20, de = (dx<rr && dy<rr) ? rr-length(vec2(rr-dx,rr-dy)) : min(dx,dy); n += cx*3.1;
  // every crease starts at a stitch, is sharpest there and runs out into the padding
  vec2 z = q/s + .03*sin(q.yx/s*7.); float c1 = vn(vec2(z.x*4.2,n)), c2 = vn(vec2(z.x*9.5+c1,n+3.)), c3 = vn(vec2(z.x*4.2+9.,n+5.)), c4 = vn(vec2(z.x*9.5+c3,n+8.)), c5 = vn(vec2(z.y*4.6,n+11.)), T = 1.-t;
  float cu = c1*c1*exp(-T*(4.+4.*c2))+c2*c2*exp(-T*10.)*.8, cd = c3*c3*exp(-t*(4.+4.*c4))+c4*c4*exp(-t*10.)*.8, cv = c5*c5*exp(-dx/s*5.);
  float h = s*(.34*b*(.90+.20*vn(z*.8+n)) - (.135*(cu+cd) + .12*cv)*smoothstep(0.,.16,de/s) + (vn(z*vec2(2.1,2.4)+n)-.5)*.050*b), sm = max(de,0.), lt = 0.;
  if(uWd > .002){ float cl = min(uClip.y-p.y, p.y-uClip.x), am = uWd*smoothstep(0.,60.,cl), dl = soft(p,S*.0022), g = S*.0075, w = S*.026;
    float o = smoothstep(g*.3,g*6.5,dl); h *= mix(1., mix(.30,1.,o), am); // the padding is held down around the letters
    h += am*S*.012*exp(-pow((dl-g*2.6)/(g*1.5),2.)); sm = mix(sm, min(sm+(1.-o)*99., abs(dl-g*.35)), step(.3,am)); 
    if(dl < g){ float db = .5*(soft(p,S*.0060)+soft(p,S*.0110)), k = 1.-clamp(-(mix(dl,db,smoothstep(0.,-S*.008,dl))-S*.002)/w,0.,1.), pf = sqrt(max(0.,1.-k*k)), cr = vn(p*(.040*1290./S))*.6+vn(p*(.085*1290./S)+7.)*.4; float L = S*.034*pf*(.95+.10*vn(p*(6./S)+uT*.05)) - S*.0062*pow(cr,1.5)*exp(dl/(S*.012))*smoothstep(0.,-S*.003,dl); h = mix(h, max(L,0.)+h*.12, am*smoothstep(g*.4,-g*.3,dl)); }
    lt = am*smoothstep(.9,-.9,dl); }
  vec2 m = p-(uMouse*.5+.5)*uRes; float md = length(m)/s; // press it with the cursor and it gives
  h -= uHand*s*(.19*exp(-md*md/.20)*(.35+.65*b) - .010*sin(atan(m.y,m.x)*7.+3.*vn(p/s*2.))*exp(-pow((md-.66)/.26,2.)));
  gl_FragColor = vec4(h, sm, lt, q.x);
}`;
// goes into the main shader, which already has word(), field(), aa(), vn(), h21()
export const LOOKS = `
uniform sampler2D uH1, uH4;
float sbox(vec3 r, vec3 c, vec2 z, float f){ vec3 u = normalize(cross(vec3(0.,1.,0.),c)), v = cross(c,u); float k = dot(r,c); vec2 q = abs(vec2(dot(r,u),dot(r,v))/max(k,.01)); return step(0.,k)*smoothstep(z.x+f,z.x-f,q.x)*smoothstep(z.y+f,z.y-f,q.y); }
float studio(vec3 r){ // a wide softbox above, a tall strip on each side, and the bright table all around
  return 9.5*sbox(r,normalize(vec3(-.10,.80,.62)),vec2(.95,.24),.10) + 5.0*sbox(r,normalize(vec3(-.93,.12,.42)),vec2(.13,.75),.05) + 2.6*sbox(r,normalize(vec3(.95,.05,.36)),vec2(.09,.85),.04) + 6.5*sbox(r,normalize(vec3(-.50,-.46,.72)),vec2(.055,.55),.05) + 4.0*sbox(r,normalize(vec3(.56,-.38,.72)),vec2(.045,.55),.05) + 1.1*smoothstep(.40,.02,r.z)*(.60+.40*r.y) + .05; }
float gLo = -1e9; // a page never looks past its own lower edge
float hf(vec2 q){ return textureLod(uH1, vec2(q.x,max(q.y,gLo))/uRes, 0.).r; }
vec3 wFluid(vec2 p, vec2 R, float t){ // black liquid with a magnet under it, on a white table
  vec2 u = p/R; float a = R.x/R.y; vec2 k = (u-vec2(.5+uMouse.x*.05*uHand,.60))*vec2(a*.60,1.); float c = .845+.105*exp(-dot(k,k)*2.2)-.05*smoothstep(.30,.0,u.y); c += (h21(p)-.5)*.007;
  const vec3 V = vec3(0.,-.5145,.8575); const float K = .60; // the camera stands a little in front of the table
  vec4 f = textureLod(uH1, u, 0.); float S = uC.z, Z = S*.068, far = max(f.g, 0.);
  if(far < Z*K+40.){
    float sh = 0.; for(int i=1; i<=7; i++){ float x = float(i)*S*.0062; sh = max(sh, clamp((hf(p+vec2(-.58,.81)*x)-x*.62)/(S*.010+x*.35),0.,1.)); } // its shadow, softer the further it falls
    vec4 n0 = textureLod(uH1, vec2(p.x,max(p.y-2.,gLo))/R, 0.); float ti = mix(1.,t,f.b); c *= 1.-ti*(.62*sh*(1.-.4*sh) + .30*exp(-max(n0.g,0.)/(S*.007)) + .06*exp(-max(f.g,0.)/(S*.022)));
    float z = Z, dz = Z/30., hz = -1.; for(int i=0; i<30; i++){ if(hf(p-vec2(0.,z*K)) > z){ hz = z; break; } z -= dz; }
    if(hz > 0.){ float lo = hz, hi = hz+dz; for(int i=0; i<5; i++){ float m = (lo+hi)*.5; if(hf(p-vec2(0.,m*K)) > m) lo = m; else hi = m; } vec2 q = p-vec2(0.,lo*K); q.y = max(q.y,gLo); vec4 g = textureLod(uH1, q/R, 0.); 
      float e = 1.1, w = 2.4; vec2 dd = vec2(hf(q+vec2(e,0.))-hf(q-vec2(e,0.)), hf(q+vec2(0.,e))-hf(q-vec2(0.,e)))/(2.*e)*.6 + vec2(hf(q+vec2(w,0.))-hf(q-vec2(w,0.)), hf(q+vec2(0.,w))-hf(q-vec2(0.,w)))/(2.*w)*.4;
      vec3 n = normalize(vec3(-dd,1.)), r = reflect(-V,n); r.x -= uMouse.x*.10*uHand; float nv = max(dot(n,V),0.), F = .085+.915*pow(1.-nv,5.), s = studio(r)*F*(r.z<0.?.45:1.); vec3 hv = normalize(normalize(vec3(-.35,.75,.62))+V);
      s += .9*pow(max(dot(n,hv),0.),260.); s *= mix(.35,1.,smoothstep(0.,S*.010,g.r)); s = 1.-exp(-s*1.25); c = mix(c, .012+s*.95, mix(1.,t,g.b)*smoothstep(0.,1.1,lo+.4)); }
  }
  return vec3(c,c,c*1.004);
}
float hp(vec2 q){ return textureLod(uH4, q/uRes, 0.).r; }
vec3 wPuffer(vec2 p, vec2 R, float t){ // glossy nylon, black, with the word in white
  float e = 1.6; vec4 f = textureLod(uH4, p/R, 0.); vec2 dd = vec2(hp(p+vec2(e,0.))-hp(p-vec2(e,0.)), hp(p+vec2(0.,e))-hp(p-vec2(0.,e)))/(2.*e);
  vec3 n = normalize(vec3(-dd,1.)), V = vec3(0.,0.,1.), L = normalize(vec3(-.38+uMouse.x*.25*uHand,.78,.62)), r = reflect(-V,n); float w = f.b*t, df = max(dot(n,L),0.), nv = n.z, sm = f.g;
  float so = exp(-pow((r.y-.58)/.30,2.))*smoothstep(1.05,.25,abs(r.x-L.x*.5)), lo = exp(-pow((r.y+.74)/.15,2.)), sp = pow(max(dot(n,normalize(L+V)),0.),34.), F = pow(1.-nv,4.);
  float ao = 0.; for(int i=0; i<4; i++){ float x = float(i)*1.5708+.6; ao += clamp((hp(p+vec2(cos(x),sin(x))*13.)-f.r)/20.,0.,1.); } ao = 1.-.55*ao*.25*2.;
  float grain = (vn(p*vec2(.9,.9))-.5)*.02, ki = smoothstep(.44,.52,r.y+.05*r.x)*smoothstep(.86,.76,r.y)*smoothstep(.75,.35,abs(r.x-L.x*.4)), bl = (.034+.20*df*df+.20*so+.24*ki+.13*lo+.22*sp+.10*F)*ao, wh = (.62+.33*df+.04*lo)*mix(.50,1.,ao)+.10*so+.05*ki+.14*sp;
  float c = mix(bl*mix(.86,.50,gCalm), wh, w); c *= mix(mix(.22,.60,w),1.,smoothstep(0.,7.,sm)); // the seam sits deep
  float da = abs(fract((f.a+p.y*.35)/15.)-.5); c = mix(c, mix(.26,.55,w)*(1.-.4*gCalm), .70*smoothstep(1.3,.5,abs(sm-3.4))*smoothstep(.34,.28,da)); // and the thread shows beside it
  return vec3(c,c,c*1.01) + grain*.5;
}`;
