// The robot on the wallpaper: a small, plain 3D model, worked out one point per slash. Its head follows the cursor, and every joint moves like a motor.
export const ROBOT = `
precision highp float; varying vec2 vU; uniform vec2 uLook, uEye, uHand; uniform vec4 uBd; uniform vec3 uE0, uW0, uE1, uW1; uniform float uT, uUp;
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c,s,-s,c); }
float smn(float a, float b, float k){ float h = max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float ell(vec3 p, vec3 r){ float k = length(p/r); return k*(k-1.)/length(p/(r*r)); }
float box(vec3 p, vec3 b, float r){ vec3 q = abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float cap(vec3 p, vec3 a, vec3 b, float ra, float rb){ vec3 q = p-a, d = b-a; float h = clamp(dot(q,d)/dot(d,d),0.,1.); return length(q-d*h)-mix(ra,rb,h); }
vec3 headP(vec3 p){ p -= vec3(0.,.300,0.); p.xz = rot(uLook.x-uBd.x)*p.xz; p.yz = rot(-uLook.y)*p.yz; p.xy = rot(uBd.w)*p.xy; return p-vec3(0.,.225,.020); }
// x: distance, y: what it is made of. 0 white shell, 1 dark joints, 2 the glass of the face, 3 the eyes
vec2 un(vec2 a, vec2 b){ return a.x<b.x?a:b; }
vec2 arm(vec3 p, vec3 S, vec3 E, vec3 W, vec2 hd){ // shoulder, upper arm, elbow, forearm, a mitten of a hand
  vec3 d = normalize(W-E), t = normalize(cross(d, vec3(0.,0.,1.))+vec3(0.,0.,.35))*sign(S.x); vec2 r = vec2(cap(p,mix(S,E,.22),mix(S,E,.84),.068,.055),0.); r = un(r, vec2(length(p-E)-.054,1.)); r = un(r, vec2(cap(p,mix(E,W,.18),mix(E,W,.88),.060,.045),0.));
  r = un(r, vec2(length(p-W)-.034,1.)); 
  // the hand turns on its own at the wrist: hd.x is how far, in radians, hd.y how open it is
  d = normalize(mix(d,vec3(0.,1.,.12),hd.y)); d.xy = rot(hd.x)*d.xy; t = normalize(vec3(d.y,-d.x,0.)*sign(S.x)+vec3(0.,0.,.25*(1.-hd.y))); vec3 c = W+d*mix(.085,.098,hd.y), q = vec3(dot(p-c,t),dot(p-c,d),dot(p-c,cross(t,d)));
  float hand = ell(q, mix(vec3(.040,.066,.034),vec3(.060,.088,.026),hd.y)); vec2 th = mix(vec2(-.050,.030),vec2(-.082,.012),hd.y); hand = smn(hand, cap(q,vec3(-.022,-.030,0.),vec3(th,0.),.017,.014), .018); return un(r, vec2(hand,0.)); }
vec2 map(vec3 p){ p.y += .60-uBd.z; p.xy = rot(uBd.y)*p.xy; p.y -= .60; p.xz = rot(uBd.x)*p.xz; vec3 h = headP(p); vec2 r;
  // head: a big soft helmet, wider than it is tall, a screen for a face, round pods for ears and a stub of an antenna
  r = vec2(smn(ell(h-vec3(0.,.012,-.012),vec3(.208,.176,.178)), box(h-vec3(0.,-.014,0.),vec3(.172,.128,.135),.105), .06),0.);
  if(h.z > 0.){ vec2 v = abs(h.xy-vec2(0.,-.014))-vec2(.156,.112)+.088; float g = length(max(v,0.))+min(max(v.x,v.y),0.)-.088; r.x += .009*smoothstep(.006,-.003,g); if(g < 0.){ r.y = 2.;
    vec2 e = vec2(abs(h.x)-.074,h.y+.008); float o = length(vec2(e.x,e.y/(1.35*max(.14,1.-uEye.y))))-mix(.0285,.0330,uEye.x); vec2 m = vec2(h.x,h.y+.052); float sm_ = max(abs(length(m)-.026)-.0075, m.y+.008); if(min(o,sm_) < 0.) r.y = 3.; } }
  vec3 k_ = vec3(abs(h.x),h.yz); r = un(r, vec2(cap(k_,vec3(.196,-.010,-.015),vec3(.212,-.010,-.015),.050,.044),1.)); r = un(r, vec2(cap(h,vec3(0.,.17,-.02),vec3(0.,.235,-.02),.011,.009),1.)); r = un(r, vec2(length(h-vec3(0.,.252,-.02))-.024,0.));
  r = un(r, vec2(cap(p,vec3(0.,.18,-.01),vec3(0.,.42,0.),.056,.049),1.)); // neck
  vec3 q = p; float b = smn(ell(q-vec3(0.,.055,0.),vec3(.270,.200,.145)), ell(q-vec3(0.,-.15,0.),vec3(.200,.265,.128)), .16); b = smn(b, length(vec3(abs(q.x),q.yz)-vec3(.315,.115,-.01))-.088, .10); r = un(r, vec2(b,0.)); // body
  r = un(r, vec2(cap(q,vec3(0.,-.30,0.),vec3(0.,-.50,0.),.135,.140),1.)); r = un(r, vec2(ell(q-vec3(0.,-.60,0.),vec3(.205,.135,.135)),0.)); // waist, hips
  r = un(r, arm(q,vec3(-.322,.110,-.01),uE0,uW0,vec2(0.))); return un(r, arm(q,vec3(.322,.110,-.01),uE1,uW1,uHand)); }
vec3 nor(vec3 p){ vec2 e = vec2(.0016,0.); return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x, map(p+e.yxy).x-map(p-e.yxy).x, map(p+e.yyx).x-map(p-e.yyx).x)); }
void main(){
  vec2 u = vec2(vU.x-.5, vU.y); vec3 ro = vec3(0.,.16,4.6), rd = normalize(vec3(u.x*1.36, mix(-.66,.885,u.y)-.16, 0.)-vec3(0.,0.,4.6)); // the frame is 1.36 wide and 1.545 high
  float t = 3.7; vec2 h; bool ok = false; for(int i=0; i<72; i++){ h = map(ro+rd*t); if(h.x < .0012){ ok = true; break; } t += h.x*.86; if(t > 5.6) break; }
  if(!ok){ gl_FragColor = vec4(0.); return; }
  vec3 p = ro+rd*t, n = nor(p), L = normalize(vec3(-.55,.70,.62)), B = normalize(vec3(.80,.35,-.45)), r = reflect(rd,n); float nv = max(dot(n,-rd),0.), df = max(dot(n,L),0.), sh = 1.;
  float s = .03; for(int i=0; i<18; i++){ float d = map(p+n*.006+L*s).x; sh = min(sh, 10.*d/s); s += clamp(d,.02,.09); if(sh < .01 || s > 1.1) break; } sh = clamp(sh,0.,1.);
  float ao = clamp(.25+.75*map(p+n*.07).x/.07,0.,1.), rim = pow(1.-nv,2.6)*smoothstep(-.1,.5,dot(n,B)), sp = pow(max(dot(r,L),0.),28.), top = .5+.5*n.y, l;
  if(h.y < .5) l = .10+.80*df*sh+.17*top*ao+.55*rim+.22*sp*sh; // shell
  else if(h.y < 1.5) l = .035+.20*df*sh+.05*top*ao+.42*rim+.16*sp*sh; // joints
  else if(h.y < 2.5) l = .045+.55*smoothstep(.55,.86,r.y)*smoothstep(.75,.2,abs(r.x+.25))*.55+.60*rim+.7*pow(max(dot(r,L),0.),50.); // glass
  else l = 1.; l *= mix(.42,1.,ao); l *= smoothstep(-.68,-.44,p.y); // fades out towards the waist
  gl_FragColor = vec4(clamp(l,0.,1.), 1., h.y/3., 1.);
}`;
