// The robot on the wallpaper: a small 3D model, worked out one point per slash. It stands from the waist up with its hands folded in front of it, and its head follows the cursor.
export const ROBOT = `
precision highp float; varying vec2 vU; uniform vec2 uLook; uniform float uT, uUp;
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c,s,-s,c); }
float smn(float a, float b, float k){ float h = max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float ell(vec3 p, vec3 r){ float k = length(p/r); return k*(k-1.)/length(p/(r*r)); }
float box(vec3 p, vec3 b, float r){ vec3 q = abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
float cap(vec3 p, vec3 a, vec3 b, float ra, float rb){ vec3 q = p-a, d = b-a; float h = clamp(dot(q,d)/dot(d,d),0.,1.); return length(q-d*h)-mix(ra,rb,h); }
vec3 headP(vec3 p){ p -= vec3(0.,.405,0.); p.xz = rot(uLook.x*.88)*p.xz; p.yz = rot(-uLook.y)*p.yz; return p-vec3(0.,.235,.035); }
// x: distance, y: what it is made of. 0 white shell, 1 dark joints, 2 the glass of the face, 3 the lights in it
vec2 un(vec2 a, vec2 b){ return a.x<b.x?a:b; }
vec2 map(vec3 p){ p.xz = rot(uLook.x*.12)*p.xz; // the shoulders come round a little with the head
  vec3 h = headP(p); float br = .006*sin(uT*1.5); vec2 r;
  // head: a smooth shell, narrower at the jaw, with one sheet of dark glass for a face
  vec3 e = h; e.x *= 1.+.55*smoothstep(-.02,-.26,h.y); float sh = smn(ell(e-vec3(0.,.035,-.012),vec3(.150,.180,.180)), ell(e-vec3(0.,-.085,.022),vec3(.112,.125,.135)), .09);
  vec3 f = h-vec3(0.,-.012,.012); f.x *= 1.+.50*smoothstep(-.02,-.24,h.y); float gl = max(ell(f,vec3(.136,.186,.176)), -(h.z-.035)); r = vec2(max(sh, -max(gl-.010, -(h.z-.02))), 0.); r = un(r, vec2(max(gl,-(h.z-.045)), 2.));
  vec3 ey = vec3(abs(h.x)-.056, h.y-.018, h.z); if(ey.z > 0.) { float g = length(vec2(ey.x*.72,ey.y))-.0145; if(g < 0. && gl < .012) r.y = 3.; }
  r = un(r, vec2(box(vec3(abs(h.x)-.146,h.y+.005,h.z+.015),vec3(.014,.046,.046),.014),1.)); // sides of the head
  r = un(r, vec2(min(cap(p,vec3(0.,.20,-.02),vec3(0.,.47,.005),.060,.050), cap(vec3(abs(p.x),p.yz),vec3(.085,.22,.030),vec3(.046,.42,.020),.018,.014)),1.)); // neck and its two rods
  vec3 q = p; q.y -= br; float ax = abs(q.x); vec3 s = vec3(ax,q.yz);
  // chest: two broad plates over a dark core
  float ch = smn(ell(s-vec3(.150,.055,.030),vec3(.205,.205,.150)), box(s-vec3(.0,.095,-.03),vec3(.325,.115,.105),.10), .07); ch = smn(ch, ell(q-vec3(0.,-.045,.0),vec3(.235,.165,.145)), .06); ch = smn(ch, cap(s,vec3(.07,.225,-.03),vec3(.34,.195,-.03),.060,.068), .06);
  ch = max(ch, -(box(q-vec3(0.,.03,.165),vec3(.007,.19,.05),.003))); ch = max(ch, -(box(vec3(ax-.17,q.y+.100-.10*ax,q.z-.155),vec3(.13,.006,.05),.003))); r = un(r, vec2(ch,0.));
  r = un(r, vec2(box(q-vec3(0.,.215,.075),vec3(.085,.028,.045),.02),1.)); // collar
  float ab = box(q-vec3(0.,-.36,-.005),vec3(.160-.030*smoothstep(-.12,-.34,q.y)+.030*smoothstep(-.42,-.62,q.y),.300,.095),.07); ab += .0045*smoothstep(.5,.9,abs(sin(q.y*46.))); r = un(r, vec2(ab,1.)); r = un(r, vec2(box(s-vec3(.060,-.215,.080),vec3(.048,.060,.030),.018),0.));
  r = un(r, vec2(box(q-vec3(0.,-.60,0.),vec3(.205,.115,.120),.08),0.)); // hips
  // arms: round shoulders, elbows out, forearms coming in so that the hands meet in front
  vec3 S = vec3(.435,.150,-.02), E = vec3(.560,-.300,.040), W = vec3(.165,-.375,.330);
  r = un(r, vec2(length(s-S+vec3(.045,0.,0.))-.098,1.)); r = un(r, vec2(ell(s-S-vec3(.020,.012,0.),vec3(.120,.128,.122)),0.)); r = un(r, vec2(cap(s,mix(S,E,.26),mix(S,E,.78),.080,.066),0.)); r = un(r, vec2(length(s-E)-.068,1.)); r = un(r, vec2(cap(s,mix(S,E,.7),E,.052,.052),1.));
  r = un(r, vec2(cap(s,mix(E,W,.16),mix(E,W,.80),.074,.052),0.)); r = un(r, vec2(cap(s,mix(E,W,.7),W,.040,.040),1.));
  // hands: the fingertips meet, the way someone waits
  vec3 H = vec3(ax-.120,q.y+.372,q.z-.345); H.xy = rot(.52)*H.xy; r = un(r, vec2(box(H-vec3(-.012,.012,.0),vec3(.042,.050,.021),.020),0.));
  for(int i=0; i<4; i++){ float o = float(i)*.0265-.030; vec3 a = vec3(-.045,o+.010,.006), b = vec3(-.105-.010*sin(float(i)*1.05+.5),o*.8+.040,.030); r = un(r, vec2(cap(H,a,b,.0125,.0100),0.)); } r = un(r, vec2(cap(H,vec3(-.010,.058,.010),vec3(-.062,.112,.034),.0145,.0110),0.));
  return r;
}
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
  else if(h.y < 2.5) l = .020+.55*smoothstep(.55,.86,r.y)*smoothstep(.75,.2,abs(r.x+.25))*.55+.60*rim+.7*pow(max(dot(r,L),0.),50.); // glass
  else l = 1.; l *= mix(.42,1.,ao); l *= smoothstep(-.68,-.44,p.y); // fades out towards the waist
  gl_FragColor = vec4(clamp(l,0.,1.), 1., h.y/3., 1.);
}`;
