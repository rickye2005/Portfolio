// One landscape runs behind the whole site. Each section shows the same terrain in its own way: drawn in ink, stacked in black paper,
// stacked in white paper, printed in dots, then as soft studio light. The changes travel over that terrain, and a landing title sends a ripple through it.
import { LOOKS } from "./matter.js?v=4";
export const VERT = `attribute vec2 position; varying vec2 vU; void main(){ vU = position*.5+.5; gl_Position = vec4(position, 0., 1.); }`;
export const TERRAIN = `
precision highp float; varying vec2 vU; uniform vec2 uRes, uMouse; uniform float uT, uScroll, uBump; uniform vec4 uHitA, uHitB;
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+vec2(17.3,9.1); a*=.5; } return s; }
float ring(vec2 p, vec4 h){ if(h.w < .001) return 0.; float q = length(p-h.xy) - h.z*1250.; return h.w*exp(-q*q/5200.)*exp(-h.z*1.7) - h.w*.45*exp(-(q+110.)*(q+110.)/7000.)*exp(-h.z*1.9); }
void main(){
  vec2 p = vU*uRes, q = (p + vec2(0.,uScroll*.22))*.00125; float n = fbm(q*1.35 + vec2(uT*.006,-uT*.0045) + .55*fbm(q*2.0-uT*.005)), r = 0.;
  if(uBump > .01){ vec2 m = (p-(uMouse*.5+.5)*uRes)/uRes.y; r = .15*uBump*exp(-dot(m,m)*15.); }
  float x = (n-.20)*1.5 - .5 + r + ring(p,uHitA) + ring(p,uHitB); gl_FragColor = vec4(.5 + .5*tanh(x*2.1), 0., 0., 1.);
}`;
export const FRAG = `
precision highp float; precision highp int;
varying vec2 vU;
uniform vec2 uRes, uMouse; uniform float uDpr, uT, uM, uE, uScroll, uCalm, uTitle, uFlat, uEmerge, uLit;
uniform float uHand, uG, uSame, uMet, uRatA; uniform vec4 uRat; uniform vec2 uBox, uClip, uPg; float gCalm; uniform int uA, uB; uniform sampler2D uWA, uWB, uGly, uTer; uniform vec2 uShake; uniform vec3 uC; uniform vec3 uInk;
const float ASP = 448./1024.;
float h11(float n){ return fract(sin(n*127.1)*43758.5453); }
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+vec2(17.3,9.1); a*=.5; } return s; }

// ---- title field: signed distance in css px, negative inside the letters ----
float word(sampler2D s, vec2 uv){ vec2 c = clamp(uv, vec2(.003), vec2(.997)); return texture2D(s, c).r + length((uv-c)*vec2(1.,ASP)); }
float field(vec2 p){
  vec2 uv = vec2((p.x-uC.x)/uC.z+.5, (p.y-uC.y)/(uC.z*ASP)+.5);
  if(uE > .001 && uE < .999){ // one word melting into the other: rounded off on the way, like something liquid
    float r = .012*sin(3.14159*uE), m = 0.; for(int i=0; i<8; i++){ float t = float(i)*.7854, q = i%2==0 ? r : r*.55; vec2 o = uv+vec2(cos(t),sin(t)/ASP)*q; m += mix(word(uWA,o),word(uWB,o),uE); } return uC.z*(m/8. - .012*uE*(1.-uE)); }
  float a = word(uWA, uv), b = uE > 0. ? word(uWB, uv) : a;
  return uC.z*(mix(a,b,uE) - .010*uE*(1.-uE) + (1.-uEmerge)*.085);
}
float aa(float d, float w){ return 1.-smoothstep(-w, w, d); }

// ---- the terrain, 8 sheets high ----
const float N = 8.; const vec2 SUN = vec2(-.62,.78);
float ter(vec2 p){ return texture2D(uTer, p/uRes).r; }
// h, height; L, which sheet; s1 and s2, the tight and the soft shadow of the sheet above
struct Land { float h, L, s1, s2; };
Land land(vec2 p, float up){ Land g; g.h = mix(ter(p),1.,up)*N; g.L = min(floor(g.h),N-1.); g.s1 = smoothstep(0.,.16,mix(ter(p+SUN*7.),1.,up)*N-(g.L+1.)); g.s2 = smoothstep(0.,.75,mix(ter(p+SUN*24.),1.,up)*N-(g.L+1.)); return g; }
float lift(float d, float t){ return t*exp(-max(d-18.,0.)/(uRes.y*.115)); } // the ground rises to meet the title

// ---- worlds ----
float sight(vec2 p, vec2 R){ // the sight that follows your hand, in Experience only
    vec2 h = (uMouse*.5+.5)*R, a = abs(p-h); float r = length(p-h);
    float x = max(aa(a.x-.3,.5)*step(20.,a.y), aa(a.y-.3,.5)*step(20.,a.x)), tk = max(aa(a.y-.3,.5)*0., max(aa(a.x-.4,.5)*step(a.y,5.), aa(a.y-.4,.5)*step(a.x,5.)));
    float rule = max(aa(a.x-4.,.6)*aa(abs(fract((p.y-h.y)/24.-.5)-.5)*24.-.4,.5)*step(20.,a.y), aa(a.y-4.,.6)*aa(abs(fract((p.x-h.x)/24.-.5)-.5)*24.-.4,.5)*step(20.,a.x));
    return uHand*(x*.10 + rule*.06*exp(-r/300.) + aa(abs(r-20.)-.4,.6)*.42 + tk*.5);
}
vec3 wStudio(vec2 p, vec2 R){ // black studio, one soft light that follows you
  vec2 u = p/R; float a = R.x/R.y; vec2 k = (u-vec2(.5+uMouse.x*.10,.60+uMouse.y*.06))*vec2(a*.62,1.35);
  vec3 c = vec3(.010) + vec3(.066,.067,.070)*exp(-dot(k,k)*3.4)*uLit;
  c += vec3(.032)*smoothstep(.34,.0,u.y)*exp(-pow((u.x-.5)*2.1,2.))*uLit;
  return c + (h21(p+fract(uT)*61.)-.5)*.011;
}
// ---- projects: a ratchet in dark steel. uRat: centre, radius, angle. It has one tooth for every click of a scroll wheel, and a pawl that rides over them ----
const float TEETH = 36., TAU = 6.2831853;
float rim(float t){ float s = fract(t); return .905+.095*(s < .84 ? s/.84 : (1.-s)/.16); }
float rbox(vec2 p, vec2 b, float r){ vec2 q = abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
vec3 holes(vec2 q){ // distance to the rim, to the six round windows, to the square drive
  float r = length(q), th = atan(q.y,q.x)-uRat.w, a = (fract(th/TAU*6.)-.5)*TAU/6.; float c = cos(uRat.w), s = sin(uRat.w); vec2 k = vec2(c*q.x+s*q.y, c*q.y-s*q.x);
  return vec3(rim(th/TAU*TEETH)-r, length(vec2(cos(a),sin(a))*r-vec2(.595,0.))-.098, rbox(k,vec2(.128),.022)); }
float steel(vec2 q){ // its height
  float r = length(q), th = atan(q.y,q.x)-uRat.w; vec3 e = holes(q); float w = smoothstep(.398,.414,r)*(1.-smoothstep(.782,.798,r)), h = smoothstep(0.,.018,e.x);
  h -= .55*exp(-pow((r-.838)/.0050,2.)) + .40*w + .32*exp(-pow((r-.335)/.0045,2.)); h -= .34*(1.-smoothstep(.020,.085,abs(fract(th/TAU*72.)-.5)))*smoothstep(.853,.860,r)*(1.-smoothstep(.882,.889,r)); // the turned groove, the thinner web, and a scale cut into the face
  h += .20*exp(-pow((e.y-.016)/.010,2.)) + .16*exp(-pow((e.z-.020)/.010,2.)); return h*smoothstep(-.012,.004,e.y)*smoothstep(-.014,.004,e.z); }
const float PA = .34; // where the pawl touches
vec3 pawl(vec2 q, out vec2 piv){ float s = (PA-uRat.w)/TAU*TEETH, t = rim(s); vec2 c = t*vec2(cos(PA),sin(PA)); piv = 1.235*vec2(cos(PA+.42),sin(PA+.42)); vec2 v = c-piv; float h = clamp(dot(q-piv,v)/dot(v,v),0.,1.); return vec3(length(q-piv-v*h)-mix(.070,.012,pow(h,.8)), length(q-piv), h); }
float arm(vec2 q){ vec2 z; vec3 e = pawl(q,z); float h = smoothstep(0.,.018,-e.x)*1.25; h -= .45*exp(-pow((e.y-.046)/.005,2.)); vec2 o = abs(q-z); float hx = max(o.x*.866+o.y*.5,o.y)-.021; return h - .55*(1.-smoothstep(-.009,.007,hx)); }
vec3 lit(vec2 q, vec2 g, float dull, float seed){ // turned steel: light gathers in two fans that stay where the lamps are while the wheel goes round under them
  vec3 n = normalize(vec3(-g*.0235,1.)); float a = atan(q.y,q.x), la = 2.05-uMouse.x*.30*uHand, f = smoothstep(.93,.995,n.z), r = length(q)*uRat.z;
  float fan = .60*pow(abs(cos(a-la)),13.)+.34*pow(abs(cos(a-la-1.22)),44.)+.10, ln = .72+.28*vn(vec2(r*.62,seed))+.12*(vn(vec2(r*1.9,seed+a*3.))-.5);
  float k = max(dot(n,normalize(vec3(-.46+uMouse.x*.25*uHand,.74,.49))),0.), c = mix(.030+.80*pow(k,2.8)+.09*max(n.x,0.), (.034+.33*fan)*ln*dull, f); return vec3(c,c,c*1.035); }
vec3 ratchet(vec3 base, vec2 p){
  if(uRatA < .004) return base; vec2 q = (p-uRat.xy)/uRat.z; float r = length(q), px = 1./uRat.z; if(r > 1.36) return base;
  float up = uPg.x < .5 ? smoothstep(0.,300.,uClip.y-p.y) : 1.; vec2 e = vec2(px*1.1,0.); vec3 col = base;
  if(r < 1.012){ vec3 o = holes(q); float cov = smoothstep(-.6,.6,o.x/px)*smoothstep(-.6,.6,o.y/px)*smoothstep(-.6,.6,o.z/px); if(cov > .003){ vec2 g = vec2(steel(q+e)-steel(q-e),steel(q+e.yx)-steel(q-e.yx))/(2.*e.x); float web = smoothstep(.398,.414,r)*(1.-smoothstep(.782,.798,r)); vec3 c = lit(q,g,mix(1.,.46,web),3.+web*7.); vec2 z; vec3 w = pawl(q+vec2(.012,-.018),z); c *= 1.-.55*smoothstep(.030,-.010,w.x); col = mix(col,c,cov); } }
  vec2 z; vec3 w = pawl(q,z); if(w.x < .02){ vec2 g = vec2(arm(q+e)-arm(q-e),arm(q+e.yx)-arm(q-e.yx))/(2.*e.x); vec3 c = lit((q-z)*.9+vec2(.0,.02),g,1.25,11.); col = mix(col,c,smoothstep(.6,-.6,w.x/px)); }
  return mix(base, col, uRatA*up); }
float quiet(float x){ return gCalm*smoothstep(uBox.x-60.,uBox.x+20.,x)*smoothstep(uBox.y+60.,uBox.y-20.,x); } // 1 behind the writing
vec3 wInk(vec2 p, vec2 R, Land g, float up){ // black paper, the same sheets, with only their edges catching light
  float e = 1.-smoothstep(0.,fwidth(g.h)*1.5,fract(g.h)); e *= step(.5,g.L);
  float c = .020 + .0052*g.L; c *= 1.-(.55*g.s1+.30*g.s2); c += .062*e*(1.-g.s1)*(1.-.62*quiet(p.x))*(1.-.85*smoothstep(.10,.85,up)); c = mix(c, .022, .8*smoothstep(.10,.85,up));
  if(uHand > .01) c += sight(p,R);
  return vec3(c,c,c*1.03) + (h21(p+fract(uT)*31.)-.5)*.008;
}
${LOOKS}
vec3 wCove(vec2 p, vec2 R, Land g){ // lit: the paper goes soft and rolls away into a white studio
  vec2 u = p/R; float a = R.x/R.y; vec2 k = (u-vec2((a>1.?.70:.5)+uMouse.x*.07*uHand,.66+uMouse.y*.05*uHand))*vec2(a*.62,1.); float l = exp(-dot(k,k)*2.3);
  float c = .815 + .150*l + .035*smoothstep(.16,.0,u.y); c -= .030*smoothstep(.0,.9,abs(u.x-.5)*1.4)*(1.-l);
  vec2 o = SUN*52., q = vec2(o.y,-o.x)*.8; float f = (ter(p+o)+ter(p+o+q)+ter(p+o-q)+ter(p+o*2.) - ter(p-o)-ter(p-o+q)-ter(p-o-q)-ter(p-o*2.))*.25; c -= clamp(f*.42,-.05,.075)*mix(1.,.72,gCalm)*(1.-.45*l); return vec3(min(c,.985)) + (h21(p)-.5)*.008;
}
bool ownA(int i){ return i>0 && i<5; } // these make the next title out of themselves, so it is part of the picture and not laid on top
bool ownB(int i){ return i>1 && i<5; } // and these also wear their own title that way
vec3 world(int i, vec2 p, vec2 R, Land g, float up, float t){
  if(i<2){ vec3 b = ratchet(wStudio(p,R),p); return i==1 && t>0. ? liquid(b,p,R,t,1.) : b; } if(i==2) return t>=0. ? liquid(wInk(p,R,g,up),p,R,t,1.) : wInk(p,R,g,up); if(i==3) return wLeather(p,R,max(t,0.)); if(i==4) return wPuffer(p,R,t); return wCove(p,R,g);
}
// ---- how the title is drawn in each world: rgb + coverage ----
float glyph(vec2 l, float id){ vec2 g = vec2(mod(id,8.), floor(id/8.)); return texture2D(uGly, (g+clamp(l,.02,.98))/vec2(8.,4.)).r; }
vec4 ink(int i, vec2 p, float d){
  float in_ = aa(d,.7);
  if(i==1){ // solid white with the symbols it is made of pressed into it, so lightly that you only find them up close or under the cursor
    float s = clamp(uC.z*.0126, 8., 17.); vec2 c = floor(p/s), m = (c+.5)*s-(uMouse*.5+.5)*uRes; float g = glyph(fract(p/s), floor(h21(c)*31.99));
    return vec4(vec3(.955-.05*smoothstep(.0,1.,(uC.y-p.y)/(uC.z*.16)*.5+.5) - g*(.045+.17*uHand*exp(-dot(m,m)/9000.))), in_);
  }
  if(i==5){ // satin black, with a soft light that moves with you
    float y = (p.y-uC.y)/(uC.z*.17), x = (p.x-uC.x)/uC.z - uMouse.x*.30*uHand; return vec4(vec3(.030 + .075*smoothstep(-1.,1.2,y) + .085*exp(-x*x*9.)*smoothstep(-1.2,1.,y)), in_);
  }
  return vec4(vec3(.96), in_);
}
// ---- a section's own texture turning into the next title. e: 0 at rest, 1 solid ----
vec3 form(int i, vec3 col, vec2 p, vec2 R, float d, float up, float e){
  float S = uC.z;
  if(i==5){ float b = S*mix(.16,.0015,pow(e,.55)); return mix(col, vec3(.035), smoothstep(b,-b,d)*smoothstep(0.,.75,e)); } // soft shadow draws together
  return col; // the symbols do it themselves, and the name simply becomes the next word
}
void main(){
  // uClip is the stretch of screen between two pages (bottom, top). Outside it there is only the page itself on its own paper: a title can never sit on a page, the page slides over it
  vec2 R = uRes, p0 = vU*R, p = p0 + uShake; float ua = p0.y-uClip.y, ub = uClip.x-p0.y, near = max(smoothstep(-170.,0.,ua),smoothstep(-170.,0.,ub)); gCalm = mix(uCalm,1.,near);
  if(max(ua,ub) > 0.){ int i = int((ua>0.?uPg.x:uPg.y)+.5); float t = (p0.x > uBox.x-24. && p0.x < uBox.y+24.) || (i==1 && (ua<=0. || uG<=.001)) ? -1. : 1e-4; // in the margins the liquid goes on as it was; behind the writing there is none
    gl_FragColor = vec4(max(world(i, p0, R, land(p0,0.), 0., i==3?1.:i>2?0.:t),0.),1.); return; }
  float lid = 1. - .34*max(uA!=int(uPg.x+.5)||uM>0. ? exp(ua/16.) : 0., uA!=int(uPg.y+.5)||(uM>0.&&uM<1.) ? exp(ub/16.) : 0.); // its edge throws a thin shadow
  bool tOn = uTitle > .001 || uG > .001 || (uM > 0. && uM < 1.);
  float d = tOn ? field(p) : 1e4, t = max(uTitle*uEmerge, smoothstep(0.,.9,uG)), up = lift(d,t)*(1.-near); Land g = land(p,up);
  vec3 col;
  if (uM <= 0. || uM >= 1.) { int i = uM<=0.?uA:uB; col = world(i, p, R, g, up, i==1 && uG<=.001 ? 0. : 1.); if (uG > .001 && !ownA(uA)) col = mix(form(uA, col, p, R, d, up, uG), col, near); }
  else { // the change starts inside the letters and spreads over the terrain, highest sheets first
    up = lift(d,1.)*(1.-near); g = land(p,up); float k = smoothstep(.40,.97,uM), far = length(R)*.62 + 460.;
    float edge = k > 0. ? pow(k,1.9)*far : mix(-.045*uC.z, 0., smoothstep(0.,.17,uM)), in0 = aa(d-min(edge,0.),.8)*(1.-uSame);
    vec3 a = world(uA,p,R,g,up,1.), b; float rv = smoothstep(.41,.57,uM); vec4 ia = ink(uA,p,d); if(!ownA(uA)) a = mix(a, mix(ia.rgb,uInk,uFlat), mix(ia.a,aa(d,.7),uFlat));
    { // sheet by sheet, black paper is swapped for white (or white for squared paper)
      float f = edge - d - (N-1.-g.L)*26.*k; b = world(uB,p,R,g,up,uB==1?0.:ownA(uA)&&uSame>.5?1.:rv); float m = aa(-f,.8); col = mix(a, b, m); col = mix(col, vec3(uB==5?1.:0.), (1.-m)*exp(min(f,0.)/5.)*.30*smoothstep(0.,.05,k)); if(uB==0||uB==5) col = mix(a,b,smoothstep(0.,200.,f));
    }
    if(!ownA(uA) && !ownB(uB)) col = mix(col, uInk, uSame*aa(d,.7));
    if(!ownB(uB)){ vec4 ib = ink(uB,p,d); col = mix(col, ib.rgb, ib.a*rv); } // the letters turn over just as the new theme leaves them, so the word never disappears
    if(uMet > .001) col = liquid(col,p,R,uMet,1.);
    gl_FragColor = vec4(max(col*lid,0.),1.); return;
  }
  if(uMet > .001) col = liquid(col,p,R,uMet,1.); // the metal word still lies on the leather until it is thrown at its tab
  if (uTitle > .001) { int i = uM >= 1. ? uB : uA; vec4 k = ink(i,p,d); float f = aa(d,.7); vec4 g = (uG>.001 ? ownA(i) : ownB(i)) ? vec4(uInk, f*uFlat*step(uG,.001)) : mix(k, vec4(uInk,f), uFlat); col = mix(col, g.rgb, g.a*uTitle); }
  gl_FragColor = vec4(max(col*lid,0.),1.);
}`;

