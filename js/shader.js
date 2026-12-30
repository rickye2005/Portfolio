// One landscape runs behind the whole site. Each section shows the same terrain in its own way: drawn in ink, stacked in black paper,
// stacked in white paper, printed in dots, then as soft studio light. The changes travel over that terrain, and a landing title sends a ripple through it.
export const VERT = `attribute vec2 position; varying vec2 vU; void main(){ vU = position*.5+.5; gl_Position = vec4(position, 0., 1.); }`;
export const TERRAIN = `
precision highp float; varying vec2 vU; uniform vec2 uRes, uMouse; uniform float uT, uScroll, uBump; uniform vec4 uHitA, uHitB;
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+vec2(17.3,9.1); a*=.5; } return s; }
float ring(vec2 p, vec4 h){ if(h.w < .001) return 0.; float q = length(p-h.xy) - h.z*1250.; return h.w*exp(-q*q/5200.)*exp(-h.z*1.7) - h.w*.45*exp(-(q+110.)*(q+110.)/7000.)*exp(-h.z*1.9); }
void main(){
  vec2 p = vU*uRes, q = (p + vec2(0.,uScroll*.22))*.00125; float n = fbm(q*1.35 + vec2(uT*.012,-uT*.009) + .55*fbm(q*2.0-uT*.010)), r = 0.;
  if(uBump > .01){ vec2 m = (p-(uMouse*.5+.5)*uRes)/uRes.y; r = .30*uBump*exp(-dot(m,m)*15.); }
  float x = (n-.20)*1.5 - .5 + r + ring(p,uHitA) + ring(p,uHitB); gl_FragColor = vec4(.5 + .5*tanh(x*2.1), 0., 0., 1.);
}`;
export const FRAG = `
precision highp float; precision highp int;
varying vec2 vU;
uniform vec2 uRes, uMouse; uniform float uDpr, uT, uM, uE, uScroll, uCalm, uTitle, uFlat, uEmerge, uLit;
uniform float uHand, uG, uSame; uniform vec2 uBox; uniform int uA, uB; uniform sampler2D uWA, uWB, uGly, uTer; uniform vec2 uShake; uniform vec3 uC; uniform vec3 uInk;
const float ASP = 448./1024.;
float h11(float n){ return fract(sin(n*127.1)*43758.5453); }
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+vec2(17.3,9.1); a*=.5; } return s; }

// ---- title field: signed distance in css px, negative inside the letters ----
float word(sampler2D s, vec2 uv){ vec2 c = clamp(uv, vec2(.003), vec2(.997)); return texture2D(s, c).r + length((uv-c)*vec2(1.,ASP)); }
float field(vec2 p){
  float g = 4.*uE*(1.-uE);
  vec2 q = p; if (g > .001) { vec2 n = p*.0065; q += g*uC.z*.016*vec2(vn(n+vec2(0.,uT*.5))-.5, vn(n.yx+vec2(31.,-uT*.45))-.5); }
  vec2 uv = vec2((q.x-uC.x)/uC.z+.5, (q.y-uC.y)/(uC.z*ASP)+.5);
  float a = word(uWA, uv), b = uE > 0. ? word(uWB, uv) : a;
  return uC.z*(mix(a,b,uE) - .005*g + (1.-uEmerge)*.085);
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
vec3 wStudio(vec2 p, vec2 R){ // black studio, one soft light that follows you
  vec2 u = p/R; float a = R.x/R.y; vec2 k = (u-vec2(.5+uMouse.x*.10,.60+uMouse.y*.06))*vec2(a*.62,1.35);
  vec3 c = vec3(.010) + vec3(.066,.067,.070)*exp(-dot(k,k)*3.4)*uLit;
  c += vec3(.032)*smoothstep(.34,.0,u.y)*exp(-pow((u.x-.5)*2.1,2.))*uLit;
  return c + (h21(p+fract(uT)*61.)-.5)*.011;
}
float grid(vec2 p, float s, float w){ vec2 g = abs(fract(p/s-.5)-.5)*s; return max(aa(g.x-w,.55), aa(g.y-w,.55)); }
float iso(float v, float w){ float f = abs(fract(v-.5)-.5)/max(fwidth(v),1e-4); return (1.-smoothstep(w,w+1.,f))*smoothstep(0.,2e-3,fwidth(v)); } // flat ground draws no line
float quiet(float x){ return uCalm*smoothstep(uBox.x-60.,uBox.x+20.,x)*smoothstep(uBox.y+60.,uBox.y-20.,x); } // 1 behind the writing
vec3 wDraft(vec2 p, vec2 R, Land g){ // drawn: the terrain as contour lines on squared paper
  vec2 q = p + vec2(0.,uScroll*.35); float k = 1.-.86*quiet(p.x);
  float c = .972 - .040*smoothstep(.35,1.05,length((p/R-vec2(.5,.56))*vec2(1.,.9))) + (vn(p*.9)-.5)*.010;
  c -= (grid(q,24.,.0)*.026 + grid(q,120.,.2)*.055)*k; c -= (iso(g.h,.35)*.40 + iso(g.h*4.,.0)*.085)*k; return vec3(c);
}
vec3 wInk(vec2 p, vec2 R, Land g){ // black paper, the same sheets, with only their edges catching light
  float e = 1.-smoothstep(0.,fwidth(g.h)*1.5,fract(g.h)); e *= step(.5,g.L);
  float c = .020 + .0052*g.L; c *= 1.-(.55*g.s1+.30*g.s2); c += .105*e*(1.-g.s1)*(1.-.62*quiet(p.x));
  if(uHand > .01){ // the sight that follows your hand
    vec2 h = (uMouse*.5+.5)*R, a = abs(p-h); float r = length(p-h);
    float x = max(aa(a.x-.3,.5)*step(20.,a.y), aa(a.y-.3,.5)*step(20.,a.x)), tk = max(aa(a.y-.3,.5)*0., max(aa(a.x-.4,.5)*step(a.y,5.), aa(a.y-.4,.5)*step(a.x,5.)));
    float rule = max(aa(a.x-4.,.6)*aa(abs(fract((p.y-h.y)/24.-.5)-.5)*24.-.4,.5)*step(20.,a.y), aa(a.y-4.,.6)*aa(abs(fract((p.x-h.x)/24.-.5)-.5)*24.-.4,.5)*step(20.,a.x));
    c += uHand*(x*.17 + rule*.15*exp(-r/300.) + aa(abs(r-20.)-.5,.6)*.62 + tk*.8);
  }
  return vec3(c,c,c*1.03) + (h21(p+fract(uT)*31.)-.5)*.008;
}
vec3 wRelief(vec2 p, vec2 R, Land g){ // white paper, cut and stacked, lit from the top left
  float e = smoothstep(fwidth(g.h)*1.6,0.,fract(g.h)), k = mix(1.,.8,uCalm), c = .885 + .012*g.L;
  c -= (.20*g.s1 + .135*g.s2)*k; c += .035*e*(1.-g.s1); c += (vn(p*1.1)-.5)*.010; return vec3(c,c,c*.997);
}
const mat2 SCREEN = mat2(.9131,-.4078,.4078,.9131); const float DOT = 16.;
vec2 dotCell(vec2 p, out vec2 c){ vec2 q = SCREEN*p; c = (floor(q/DOT)+.5)*DOT; vec2 l = q-c; c = c*SCREEN; return l; }
float tone(vec2 c, float up){ Land g = land(c,up); return clamp(.10 + .085*g.L - .22*g.s1 - .20*g.s2 + .22*smoothstep(.22,0.,fract(g.h))*step(.5,g.L), 0., 1.); }
vec3 wDots(vec2 p, vec2 R, float up){ // printed: the same relief again, as a silver halftone on black
  vec2 c, l = dotCell(p,c); float t = tone(c,up); vec2 mp = c-(uMouse*.5+.5)*R; float m = exp(-dot(mp,mp)/30000.)*uHand; t = min(1.,t+m*.4);
  return vec3(.020,.020,.022) + aa(length(l)-DOT*.5*sqrt(t)*.92,.7)*(.10+.24*t+.18*m)*(1.-.35*quiet(p.x));
}
vec3 wCove(vec2 p, vec2 R, Land g){ // lit: the paper goes soft and rolls away into a white studio
  vec2 u = p/R; float a = R.x/R.y; vec2 k = (u-vec2((a>1.?.70:.5)+uMouse.x*.07*uHand,.66+uMouse.y*.05*uHand))*vec2(a*.62,1.); float l = exp(-dot(k,k)*2.3);
  float c = .815 + .150*l + .035*smoothstep(.16,.0,u.y); c -= .030*smoothstep(.0,.9,abs(u.x-.5)*1.4)*(1.-l);
  vec2 o = SUN*52., q = vec2(o.y,-o.x)*.8; float f = (ter(p+o)+ter(p+o+q)+ter(p+o-q)+ter(p+o*2.) - ter(p-o)-ter(p-o+q)-ter(p-o-q)-ter(p-o*2.))*.25; c -= clamp(f*.42,-.05,.075)*mix(1.,.72,uCalm)*(1.-.45*l); return vec3(min(c,.985)) + (h21(p)-.5)*.008;
}
vec3 world(int i, vec2 p, vec2 R, Land g, float up){
  if(i==0) return wStudio(p,R); if(i==1) return wDraft(p,R,g); if(i==2) return wInk(p,R,g); if(i==3) return wRelief(p,R,g); if(i==4) return wDots(p,R,up); return wCove(p,R,g);
}
// ---- how the title is drawn in each world: rgb + coverage ----
float glyph(vec2 l, float id){ vec2 g = vec2(mod(id,8.), floor(id/8.)); return texture2D(uGly, (g+clamp(l,.02,.98))/vec2(8.,4.)).r; }
vec4 ink(int i, vec2 p, float d){
  float in_ = aa(d,.7);
  if(i==1){ // drafted in ink: outline, 45 degree hatch, offset line and centre line
    float o = aa(abs(d+1.1)-1.15,.6), ha = 1.-aa(abs(fract((p.x+p.y)/8.)-.5)*8.-3.55,.7);
    float off = aa(abs(d-11.)-.3,.6)*step(.42,fract((p.x-p.y)*.028+uT*.05))*.6;
    float cl = aa(abs(p.y-uC.y)-.35,.5)*step(.3,fract(p.x/46.))*step(abs(p.x-uC.x),uC.z*.52)*.45*(1.-in_);
    return vec4(vec3(.035), max(max(o, in_*(ha*.82+.05)), max(off,cl)));
  }
  if(i==2){ // solid white, engraved with little symbols; a dark band wanders through and flips them
    float s = clamp(uC.z*.0126, 8., 17.); vec2 c = floor(p/s), l = fract(p/s), m = (c+.5)*s; float n = h21(c), tk = floor(uT*1.6+n*9.);
    float id = floor(h21(c+tk*3.7)*31.99), g = glyph(l,id); vec2 mp = (uMouse*.5+.5)*uRes;
    float hot = max(smoothstep(.66,.80,vn(c*vec2(.055,.10)+vec2(uT*.30,0.))), exp(-dot(m-mp,m-mp)/7000.)); hot = smoothstep(.3,.7,hot);
    float lit = mix(.93-.10*(p.y<uC.y?(uC.y-p.y)/(uC.z*.16):0.), .19, hot), sym = mix(.58,1.,hot);
    return vec4(vec3(mix(lit, sym, g*.92)), max(in_*mix(1.,.97,hot), aa(abs(d+.6)-.7,.5)));
  }
  if(i==3){ // cut down through the sheets into the dark
    vec2 l = vec2(-.62,.78); float st = uC.z*.0047, k = clamp(floor(-d/st),0.,4.), dl = field(p+l*st*.55), dm = field(p+l*st*1.5);
    float a1 = smoothstep(0.,st*.55,dl+k*st), a2 = smoothstep(0.,st*1.7,dm+k*st), c = (k<.5?.44:k<1.5?.33:k<2.5?.22:k<3.5?.125:.045); c *= 1.-.62*a1; c *= 1.-.45*a2; c += .10*smoothstep(1.2,0.,-d-k*st)*step(.5,k)*(1.-a1);
    return vec4(vec3(c), in_);
  }
  if(i==4){ // printed: solid at the top, breaking into dots at the foot
    float s = clamp(uC.z*.0078,5.,11.), a=.42; mat2 r = mat2(cos(a),-sin(a),sin(a),cos(a)); vec2 q = r*p, l = (fract(q/s)-.5)*s; float v = clamp((uC.y-p.y)/(uC.z*.17)*.5+.5,0.,1.), rad = s*mix(.80,.335,smoothstep(.38,1.02,v+.05*sin(p.x*.01+uT*.6)));
    float o = aa(abs(d+.8)-.9,.6); return vec4(vec3(.965), max(in_*aa(length(l)-rad,.7), o*.9));
  }
  if(i==5){ // black lacquer, bevelled from the distance field itself
    float bw = uC.z*.0165, e = max(1.6, uC.z*.0022); vec2 g = vec2(field(p+vec2(e,0.))-field(p-vec2(e,0.)), field(p+vec2(0.,e))-field(p-vec2(0.,e)))/(2.*e);
    float k = clamp(-d/bw,0.,1.), sl = cos(k*1.5708); float gl = min(length(g),1.); vec3 n = normalize(vec3(normalize(g+1e-5)*gl*sl*1.5, 1.-.6*sl));
    float y = n.y + .22*(p.y-uC.y)/(uC.z*.16) + uMouse.y*.12, x = n.x + (p.x-uC.x)/uC.z*.9 + uMouse.x*.35;
    float hz = smoothstep(-.02,.10,y+.03*sin(x*6.+uT*.4)); vec3 c = mix(vec3(.012), mix(vec3(.05),vec3(.80),smoothstep(.12,.72,y)), hz); c += .30*smoothstep(-.30,-.75,y);
    c += .55*exp(-pow((x-.25+.5*sin(uT*.35))*5.5,2.))*(.35+.65*sl); return vec4(c, in_);
  }
  return vec4(vec3(.96), in_);
}
// ---- a section's own texture turning into the next title. e: 0 at rest, 1 solid ----
vec3 form(int i, vec3 col, vec2 p, vec2 R, float d, float up, float e){
  float S = uC.z;
  if(i==1){ // the contour lines close around the letters, crowd in and run together
    float sp = clamp(S*.0085,4.5,12.), q = abs(fract(d/sp)-.5)*sp, on = smoothstep(.10,.48,e);
    float l = aa(q-mix(.15,sp*.56,smoothstep(.34,1.,e)),.6); return mix(col, vec3(.035), on*max(aa(d,.7)*l, aa(abs(d)-mix(.3,1.2,e),.6)));
  }
  if(i==3){ // the stack is cut away sheet by sheet until the black underneath shows
    float st = S*.0023, dl = field(p+SUN*S*.0052), dm = field(p+SUN*S*.013);
    for(int n=0; n<8; n++){ float l = float(n), pr = clamp(e*2.3-l*.17,0.,1.), th = -l*st - pow(1.-pr,1.6)*S*.05; if(pr<=0.) break;
      float c = mix(.84,.035,(l+1.)/8.); c *= 1.-.58*smoothstep(-.5,S*.003,dl-th); c *= 1.-.34*smoothstep(-S*.004,S*.008,dm-th); c += .10*smoothstep(1.6,0.,th-d)*(1.-l/8.); col = mix(col, vec3(c), aa(d-th,.7)); }
    return col;
  }
  if(i==4){ // the whole pattern pulls in towards the letters, and its dots swell and join; the rest of the page goes quiet
    float h = 14.; vec2 gr = vec2(field(p+vec2(h,0.))-field(p-vec2(h,0.)), field(p+vec2(0.,h))-field(p-vec2(0.,h))); gr /= max(length(gr),1e-3);
    vec2 w = p + gr*sin(3.14159*min(e*1.06,1.))*min(max(d,0.)*.35,40.)*exp(-max(d,0.)/110.), c, l; float z = mix(1., clamp(S*.0082,3.4,16.)/DOT, smoothstep(0.,.62,e)); l = dotCell(uC.xy+(w-uC.xy)/z,c)*z; c = uC.xy+(c-uC.xy)*z; float dc = field(c), ins = smoothstep(7.*z,-5.*z,dc), t = mix(tone(c,up)*(1.-.5*e), 1., ins*smoothstep(.12,.8,e));
    float rad = z*DOT*mix(.5*sqrt(t)*.92, .78, ins*smoothstep(.45,1.,e)); return vec3(.020,.020,.022) + aa(length(l)-rad,.7)*mix(.10+.24*t, .93, ins*smoothstep(.05,.6,e));
  }
  if(i==5){ float b = S*mix(.16,.0015,pow(e,.55)); return mix(col, vec3(.035), smoothstep(b,-b,d)*smoothstep(0.,.75,e)); } // soft shadow draws together
  return col; // pixels and symbols do it themselves
}
void main(){
  vec2 R = uRes, p = vU*R + uShake; bool tOn = uTitle > .001 || uG > .001 || (uM > 0. && uM < 1.);
  float d = tOn ? field(p) : 1e4, t = max(uTitle*uEmerge, smoothstep(0.,.9,uG)), up = lift(d,t); Land g = land(p,up);
  vec3 col;
  if (uM <= 0. || uM >= 1.) { col = world(uM<=0.?uA:uB, p, R, g, up); if (uG > .001) col = form(uA, col, p, R, d, up, uG); }
  else { // the change starts inside the letters and spreads over the terrain, highest sheets first
    up = lift(d,1.); g = land(p,up); float k = smoothstep(.40,.97,uM), far = length(R)*.62 + 460.;
    float edge = k > 0. ? pow(k,1.9)*far : mix(-.045*uC.z, 0., smoothstep(0.,.17,uM)), in0 = aa(d-min(edge,0.),.8)*(1.-uSame);
    vec3 a = world(uA,p,R,g,up), b; vec4 ia = ink(uA,p,d); a = mix(a, mix(ia.rgb,uInk,uFlat), mix(ia.a,aa(d,.7),uFlat));
    if (uB==2) { // every square of the drawing turns over: ink on white, then white on black
      float s = 24.; vec2 o = vec2(0.,uScroll*.35), c = floor((p+o)/s), l = fract((p+o)/s)-.5, m = (c+.5)*s-o; Land gc = land(m,lift(field(m),1.));
      float f = (edge - field(m) - (N-1.-gc.L)*30.*k - h21(c)*70.*k)/150., fl = clamp(f,0.,1.), w = abs(cos(fl*3.14159)); b = world(2,p,R,g,up);
      float sym = glyph(vec2(l.x/max(w,.05)+.5,l.y+.5), floor(h21(c+3.)*31.99))*step(abs(l.x),w*.5);
      vec3 card = fl < .5 ? mix(a*(1.-.25*fl), vec3(.05), sym*smoothstep(0.,.25,fl)) : mix(b, vec3(.95), sym*(1.-smoothstep(1.1,2.6,f)));
      col = f <= 0. ? a : (abs(l.x) < w*.5 ? card : vec3(.012)); col = mix(col, b, in0*step(k,.001)); if (f > 2.6) col = b;
    } else if (uB==4) { // ink dots swell on the paper until it is black, then the light comes back as print
      vec2 c, l = dotCell(p,c); float f = (edge - field(c) - tone(c,0.)*190.*k)/250., r = DOT*.76*pow(clamp(f,0.,1.),.7);
      b = mix(vec3(.020), wDots(p,R,up), clamp(f-1.,0.,1.)); col = mix(a, b, max(aa(length(l)-r,.7)*step(.002,f), in0));
    } else if (uB==5) { // the dots grow into one another and become light
      vec2 c, l = dotCell(p,c); float f = (edge - field(c) - (1.-tone(c,0.))*190.*k)/300., r = DOT*(.10+.68*clamp(f,0.,1.)); b = wCove(p,R,g); col = mix(a, b, max(max(aa(length(l)-r,.8)*step(.002,f), smoothstep(.9,1.25,f)), in0));
    } else { // sheet by sheet, black paper is swapped for white (or white for squared paper)
      float f = edge - d - (N-1.-g.L)*62.*k; b = world(uB,p,R,g,up); float m = aa(-f,.8); col = mix(a, b, m); col = mix(col, vec3(uB==0?0.:1.), (1.-m)*exp(min(f,0.)/5.)*.55*smoothstep(0.,.05,k)); if(uB==0) col = mix(a,b,smoothstep(0.,160.,f));
    }
    col = mix(col, uInk, uSame*aa(d,.7));
    float rv = smoothstep(.55,.86,uM); if(rv > 0.){ float th = mix(-.024*uC.z,0.,rv); vec4 ib = ink(uB,p,d); col = mix(col, ib.rgb, ib.a*(rv>=1.?1.:max(aa(d-th,1.), (d>0.?rv*rv:0.)))); }
    gl_FragColor = vec4(max(col,0.),1.); return;
  }
  if (uTitle > .001) { int i = uM >= 1. ? uB : uA; vec4 k = ink(i,p,d); float f = aa(d,.7); vec4 g = mix(k, vec4(uInk,f), uFlat); col = mix(col, g.rgb, g.a*uTitle); }
  gl_FragColor = vec4(col,1.);
}`;