// the desktop: a field of fine dots that lies still until you touch it, and then moves like the surface of water. The wave runs on a small grid, one cell to a dot:
// r height, g speed, b ink left behind by the cursor. Windows, icons and the taskbar are solid, so waves bounce off them, and a window you drag pushes a wave ahead of itself
export const PITCH = 9;
export const SIM = `
precision highp float; varying vec2 vU; uniform sampler2D uS; uniform vec2 uN; uniform vec4 uRc[12], uRv[12], uPt, uPk, uSel; uniform float uKick;
bool solid(vec2 c){ for(int i=0; i<12; i++){ if(uRv[i].w > .5 && c.x > uRc[i].x && c.y > uRc[i].y && c.x < uRc[i].z && c.y < uRc[i].w) return true; } return false; }
vec3 at(vec2 c, vec3 me){ if(c.x < 0. || c.y < 0. || c.x > uN.x || c.y > uN.y || solid(c)) return vec3(me.r,0.,me.b); return texelFetch(uS, ivec2(c), 0).rgb; }
void main(){
  vec2 c = floor(vU*uN)+.5; if(solid(c)){ gl_FragColor = vec4(0.); return; }
  vec3 s = texelFetch(uS, ivec2(c), 0).rgb, a = at(c+vec2(1.,0.),s) + at(c-vec2(1.,0.),s) + at(c+vec2(0.,1.),s) + at(c-vec2(0.,1.),s),
    o4 = at(c+vec2(1.,1.),s) + at(c-vec2(1.,1.),s) + at(c+vec2(1.,-1.),s) + at(c+vec2(-1.,1.),s); // all eight neighbours, so rings stay round
  float v = (s.g + .30*(4.*a.r+o4.r-20.*s.r)/6. - .0016*s.r)*.986, h, k = mix(s.b, a.b*.25, .10)*uPk.w;
  for(int i=0; i<12; i++){ vec4 q = uRv[i]; if(abs(q.x)+abs(q.y)+abs(q.z) < 1e-4) continue; vec2 o = c-clamp(c,uRc[i].xy,uRc[i].zw); vec2 w = min(c-uRc[i].xy, uRc[i].zw-c); float l = length(o)+max(min(w.x,w.y),0.)*3.; v += (q.z + dot(q.xy,o)/max(l,1e-3))*exp(-l*l/16.); }
  // the cursor lifts the surface a little ahead of itself and leaves a dip behind
  vec2 e = uPt.zw-uPt.xy, m = c-uPt.xy-e*clamp(dot(c-uPt.xy,e)/max(dot(e,e),1e-4),0.,1.), n = c-uPt.zw; float d = dot(m,m), f = dot(n,n);
  v += uKick*exp(-f/26.) + uPk.x*dot(n,e)/max(length(e),1e-3)*exp(-f/22.); h = s.r + v; h += (-uPk.y-h)*.16*step(1e-3,uPk.y)*exp(-f/12.); k = max(k, uPk.z*exp(-d/22.));
  if(c.x > uSel.x && c.y > uSel.y && c.x < uSel.z && c.y < uSel.w) k = mix(k, .62, .10);
  gl_FragColor = vec4(h*.998, v, k, 1.);
}`;
export const DESK = `
precision highp float; varying vec2 vU; uniform vec2 uRes, uN, uCl; uniform float uDpr, uK, uUp; uniform float uF; uniform vec4 uRr; uniform sampler2D uS, uSp, uRb; // uSp: the water one step ago, uF: how far between the two we are, so that slow waves still glide
const float P = 9.;
float S(vec2 p){ vec2 u = p/P/uN; float h = mix(texture2D(uSp,u).r,texture2D(uS,u).r,uF)*uK; return h/(abs(h)+.55); }
float ink(vec2 p){ return smoothstep(.03,.95,texture2D(uS, p/P/uN).b*uK); }
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
void main(){
  vec2 p = vec2(vU.x,1.-vU.y)*uRes, c = (floor(p/P)+.5)*P, X = vec2(P*1.5,0.), Y = vec2(0.,P*1.5), off = vec2(0.); vec2 w = vU-vec2(.5,.62); float bg = .062+.040*exp(-dot(w,w)*3.2), h = 0., k = 0.;
  if(uK > .001){ h = S(c); vec2 g = vec2(S(c+X)-S(c-X), S(c+Y)-S(c-Y)), G = vec2(S(p+X)-S(p-X), S(p+Y)-S(p-Y)); off = -g*7.; off *= min(1.,3./max(length(off),1e-3)); float l = dot(G,vec2(-.50,-.86)); bg += .13*max(l,0.)*max(l,0.)*3. + .055*l + .030*max(S(p),0.); k = clamp(max(h*1.25,0.)+.5*ink(c),0.,1.); } // thick swells that catch the light on one side
  vec2 rb = (p-uRr.xy)/uRr.zw; float cov = 0., col;
  if(uUp > 0. && rb.x > 0. && rb.y > 0. && rb.x < 1. && rb.y < 1.){ // the robot, in slashes
    vec2 q = p-uRr.xy, id = floor(q/uCl), cc = (id+.5)*uCl, t = cc/uRr.zw; vec4 m = textureLod(uRb, vec2(t.x,1.-t.y), 0.); float r = h21(id), a = smoothstep(0.,1.,clamp(uUp*2.6-(1.-t.y)*1.15-r*.45,0.,1.)); cov = m.g*a;
    vec2 l = q-cc; float an = (1.-a)*1.9+.98, L = uCl.y*.50*mix(.2,1.,a), v = m.r; vec2 dr = vec2(cos(an),-sin(an)); float d = length(l-dr*clamp(dot(l,dr),-L,L)), th = mix(.42,1.42,smoothstep(.04,.95,v))*(uCl.x/7.);
    bg *= 1.-.55*cov; col = mix(bg, mix(.13,.97,pow(v,.80)), m.g*step(.02,a)*(1.-smoothstep(th-.5/uDpr,th+.6/uDpr,d))); }
  else col = bg;
  float rd = mix(.75,2.1,k); col = mix(col, mix(.225,.80,k), (1.-cov)*(1.-smoothstep(rd-.5/uDpr,rd+.6/uDpr,length(p-c-off)))); gl_FragColor = vec4(vec3(col)+(h21(p+.5)-.5)*.006,1.);
}`;
// little engineering symbols: GD&T, fasteners, gears, maths
export function atlas(size = 64) {
  const c = document.createElement("canvas"); c.width = size * 8; c.height = size * 4; const x = c.getContext("2d"), P = Math.PI;
  x.fillStyle = "#000"; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = x.fillStyle = "#fff"; x.lineCap = x.lineJoin = "round"; x.lineWidth = size * .085;
  const L = (...p) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); }, O = (a, b, r, s = 0, e = P * 2) => { x.beginPath(); x.arc(a, b, r, s, e); x.stroke(); }, T = s => { x.font = `600 ${.92}px "SF Mono",Menlo,Consolas,"JetBrains Mono",monospace`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(s, 0, .04); };
  const hex = r => { x.beginPath(); for (let i = 0; i < 6; i++) { const a = i * P / 3 + P / 6; i ? x.lineTo(Math.cos(a) * r, Math.sin(a) * r) : x.moveTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.stroke(); };
  const gear = (n, r) => { x.beginPath(); for (let i = 0; i < n; i++) { const a = i * 2 * P / n, w = P / n; [[a - w * .5, r * .74], [a - w * .28, r], [a + w * .28, r], [a + w * .5, r * .74]].forEach(([b, q], j) => i || j ? x.lineTo(Math.cos(b) * q, Math.sin(b) * q) : x.moveTo(Math.cos(b) * q, Math.sin(b) * q)); } x.closePath(); x.stroke(); };
  const G = [
    () => { O(0, 0, .24); L([-.32, .32], [.32, -.32]); }, () => { O(0, 0, .22); L([0, -.38], [0, .38]); L([-.38, 0], [.38, 0]); }, () => { O(0, 0, .13); O(0, 0, .3); }, () => { L([-.32, .3], [.32, .3]); L([0, .3], [0, -.32]); },
    () => { L([-.22, .3], [0, -.3]); L([.06, .3], [.28, -.3]); }, () => { L([-.32, .2], [-.14, -.2], [.32, -.2], [.14, .2], [-.32, .2]); }, () => { L([.28, -.26], [-.3, .24], [.32, .24]); }, () => { O(0, .16, .3, P, 0); L([-.3, .16], [.3, .16]); },
    () => { gear(8, .38); O(0, 0, .1); }, () => { hex(.36); O(0, 0, .16); }, () => { O(0, 0, .36); hex(.2); }, () => { L([-.34, 0], [-.24, -.2], [-.1, .2], [.04, -.2], [.18, .2], [.28, -.06], [.36, 0]); },
    () => { L([-.36, .02], [.36, .02]); L([.18, -.14], [.36, .02], [.18, .18]); }, () => { L([0, -.3], [0, .12]); L([-.21, -.09], [.21, -.09]); L([-.21, .3], [.21, .3]); }, () => { L([0, -.28], [0, .28]); L([-.28, 0], [.28, 0]); }, () => { O(0, 0, .26); },
    () => { L([-.24, -.24], [.24, .24]); L([.24, -.24], [-.24, .24]); }, () => { L([-.16, .34], [.16, -.34]); }, () => T("%"), () => T("#"), () => T("@"), () => T("&"), () => T("Δ"), () => T("σ"),
    () => T("Σ"), () => T("π"), () => T("≤"), () => T("μ"), () => { O(-.18, 0, .16); O(.2, 0, .1); L([-.18, -.16], [.2, -.1]); L([-.18, .16], [.2, .1]); }, () => { L([-.2, -.34], [.2, -.34]); L([-.2, -.18], [.2, -.18]); L([-.2, -.34], [-.2, -.18]); L([.2, -.34], [.2, -.18]); L([-.09, -.18], [-.09, .34], [.09, .34], [.09, -.18]); }, () => { x.beginPath(); x.arc(0, 0, .09, 0, P * 2); x.fill(); }, () => { L([-.3, -.3], [-.3, .3], [.3, .3]); L([-.3, .12], [-.04, -.12], [.3, -.26]); }
  ];
  G.forEach((f, i) => { x.save(); x.translate((i % 8 + .5) * size, (Math.floor(i / 8) + .5) * size); x.scale(size, size); x.lineWidth = .085; f(); x.restore(); });
  return c;
}
// exact distance transform of a word, as half floats, in units of the frame width
export function wordField(txt, font, soft = 0, W = 1024, H = 448) {
  const c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d", { willReadFrequently: true }), mx = 66, my = 62;
  x.font = `200px ${font}`; let m = x.measureText(txt), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const fs = 200 * Math.min((W - mx * 2) / w, (H - my * 2) / h); x.font = `${fs}px ${font}`; m = x.measureText(txt); w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight; h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const ox = (W - w) / 2 + m.actualBoundingBoxLeft, oy = (H - h) / 2 + m.actualBoundingBoxAscent; x.fillStyle = "#fff"; x.fillText(txt, ox, oy);
  const px = x.getImageData(0, 0, W, H).data, n = W * H, INF = 1e12, o = new Float64Array(n), i = new Float64Array(n);
  for (let k = 0; k < n; k++) { const a = px[k * 4 + 3] / 255; if (a >= 1) { o[k] = 0; i[k] = INF; } else if (a <= 0) { o[k] = INF; i[k] = 0; } else { const e = .5 - a; o[k] = e > 0 ? e * e : 0; i[k] = e < 0 ? e * e : 0; } }
  const L = Math.max(W, H), f = new Float64Array(L), z = new Float64Array(L + 1), v = new Uint16Array(L);
  const one = (g, off, st, len) => { v[0] = 0; z[0] = -INF; z[1] = INF; f[0] = g[off]; for (let q = 1, k = 0, s = 0; q < len; q++) { f[q] = g[off + q * st]; const q2 = q * q; do { const r = v[k]; s = (f[q] - f[r] + q2 - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; } for (let q = 0, k = 0; q < len; q++) { while (z[k + 1] < q) k++; const r = v[k]; g[off + q * st] = f[r] + (q - r) * (q - r); } };
  const edt = g => { for (let a = 0; a < W; a++) one(g, a, W, H); for (let b = 0; b < H; b++) one(g, b * W, 1, W); }; edt(o); edt(i);
  const d = new Float32Array(n); for (let b = 0; b < H; b++) for (let a = 0; a < W; a++) { const k = b * W + a; d[(H - 1 - b) * W + a] = (Math.sqrt(o[k]) - Math.sqrt(i[k])) / W; }
  // chrome needs a silky slope: a few small box blurs take out the pixel steps
  for (let r = 0; r < soft; r++) for (const [st, n1, n2, s2] of [[1, H, W, W], [W, W, H, 1]]) for (let a = 0; a < n1; a++) { const b0 = a * s2; let p1 = d[b0], p2 = d[b0]; for (let q = 0; q < n2; q++) { const k = b0 + q * st, c0 = d[k], nx = d[b0 + Math.min(n2 - 1, q + 1) * st], n3 = d[b0 + Math.min(n2 - 1, q + 2) * st]; d[k] = (p2 + p1 + c0 + nx + n3) / 5; p2 = p1; p1 = c0; } }
  return { d, W, H, fs, w: w / W, h: h / W, bx: (ox - W / 2) / W, by: (oy - H / 2) / W, txt };
}