// the desktop: a wall of small tiles, each with a symbol. They flip over in drifting bands, under the cursor and in a ripple from every click
export const DESK = `
precision highp float; varying vec2 vU; uniform vec2 uRes; uniform float uS; uniform sampler2D uHeat, uGly;
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
void main(){
  vec2 p = vec2(vU.x,1.-vU.y)*uRes, c = floor(p/uS), l = fract(p/uS); vec2 h = texelFetch(uHeat, ivec2(c), 0).rg; float w = max(abs(cos(h.r*3.14159)),.03), x = (l.x-.5)/w+.5;
  float id = floor(h21(c+floor(h.g*255.+.5)*3.7)*31.99), px = 11.; vec2 q = (floor(clamp(vec2(x,1.-l.y),0.,.999)*px)+.5)/px; float g = step(.34, textureLod(uGly, (vec2(mod(id,8.),floor(id/8.))+q)/vec2(8.,4.), 2.4).r);
  bool back = h.r > .5; float n = h21(c+7.), bg = back ? .045 : .80+.035*n, fg = back ? .96 : .585+.05*n, m = mix(bg,fg,g); float e = step(uS-1.01, mod(p.y,uS)); m = mix(m, back ? .0 : .70, e);
  float in_ = step(abs(l.x-.5), .5*w); m = mix(.30, m, in_); m = mix(m, back ? .0 : .70, step(uS-1.01, mod(p.x,uS))*step(.9,w)); gl_FragColor = vec4(vec3(m),1.);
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
