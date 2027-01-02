// What happens behind the pages of the portfolio window: one quiet landscape that every section shows in its own way,
// and section titles made out of the section you are leaving: its own texture gathers into the next word, slams solid, then drops into its tab.
import { ME, RATIO } from "./me.js?v=1";
import { VERT, TERRAIN, FRAG, DESK, atlas, wordField } from "./shader.js?v=25";
import { HEIGHT, SEWV, SEWF, GRAIN } from "./matter.js?v=7";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), seg = (v, a, b) => clamp((v - a) / (b - a)), sm = t => t * t * (3 - 2 * t), lerp = (a, b, k) => a + (b - a) * k;
const IDS = ["home", "projects", "experience", "resume", "interests", "contact"], LAST = IDS.length - 1, BAR = 38, DOCK = 54, FORMED = 2.64; // FORMED: the moment in the last change when the outline of the portrait is complete
// one typeface for every title: [word, font family, softened edges]
const WORDS = [["RICK YE", "BBH Bogle"], ["PROJECTS", "BBH Bogle"], ["EXPERIENCE", "BBH Bogle"], ["RESUME", "BBH Bogle"], ["INTERESTS", "BBH Bogle"], ["CONTACT", "BBH Bogle", 3]];
const WHITE = [.96, .96, .97], BLACK = [.035, .035, .04], INK = [WHITE, WHITE, WHITE, WHITE, WHITE, WHITE];
// the symbols. a: strand, place on the strand, random, layer; b: this one's spot in the word, and whether it stays there; c: its place in the landscape, across and near or far.
// The landscape itself is a sheet you can move: its heights (uHt) are worked out in swell()
const SHAPES = `uniform vec2 uRes,uBox,uMouse,uHn; uniform vec3 uC; uniform vec2 uClip,uPg; uniform float uDpr,uT,uW,uCalm,uHand,uG,uCell,uNr,uUp,uDv,uHm,uScroll,uCo,uTop; uniform vec4 uRp[8];
float h1(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
// The gear train. Wheel 0 and 1 mesh on the left, 2, 3 and 4 on the right, 5 is a smaller one on the same shaft as 2. Everything is cut from solid bar: an outline, pushed back through a thickness
struct Wheel { vec2 P,C; float T,th,k,z0,z1,rp,R0,R1; bool L; };
vec2 tooth(float f){ return f<.13?vec2(mix(-.5,-.27,f/.13),-1.):f<.42?vec2(mix(-.27,-.13,(f-.13)/.29),(f-.13)/.145-1.):f<.58?vec2(mix(-.13,.13,(f-.42)/.16),1.):f<.87?vec2(mix(.13,.27,(f-.58)/.29),1.-(f-.58)/.145):vec2(mix(.27,.5,(f-.87)/.13),-1.); }
Wheel wheel(int g, float grow){ float W=uRes.x, H=uRes.y, t0=uT*.085+uScroll/H*1.25; bool tall=W<H; Wheel w; w.L=g<2; w.C=vec2(0.); w.z1=0.;
  w.k=W*(w.L?(tall?.0270:.0118):(tall?.0300:.0128)); float A=w.L?13.:18.; if(tall) A=w.L?10.:13.; w.P=w.L?vec2(tall?-W*.05:W*.006,H*(tall?.60:.575)):vec2(W*(tall?1.00:.895),H*(tall?.50:.475)); w.T=A; w.th=w.L?-t0*1.30:t0;
  if(g==1||g==3||g==4){ float ph=g==1?-1.25:g==3?2.25:-2.25; w.T=g==1?(tall?8.:9.):g==3?(tall?10.:13.):(tall?8.:10.); float p0=A*(ph-w.th); w.C=w.k*(A+w.T)*vec2(cos(ph),sin(ph)); w.th=ph+3.14159-(3.14159-p0)/w.T; }
  w.z0=-w.k*(tall?6.5:w.L?7.6:8.6)*grow; if(g==5){ w.T=9.; w.z0=0.; w.z1=w.k*6.0*grow; w.k*=.78; } w.rp=w.k*w.T; // z0: its back, z1: its front
  bool few=w.T<11.; w.R0=few?0.:w.rp*(g==2?.74:.60); w.R1=w.rp*(g==2?.115:.165); if(g==5) w.R0=0.; return w; } // five round holes at R0, each R1 across
bool metal(vec2 l, Wheel w){ float n=length(l); if(n>w.rp+w.k*1.5) return false; float a=atan(l.y,l.x)-w.th; if(n>w.rp+w.k*1.5*clamp((cos(w.T*a)-.309)*2.6,-1.,1.)) return false; if(w.R0>1.){ float s=6.28318/5.; a=mod(a+s*.5,s)-s*.5; if(length(n*vec2(cos(a),sin(a))-vec2(w.R0,0.))<w.R1) return false; } return true; }
mat3 stand(bool L){ float ay=(L?-.50:.66)+uMouse.x*uHand*.20+.06*sin(uT*.21), ax=(L?-.66:-.46)-uMouse.y*uHand*.14+.05*sin(uT*.17+1.), a=cos(ax), b=sin(ax), c=cos(ay), d=sin(ay); return mat3(c,0.,d,0.,1.,0.,-d,0.,c)*mat3(1.,0.,0.,0.,a,-b,0.,b,a); } // how the group is turned to you
float far(){ return uRes.x<uRes.y?uRes.x*1.9:uRes.x*.95; }
// is the straight line from p to your eye blocked by any wheel of the group?
bool behind(vec3 p, mat3 M, bool L, float grow, int own){ vec3 e=vec3(0.,0.,far())*M, v=e-p; if(v.z<1.) return false; for(int g=L?0:2; g<(L?2:6); g++){ Wheel w=wheel(g,grow); vec2 o=p.xy-w.C; if(length(o)>w.rp+w.k*12.) continue; for(int i=0;i<4;i++){ float z=mix(w.z1,w.z0,float(i)/3.); if(z<p.z+(g==own?w.k*.55:w.k*.25)) continue; if(metal(o+v.xy*(z-p.z)/v.z,w)) return true; } } return false; }
// the Interests page: one strand, wound into three loose orbits, one through the other, turning slowly in space. t: once round the whole strand
vec3 knot(float t){ float a=t*6.28318, r=1.+.45*cos(2.*a); return vec3(r*cos(3.*a),r*sin(3.*a),sin(2.*a)); }
// the wind tunnel on the Projects page. x runs with the stream, y across it, in units of uS(). Smoke comes in straight, parts round a ball and rolls up behind it, left and right in turn: a vortex street
float uS(){ return uRes.x<uRes.y?uRes.x*1.45:max(uRes.y,uRes.x*.56); }
float along(){ return .5*max(uRes.x,uRes.y)/uS(); }
vec2 ball(){ return vec2(-along()+(uRes.x<uRes.y?.24:mix(.30,.035,smoothstep(.10,.92,uTop/uRes.y))),uRes.x<uRes.y?0.:.03); } // it makes room as the projects come up
vec4 street(vec2 q){ float ph=uT*.080+uScroll/uRes.y*.16, f=fract(ph), id=floor(ph), R=.165, h=0., en=0.; vec2 b=ball(), p=q; float dx=q.x-b.x; p.y=(q.y<0.?-1.:1.)*sqrt(q.y*q.y+R*R*1.35*exp(-dx*dx/(R*R*(dx>0.?9.:2.4))));
  for(int k=6;k>=0;k--){ float g=float(k)+f, sg=mod(float(k)-id,2.)<.5?1.:-1., gr=smoothstep(.0,.95,g), s=.160+.016*min(g,4.); vec2 c=vec2(b.x+R*1.3+g*.36,b.y+sg*(.205+.018*g)), e=p-c; float r2=dot(e,e)/(s*s), a=-sg*gr*(3.7+.6*min(g,3.))*exp(-r2*1.9), co=cos(a), si=sin(a); p=c+vec2(co*e.x-si*e.y,si*e.x+co*e.y); h-=gr*exp(-r2*2.1); en+=gr*exp(-r2*1.5)*(1.-exp(-r2*9.)); }
  return vec4(p,h,min(en,1.)); }
float drift(){ return (uT*.080+uScroll/uRes.y*.16)*.36; }
vec3 lay(vec3 p){ float S=uS(); bool tall=uRes.x<uRes.y; if(tall) p.xy=vec2(p.y,-p.x); p*=S; float ax=(tall?-.50:-.66)-uMouse.y*uHand*.07, ay=uMouse.x*uHand*.09, a=cos(ax), b=sin(ax); p=vec3(p.x,a*p.y+b*p.z*-1.,-(-b*p.y)*-1.+a*p.z); p.yz=vec2(a*p.y/a,p.z); float z=p.z; a=cos(ay); b=sin(ay); p.xz=vec2(a*p.x+b*z,a*z-b*p.x); float ps=1./(1.-p.z/(S*2.3)); return vec3(uRes*vec2(.5,.48)+p.xy*ps,ps); }
vec2 stir(vec2 px, out float g){ g=0.; for(int k=0;k<8;k++){ vec4 h=uRp[k]; if(abs(h.w)<.01) continue; vec2 c=h.xy+(uRes.x<uRes.y?vec2(0.,-1.):vec2(1.,0.))*h.z*uS()*.055, e=px-c; float s=uS()*(.075+.030*h.z)*(abs(h.w)>1.?1.7:1.), r2=dot(e,e)/(s*s), w=exp(-r2)*smoothstep(4.,2.6,h.z), a=sign(h.w)*min(abs(h.w),1.3)*1.5*(1.-exp(-h.z*2.2))*w, co=cos(a), si=sin(a); px=c+vec2(co*e.x-si*e.y,si*e.x+co*e.y); g+=w*exp(-h.z*.8); } return px; }
// the Resume page: sound. Curved wavefronts leave a source beyond the edge of the page and cross it slowly. Nothing travels with them: each symbol only rocks back and forth, and they crowd together where the pressure is high
const float LAM=.300;
float beat(){ return uT*.070+uScroll/uRes.y*.18; }
float loud(float n){ return .80+.20*sin(n*2.1+.7); } // no two waves are equally strong
vec2 wave(float r){ float n=r/LAM-beat(), a=6.28318*n; return vec2(cos(a),sin(a))*mix(loud(floor(n+.5)),loud(floor(n+.5)+(fract(n+.5)<.5?-1.:1.)),abs(fract(n+.5)-.5)); } // pressure, and how far the symbols are pushed
vec3 front(float r, float y, float push, float h){ float th=asin(clamp(y/r,-.985,.985)), R=r-push, S=uS(); bool tall=uRes.x<uRes.y; vec3 p=vec3(-along()-.62+R*cos(th),R*sin(th),h); float ay=(tall?0.:.52)+uMouse.x*uHand*.10, ax=(tall?-.50:.10)-uMouse.y*uHand*.08; if(tall) p.xy=vec2(p.y,-p.x);
  float a=cos(ay), b=sin(ay); p*=S; p.xz=vec2(a*p.x-b*p.z,b*p.x+a*p.z); a=cos(ax); b=sin(ax); p.yz=vec2(a*p.y-b*p.z,b*p.y+a*p.z); float ps=1./(1.-p.z/(S*2.2)); return vec3(uRes*vec2(tall?.5:.47,.5)+p.xy*ps,ps); }
float soft(){ return uHm>4.5?1.:abs(uHm-4.)<.5?.92:.87; } // how strongly the patterns show behind the pages
float aside(float x){ return 1.-.55*uBox.x*smoothstep(uBox.y-112.,uBox.y-80.,x)*smoothstep(uBox.y+44.,uBox.y+4.,x); } // the blades step back behind the upright title
vec2 blow(vec2 px){ vec2 g=vec2(0.); for(int k=0;k<8;k++){ vec4 h=uRp[k]; if(h.w<.01) continue; vec2 e=(px-h.xy)/vec2(1.,.80); float l=length(e), f=l-h.z*(uRes.x<uRes.y?250.:400.), b=h.w*exp(-h.z*1.05)*exp(-f*f/7000.)*smoothstep(0.,50.,l+h.z*160.); g+=b*vec2(1.,cos(f/34.)); } return g; }
`;
const FLOWV = `attribute vec4 a; attribute vec3 b; attribute vec2 c; attribute vec4 d; uniform vec4 uPic; uniform vec2 uDev; ${SHAPES} uniform highp sampler2D uHt; varying float vA,vI,vH;
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
// the front page is one big cloth, seen from a little above, in true perspective: v runs from its far edge (0) to its near edge (1)
float cloth(float x, float v){ float t=uT*.50, a=x*2.5-t*.85+v*1.5, b=x*4.1+t*.62-v*4.6+1.2*sin(v*2.6+t*.35); // a long swell, a second one that crosses it, a slow roll towards you, and some loose folds
  return .5+.5*(.46*sin(a)+.30*sin(b)+.20*sin(v*7.-t*1.25+x*1.3)+.34*(vn(vec2(x*2.1-t*.22,v*2.6+t*.16))*2.-1.)); }
float hand(float x, float v){ float u=clamp((x/1.04*.5+.5)*(uHn.x-1.),0.,uHn.x-1.001), w=clamp(v*(uHn.y-1.),0.,uHn.y-1.001); ivec2 q=ivec2(int(u),int(w)); return mix(mix(texelFetch(uHt,q,0).r,texelFetch(uHt,q+ivec2(1,0),0).r,fract(u)),mix(texelFetch(uHt,q+ivec2(0,1),0).r,texelFetch(uHt,q+ivec2(1,1),0).r,fract(u)),fract(w)); }
float rise(float x, float v){ float gr=clamp(uUp*1.9-abs(x)*.55-(1.-v)*.35,0.,1.), h=hand(x,v); return (cloth(x,v)*(1.-.50*clamp(h,0.,1.))+h)*gr; }
float zz(float v){ return mix(1.70,1.,v); } float floorY(float v){ return uRes.y*(uRes.x<uRes.y?mix(.680,.420,pow(v,1.25)):mix(.715,.400,pow(v,1.25))); }
// from heavy to light: gear, @, #, %, nut, ring, cross, plus, slash, dot
float fade(float x){ float n=floor(clamp(x,0.,.999)*10.); return n<1.?16.:n<2.?12.:n<3.?11.:n<4.?10.:n<5.?17.:n<6.?23.:n<7.?8.:n<8.?22.:n<9.?9.:6.; } // places in the sheet, whose rows count from the bottom
void main(){ float r=a.x, i=a.y, r1=fract(a.z*91.7); vec2 px=vec2(0.);
  float land=0., up=0., dp=.5, lit=0., wt=1., sz=0., here=1.; if(uHm>.5){ // every page after the first has a machine of its own. A symbol always belongs to the same row and place, in the word and in every machine, so nothing has to cross
    float rows=floor(1./uDv+1.5), row=floor(c.y/uDv+.5), s=clamp(c.x/2.04+.5,0.,1.), ci=floor((c.x/2.04+.5)*(uCo-.5)+.25), sc=uScroll/uRes.y, real=step(.5,a.w), W=uRes.x, H=uRes.y; bool tall=W<H;
    if(uHm<1.5){ // PROJECTS: a few thin threads of smoke flow round an orb and roll up behind it. Light runs slowly along each one; BODYV adds the orb and the fainter threads between
      float A=along()+.16, B=tall?.56:.84, y0=((row+.5)/rows*2.-1.)*B, r_=h1(vec2(row,1.7)), u=fract((ci+.5)/uCo+drift()/(2.*A)+r_); vec4 w=street(vec2((u*2.-1.)*A,y0)); vec3 o=lay(vec3(w.xy,w.z*.24)); float g_; px=stir(o.xy,g_);
      float pu=pow(.5+.5*cos(6.28318*(u*1.5-uT*.055+r_*5.)),2.), nr_=clamp((o.z-.78)/.5,0.,1.); wt=clamp(.18+.58*pu+.60*w.w+.3*g_,0.,1.); sz=(tall?5.8:7.8)*clamp(W/1440.,tall?.9:.80,1.35)*o.z*(.72+.42*pu+.16*w.w); land=(.42+.58*pu+1.0*w.w+.3*g_)*mix(.70,1.12,nr_)*smoothstep(0.,.06,u)*smoothstep(1.,.94,u); }
    else if(uHm<2.5){ // EXPERIENCE: the symbols of the word become the sharp edges of a gear train; its faces and sides are laid on by BODYV. Your scroll drives it, your cursor looks round it
      float c0=floor(uCo*.37), a_=floor(rows*(ci<c0-.5?.60:.50)), grow=1.-smoothstep(0.,.42,uG), nc, q; bool L=ci<c0-.5; int g; if(L){ nc=c0; g=row<a_?0:1; q=(row-(g==0?0.:a_))*nc+ci; } else { nc=uCo-c0; float b_=floor(rows*.75); g=row<a_?2:row<b_?3:4; q=(row-(g==2?0.:g==3?a_:b_))*nc+ci-c0; }
      float M=nc*(L?(g==0?a_:rows-a_):g==2?a_:g==3?floor(rows*.75)-a_:rows-floor(rows*.75)); if(g==2&&q<99.){ g=5; M=99.; } else if(g==2){ q-=99.; M-=99.; }
      Wheel w=wheel(g,grow); float pt_=clamp(floor(M*(g==5?1.:.52)/w.T),5.,g==5?11.:16.), No=w.T*pt_, nh=w.R0>1.?floor(min(6.28318*w.R1/11.,M*.14/5.)):0., on=1., z_=w.z1, bri=1.; vec2 l2, n2=vec2(0.);
      if(q<No){ float j=floor(q/pt_); vec2 t2=tooth((q-j*pt_+.5)/pt_); float an=6.28318*(j+t2.x)/w.T+w.th; l2=(w.rp+w.k*1.5*t2.y)*vec2(cos(an),sin(an)); } // the front edge
      else if(q<No+nh*5.){ float z=q-No, j=floor(z/nh), an=6.28318*(z-j*nh)/nh, ho=w.th+j*6.28318/5.; l2=w.R0*vec2(cos(ho),sin(ho))+w.R1*vec2(cos(an),sin(an)); bri=.92; } // the holes
      else { float z=q-No-nh*5., bt=clamp(floor((M-No-nh*5.)/w.T),1.,12.), j=floor(z/bt); on=step(j,w.T-.5); vec2 t2=tooth((z-j*bt+.5)/bt); float an=6.28318*(j+t2.x)/w.T+w.th; l2=(w.rp+w.k*1.5*t2.y)*vec2(cos(an),sin(an)); z_=w.z0; bri=.62; if(g==5) on=0.; } // the back edge, where it shows
      mat3 R=stand(L); vec3 p3=vec3(w.C+l2,z_); if(behind(p3,R,L,grow,g)) on=0.; vec3 v3=R*p3; float ps=1./(1.-v3.z/far()), near=clamp(.5+v3.z/(w.rp*2.4),0.,1.); px=w.P+v3.xy*ps+uMouse*uHand*(L?-10.:-18.);
      wt=bri*(.72+.28*near); sz=(tall?8.2:11.2)*clamp(uRes.x/1440.,tall?.9:.80,1.35)*ps*(bri<.8?.84:1.); land=on*bri*mix(.72,1.10,near); }
    else if(uHm<3.5){ // RESUME: the symbols of the word ride on the crests of the sound, a few close lines to each; BODYV draws the air between them
      float M=uCo*rows, m=ci*rows+row, nl=tall?2.:3., nc=tall?8.:9., per=floor(M/(nl*nc)), q=floor(m/per), n=floor(q/nl), l=q-n*nl, v=(m-q*per+.5*mod(l,2.)+.25)/per*2.-1., t=beat(), R=LAM*(n+1.+fract(t)+(l-(nl-1.)*.5)*(tall?.034:.027)), amp=loud(n+1.-floor(t)), on=step(q,nl*nc-.5);
      float Y=(tall?.5*W:.5*H)/uS()*1.42, y=v*Y; on*=step(abs(y),R*.96); vec3 o=front(R,y,0.,.052*amp); vec2 g_=blow(o.xy); o=front(R,y,0.,.052*amp+g_.y*.05); px=o.xy; float mid=1.-abs(l-(nl-1.)*.5)/((nl+1.)*.5), nr_=clamp((o.z-.62)/.75,0.,1.);
      wt=clamp(.20+.72*mid*amp+.4*g_.x,0.,1.); sz=(tall?6.6:8.6)*clamp(W/1440.,tall?.9:.80,1.35)*o.z*(.62+.44*mid); land=(.22+.84*pow(mid,1.3)*amp*amp+.4*g_.x)*mix(.66,1.10,nr_)*on*smoothstep(LAM*.9,LAM*1.5,R)*smoothstep(1.,.80,abs(v))*(tall?1.:aside(px.x)); }
    else if(uHm<4.5){ // INTERESTS: one long strand and a lot of black. Small symbols run along it in single file, far enough apart to read: heavy and bright where the knot comes towards you, thinning out to dots where it goes away. A click sends a ripple through it
      float m=row*uCo+ci, every=tall?4.:9., N=floor(uCo*rows/every), id=floor(m/every), on=step(mod(m,every),.5)*step(id,N-.5), t=id/N+uT*.0036+sc*.030; vec3 q=knot(t); float ay=.40*sin(uT*.080)+uMouse.x*uHand*.18, ax=.16+.30*sin(uT*.063+1.1)-uMouse.y*uHand*.14, a_=cos(ay), b_=sin(ay); q*=vec3(tall?W*.310:W*.308,tall?H*.275:H*.318,tall?W*.42:H*.30);
      q.xz=vec2(a_*q.x+b_*q.z,a_*q.z-b_*q.x); a_=cos(ax); b_=sin(ax); q.yz=vec2(a_*q.y-b_*q.z,b_*q.y+a_*q.z); float D=(tall?H*1.1:W*1.05), ps=1./(1.-q.z/D), near=clamp(.5+q.z/(tall?W*1.25:H*.98),0.,1.); px=uRes*vec2(.5,.5)+q.xy*ps; vec2 g_=blow(px); px.y+=g_.y*(tall?16.:26.);
      float run=.5+.5*cos(6.28318*(t*4.-uT*.035)); wt=clamp(.03+1.02*near*near*(.55+.45*run)+.06*run+.5*g_.x,0.,1.); sz=(tall?11.:14.5)*clamp(W/1440.,tall?.9:.80,1.35)*mix(.60,1.16,near)+4.*g_.x; land=on*(.10+1.0*pow(near,1.7)*(.55+.45*run)+.6*g_.x); }
    else { // CONTACT: Rick. The symbols of the title pour into his outline and fill it, solid white. Then each one takes on the light of the photo at its place while the photo itself comes up over it
      px=uPic.xy+vec2(d.x,1.-d.y)*uPic.zw; here=smoothstep(r1*.25,.40+r1*.25,uDev.x); wt=mix(.78,d.z,here); sz=uDev.y*uPic.z*mix(1.34,1.04+.34*d.z,here); land=mix(.94,.05+1.0*d.z,here)*d.w*(tall?smoothstep(.84,.66,d.y):smoothstep(1.,.90,d.y)); real=1.; }
    vec2 m=px-(uMouse*.5+.5)*uRes; float l=length(m); lit=uHand*exp(-l*l/16000.); px+=m/max(l,1.)*lit*(uHm>3.5?0.:22.); land=(land+(uHm>3.5?0.:.45)*lit*step(.05,land))*real; }
  else { // the front page
    float rows=floor(1./uDv+1.5), row=floor(c.y/uDv+.5), ci=floor((c.x/2.04+.5)*(uCo-.5)+.25), v=(row*2.+mod(ci,2.))/(rows*2.-1.), x=c.x, A=min(uRes.y*.250,uRes.x*.42), hid=0., z=zz(v); up=rise(x,v);
    px=vec2(uRes.x*(.5+x*.84/z+uMouse.x*uHand*(.5-v)*.030), floorY(v)+up*A);
    for(int k=1;k<7;k++){ float n=v+float(k)*.045; if(n<1.) hid=max(hid,smoothstep(0.,12.,floorY(n)+rise(x*zz(n)/z,n)*A-px.y)); } // a nearer fold hides what lies behind it
    float e_=.035, sx=(rise(x+e_,v)-rise(x-e_,v))/(2.*e_), sv=(rise(x,min(v+e_,1.))-rise(x,max(v-e_,0.)))/(2.*e_); vec3 n=normalize(vec3(-sx*.62,sv*.42,1.)); // which way the cloth faces here, and how much light falls on it
    float li=clamp(dot(n,normalize(vec3(-.62,.30,.60)))*1.25-.18,0.,1.); li=mix(li,1.,.35*clamp(hand(x,v),0.,1.)); wt=clamp(.06+li*.98,0.,1.); dp=v;
    land=step(.5,a.w)*clamp(uUp*1.9-abs(x)*.55-(1.-v)*.35,0.,1.)*(.10+1.0*pow(li,1.45))*mix(.42,1.,smoothstep(0.,.55,v))*smoothstep(1.02,.74,v)*(1.-.96*hid)*smoothstep(1.02,.80,abs(x)); }
  float inside=smoothstep(uBox.x-70.,uBox.x+30.,px.x)*smoothstep(uBox.y+70.,uBox.y-30.,px.x)*smoothstep(uTop+70.,uTop-10.,px.y);
  // the word is written from left to right by one stream: neighbours in the landscape stay neighbours all the way down, and each has a long, soft start and finish
  float q=b.x/.88+.5, late=.60*q+.16*r1+.24*(1.-c.y), k=clamp(uG/.86*2.05-1.05*late,0.,1.), e=k*k*k*(k*(k*6.-15.)+10.);
  vec2 w=uC.xy+b.xy*uC.z, p1=px+vec2((uRes.x*.5-px.x)*.22,-uRes.y*.05), p2=vec2(mix(w.x,uRes.x*.5,.34),w.y+uRes.y*.17); float o=1.-e; px=o*o*o*px+3.*o*o*e*p1+3.*o*e*e*p2+e*e*e*w;
  px+=vec2(cos(uT*.9+q*7.),sin(uT*1.1+q*9.+c.y*3.))*uRes.y*.022*sin(3.14159*e);
  float rest=min(land,1.)*soft()*uW*(uHm>.5&&uHm<2.5?mix(1.,uHm<1.5?.22:.34,inside):1.); vH=max(e,.55+.45*land); vA=mix(rest,.97*uW,smoothstep(.0,.42,e))*mix(1.,b.z,smoothstep(.86,1.,e));
  float su=px.y-uClip.y, sb=uClip.x-px.y, sd=max(su,sb); vA*=1.-smoothstep(-10.,4.,sd)*max(smoothstep(.90,1.,e), abs((su>sb?uPg.x:uPg.y)-uHm)>.5?1.:0.); vI=floor(mod(a.z*32.+floor(uT*.12+i*26.+r)+floor(up*3.),32.)); if(e<.35&&here>.45) vI=fade(1.-wt);
  gl_Position=vec4(px/uRes*2.-1.,0.,1.); float big=uCell*uC.z; gl_PointSize=mix(sz>0.?sz:uHm>.5?(uHm>2.5&&uHm<3.5?mix(8.,14.,dp):uHm>3.5?mix(9.,15.,dp):uHm>1.5&&uHm<2.5?mix(6.,15.,dp):mix(11.5,15.,dp))*clamp(uRes.x/1300.,.86,1.15):mix(7.,15.5,dp)*(.84+.34*wt)*clamp(uRes.x/1300.,.72,1.25),max(big*1.16,5.),e)*uDpr; }`;
// The solid parts that the symbols of the word are too few for: the sides and faces of the gears, and the steel of the plate. d: wheel, part, and where on it
const BODYV = `attribute vec4 a; ${SHAPES} varying float vA,vI,vH;
// from heavy to light: gear, @, #, %, nut, ring, cross, plus, slash, dot
float fade(float x){ float n=floor(clamp(x,0.,.999)*10.); return n<1.?16.:n<2.?12.:n<3.?11.:n<4.?10.:n<5.?17.:n<6.?23.:n<7.?8.:n<8.?22.:n<9.?9.:6.; } // places in the sheet, whose rows count from the bottom
void main(){ gl_Position=vec4(2.,2.,0.,1.); gl_PointSize=1.; vA=0.; vI=6.; vH=.5; float W=uRes.x, H=uRes.y, grow=1.-smoothstep(0.,.42,uG), al=0., wt=0., sz=10.; bool tall=W<H; vec2 px=vec2(0.); int g=int(a.x+.5);
  if(g<6){ if(abs(uHm-2.)>.5||grow<.02) return; Wheel w=wheel(g,grow); mat3 R=stand(w.L); vec3 p,n=vec3(0.,0.,1.); float z=mix(w.z1,w.z0,a.w), li; bool face=false; vec3 lamp=normalize(w.L?vec3(.60,.70,.40):vec3(-.68,.62,.40));
    if(a.y<.5){ float u=a.z*w.T, j=floor(u), f=u-j; if(a.z>1.) return; vec2 t=tooth(f), A_=tooth(clamp(f-.02,0.,1.)), B_=tooth(clamp(f+.02,0.,1.)); float an=6.28318*(j+t.x)/w.T+w.th, a1=6.28318*(j+A_.x)/w.T+w.th, a2=6.28318*(j+B_.x)/w.T+w.th; p=vec3(w.C+(w.rp+w.k*1.5*t.y)*vec2(cos(an),sin(an)),z); vec2 e=(w.rp+w.k*1.5*B_.y)*vec2(cos(a2),sin(a2))-(w.rp+w.k*1.5*A_.y)*vec2(cos(a1),sin(a1)); n=vec3(normalize(vec2(e.y,-e.x)+1e-5),0.); } // the side
    else if(a.y<1.5){ if(w.R0<1.) return; float h=floor(a.z), ho=w.th+h*6.28318/5., an=fract(a.z)*6.28318; vec2 c=vec2(cos(an),sin(an)); p=vec3(w.C+w.R0*vec2(cos(ho),sin(ho))+w.R1*c,z); n=vec3(-c,0.); } // the inside of a hole
    else { float rr=(w.rp-w.k*1.5)*a.w, an=a.z*6.28318+w.th; face=true; vec2 l=rr*vec2(cos(an),sin(an)); p=vec3(w.C+l,w.z1); if(!metal(l*1.0,w)) return; } // the front face
    vec3 e=vec3(0.,0.,far())*R-p; if(dot(e,n)<0.) return; if(behind(p,R,w.L,grow,g)) return; vec3 v=R*p, nn=R*n; float ps=1./(1.-v.z/far()), near=clamp(.5+v.z/(w.rp*2.4),0.,1.); li=max(dot(nn,lamp),0.);
    px=w.P+v.xy*ps+uMouse*uHand*(w.L?-10.:-18.); sz=(tall?8.:10.4)*clamp(W/1440.,tall?.9:.80,1.35)*ps;
    if(face){ float q=atan(p.y-w.C.y,p.x-w.C.x), sw=pow(abs(cos(q-(w.L?.95:2.2))),7.); wt=.10+.44*sw; al=(.13+.50*sw)*mix(.6,1.1,near); sz*=.80; } // turned steel: the light fans out across it
    else { li=.05+.95*pow(li,1.1); wt=.06+.90*li; al=(.13+.95*li)*mix(1.,.55,a.w)*mix(.62,1.10,near); if(a.y>.5) al*=.8; }
    al*=smoothstep(.02,.5,grow); al*=mix(1.,.20,smoothstep(uBox.x-46.,uBox.x+20.,px.x)*smoothstep(uBox.y+46.,uBox.y-20.,px.x)*smoothstep(uTop+70.,uTop-10.,px.y)); }
  else if(g==8){ if(abs(uHm-1.)>.5) return; float A=along()+.16, r=h1(vec2(a.z*77.,a.y)), u=fract(a.w+drift()/(2.*A)+r); vec2 q=vec2((u*2.-1.)*A,a.z*(tall?.56:.84)); vec4 w=street(q); vec3 o=lay(vec3(w.xy,w.z*.24)); float g_; px=stir(o.xy,g_); // the smoke: many thin threads
    float pu=.5+.5*cos(6.28318*(u*2.2-uT*.085+r*3.)), nr_=clamp((o.z-.78)/.5,0.,1.); wt=.08+.24*pu+.66*w.w+.3*g_; al=(.20+.26*pu*pu+1.35*w.w+.3*g_)*mix(.70,1.12,nr_)*smoothstep(0.,.05,u)*smoothstep(1.,.95,u)*(1.-smoothstep(0.,.5,uG)); sz=(tall?4.8:6.0)*clamp(W/1440.,tall?.9:.80,1.35)*o.z*(1.+.22*w.w);
    al*=mix(1.,.20,smoothstep(uBox.x-60.,uBox.x+20.,px.x)*smoothstep(uBox.y+60.,uBox.y-20.,px.x)*smoothstep(uTop+70.,uTop-10.,px.y)); }
  else if(g==9){ if(abs(uHm-1.)>.5) return; float z=1.-2.*a.w, t=a.z*6.28318+uT*.16, k=sqrt(max(1.-z*z,0.)); vec3 n=vec3(k*cos(t),z,k*sin(t)); float S=uS(), ps; vec3 c=lay(vec3(ball(),.02)); if(n.z<.02) return; px=c.xy+n.xy*S*.142*c.z; float li=max(dot(n,normalize(vec3(-.35,.72,.60))),0.); wt=.08+.92*li; al=(.07+1.05*pow(li,1.3))*(1.-smoothstep(0.,.5,uG)); sz=(tall?7.6:9.8)*clamp(W/1440.,tall?.9:.80,1.35)*(.75+.25*n.z); } // the ball
  else if(g==10){ if(abs(uHm-3.)>.5) return; float S=uS(), Y=(tall?.5*W:.5*H)/S*1.42, r=LAM*.6+a.z*(2.*along()+.95-LAM*.6), y=a.w*Y; if(abs(y)>r*.96) return; vec2 w=wave(r); vec3 o=front(r,y,.034*w.y,.052*w.x); vec2 b=blow(o.xy); o=front(r,y,.034*w.y-.012*b.y,.052*w.x+.05*b.y); px=o.xy; // the air
    float p=.5+.5*w.x, nr_=clamp((o.z-.62)/.75,0.,1.); wt=.10+.62*p*p+.35*b.x; al=(.13+.26*p+.62*pow(p,3.)+.45*b.x)*mix(.66,1.12,nr_)*smoothstep(LAM*.6,LAM*1.3,r)*smoothstep(1.,.80,abs(a.w))*(1.-smoothstep(0.,.5,uG))*(tall?1.:aside(px.x)); sz=(tall?5.6:7.6)*clamp(W/1440.,tall?.9:.80,1.35)*o.z*(.76+.44*p); }
  float su=px.y-uClip.y, sb=uClip.x-px.y, sd=max(su,sb); al*=1.-smoothstep(-10.,4.,sd)*step(.5,abs((su>sb?uPg.x:uPg.y)-uHm)); vA=clamp(al,0.,1.)*soft()*uW; vI=fade(1.-clamp(wt,0.,1.)); vH=.50+.45*clamp(al,0.,1.); gl_Position=vec4(px/uRes*2.-1.,0.,1.); gl_PointSize=sz*uDpr; }`;
const FLOWF = `precision highp float; uniform sampler2D uGly; varying float vA,vI,vH; void main(){ if(vA<.004) discard; vec2 l=vec2(gl_PointCoord.x,1.-gl_PointCoord.y); float g=texture2D(uGly,(vec2(mod(vI,8.),floor(vI/8.))+l*.96+.02)/vec2(8.,4.)).r; gl_FragColor=vec4(mix(vec3(.42,.42,.44),vec3(.97),vH*vH),g*vA); }`;

const beat = (t, n) => Math.sin(t * Math.PI * 2 / n) * Math.sin(Math.PI * t / n); // one slow push up and one down, so a single thick swell goes out and the surface ends level
class Painter {
  constructor(cv) {
    this.cv = cv; this.low = matchMedia("(pointer: coarse)").matches; const g = this.g = cv.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
    if (!g || !(g.getExtension("EXT_color_buffer_float") || g.getExtension("EXT_color_buffer_half_float"))) throw new Error("WebGL2 not available");
    // the graphics card gets its programs without anyone waiting for them: first the two the login screen needs, then the rest while you read it
    this.par = g.getExtension("KHR_parallel_shader_compile"); this.hx = {}; this.pDesk = this.prog(VERT, DESK);
    this.rest = () => { this.rest = null; this.pTer = this.prog(VERT, TERRAIN); this.pFlow = this.prog(FLOWV, FLOWF); this.pBody = this.prog(BODYV, FLOWF); this.pMain = this.prog(VERT, FRAG); }; setTimeout(() => this.rest && this.rest(), 60);
    this.vq = g.createVertexArray(); g.bindVertexArray(this.vq); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    const nr = this.low ? 6 : 11, ni = this.low ? 60 : 96, nl = 4, a = new Float32Array(nr * ni * nl * 4); for (let r = 0, k = 0; r < nr; r++) for (let i = 0; i < ni; i++) for (let l = 0; l < nl; l++, k++) a.set([r, (i + l / nl * .9) / ni, Math.random(), l], k * 4);
    this.nr = nr; this.nf = nr * ni * nl; this.vf = g.createVertexArray(); g.bindVertexArray(this.vf); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, a, g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0);
    const rows = this.rows = this.low ? 11 : 16, cols = Math.floor(nr * ni * (nl - 1) / rows), c = new Float32Array(this.nf * 2); for (let k = 0, q = 0; k < this.nf; k++) if (a[k * 4 + 3]) { const m = (q * 37) % (rows * cols), y = Math.floor(m / cols), x = m % cols; q++; c.set([((x + (y % 2) * .5) / (cols - .5) * 2 - 1) * 1.02, y / (rows - 1)], k * 2); } else c.set([(Math.random() * 2 - 1) * .8, Math.floor(Math.random() * rows) / (rows - 1)], k * 2); // where each symbol sits in the landscape: across, and near or far
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, c, g.STATIC_DRAW); g.enableVertexAttribArray(2); g.vertexAttribPointer(2, 2, g.FLOAT, false, 0, 0); this.up = 0; this.cpos = c;
    { const nx = this.low ? 56 : 104, n = nx * rows; this.hg = { nx, ny: rows, h: new Float32Array(n), v: new Float32Array(n), pull: new Float32Array(n), to: new Float32Array(n), tex: this.tex(), hit: null }; g.texImage2D(g.TEXTURE_2D, 0, g.R32F, nx, rows, 0, g.RED, g.FLOAT, this.hg.h); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.NEAREST); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.NEAREST); }
    this.vbd = g.createVertexArray(); this.bodyB = g.createBuffer(); g.bindVertexArray(this.vbd); g.bindBuffer(g.ARRAY_BUFFER, this.bodyB); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0); this.sgn = 1; this.top = 1e5;
    this.rip = new Float32Array(32); this.ripAt = 0; this.balls = new Float32Array(20); this.bend = new Float32Array(20);
    this.gly = this.tex(); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, atlas(this.low ? 48 : 64)); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    this.ter = this.tex(); this.fb = g.createFramebuffer(); this.scale = 1; this.slow = 0; this.t = 0; this.shk = 0; this.sink = 0; this.sinkV = 0; this.pull = 0; this.hits = []; this.hand = 0; this.handT = 0; this.bump = 0; this.m = [0, 0]; this.mt = [0, 0]; this.words = []; this.fl = 1; this.box = [0, 0];
    cv.addEventListener("webglcontextlost", e => { e.preventDefault(); this.fail(); });
    this.resize();
  }
  prog(v, f) {
    const g = this.g, p = g.createProgram(), sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); g.attachShader(p, o); return o; };
    const o = { p, u: null, sh: [sh(g.VERTEX_SHADER, "#version 300 es\n#define attribute in\n#define varying out\n#define texture2D texture\n" + v), sh(g.FRAGMENT_SHADER, "#version 300 es\n#define varying in\n#define texture2D texture\n#define gl_FragColor oCol\n" + f.replace(/^\s*precision highp float;/, "precision highp float; out vec4 oCol;"))] };
    g.bindAttribLocation(p, 0, "position"); g.bindAttribLocation(p, 0, "a"); g.bindAttribLocation(p, 1, "b"); g.bindAttribLocation(p, 2, "c"); g.bindAttribLocation(p, 3, "d"); g.linkProgram(p); return o;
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
    if (this.set) return true; if (this.dead) return false; if (this.rest) this.rest(); if (![this.pTer, this.pFlow, this.pBody, this.pMain].every(o => this.ok(o, now))) return false; const g = this.g;
    return this.set = true;
  }
  tex() { const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; }
  word(i) { const g = this.g, [txt, font, soft] = WORDS[i], f = wordField(txt, `"${font}"`, soft || 0, i ? "PROJECTS" : ""); f.tex = this.tex(); g.pixelStorei(g.UNPACK_ALIGNMENT, 4); g.texImage2D(g.TEXTURE_2D, 0, g.R16F, f.W, f.H, 0, g.RED, g.FLOAT, f.d); this.spots(f); this.sew(f); if (!this.grain) this.outline(); delete f.d; this.words[i] = f; }
  // the word as a mosaic on an even grid inside the letters. Symbols from the left of the landscape go to the left of the word, near ones to the foot of the letters and far ones to the top, so nothing has to cross.
  // b: x, y, and 1 for the symbol that stays in a square that several arrive at
  spots(f) {
    const { d, W, H } = f, n = this.nf, g = this.g, max = this.low ? 690 : 890; let a = 0; for (let k = 0; k < d.length; k++) if (d[k] < 0) a++; const at = (x, y) => d[Math.min(H - 1, Math.max(0, Math.round(y))) * W + Math.min(W - 1, Math.max(0, Math.round(x)))];
    let c = Math.sqrt(a / max), o, tot; for (;; c *= 1.025) { o = []; tot = 0; for (let x = c / 2; x < W; x += c) { const col = []; for (let y = c / 2; y < H; y += c) if (at(x, y) * W < c * .26) col.push([x / W - .5, (y - H / 2) / W]); if (col.length) o.push(col); tot += col.length; } if (tot <= max) break; }
    const C = this.cpos, sx = k => C[k * 2] / lerp(1.62, 1, C[k * 2 + 1]); this.ord ||= Array.from({ length: n }, (_, k) => k).sort((p, q) => sx(p) - sx(q));
    const b = new Float32Array(n * 3); let done = 0; for (const col of o) { const part = this.ord.slice(Math.floor(n * done / tot), Math.floor(n * (done + col.length) / tot)).sort((p, q) => C[q * 2 + 1] - C[p * 2 + 1]); done += col.length; let last = -1; part.forEach((k, i) => { const t = Math.floor(i * col.length / part.length); b.set([col[t][0], col[t][1], t === last ? 0 : 1], k * 3); last = t; }); }
    f.vb = g.createBuffer(); f.cell = c / W; g.bindVertexArray(null); g.bindBuffer(g.ARRAY_BUFFER, f.vb); g.bufferData(g.ARRAY_BUFFER, b, g.STATIC_DRAW);
  }
  // his outline, filled by the same symbols in the same order as a word, so that the left of CONTACT goes to his left and the top of the letters to his hair. x, y from the top left of the photo, its light there, and 1 for the one symbol that stays in a place
  outline() {
    const g = this.g, [c, nx, ny, bits, lum] = ME[this.low ? 1 : 0], un = q => Uint8Array.from(atob(q), z => z.charCodeAt(0)), B = un(bits), L = un(lum), W = RATIO[0], H = RATIO[1], pts = [], n = this.nf, C = this.cpos; this.grain = c;
    for (let y = 0, k = 0; y < ny; y++) for (let x = 0; x < nx; x++, k++) if (B[k >> 3] >> (7 - k % 8) & 1) pts.push([(x + .25 + .5 * (y % 2)) * c, (y + .5) * .866 * c * W / H, L[pts.length] / 255]);
    pts.sort((p, q) => p[0] - q[0]); const o = new Float32Array(n * 4), w = this.low ? 40 : 76, m = Math.ceil(pts.length / w); // in upright strips, each from top to bottom
    for (let s = 0; s < w; s++) { const col = pts.slice(s * m, s * m + m).sort((p, q) => p[1] - q[1]); if (!col.length) break; const ids = this.ord.slice(Math.floor(n * s * m / pts.length), Math.floor(n * Math.min(pts.length, s * m + m) / pts.length)).sort((p, q) => C[q * 2 + 1] - C[p * 2 + 1]); let last = -1; ids.forEach((k, i) => { const t = Math.floor(i * col.length / ids.length); o.set([...col[t], t === last ? 0 : 1], k * 4); last = t; }); }
    g.bindVertexArray(this.vf); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, o, g.STATIC_DRAW); g.enableVertexAttribArray(3); g.vertexAttribPointer(3, 4, g.FLOAT, false, 0, 0); g.bindVertexArray(null);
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
  // the lattice that the sides, faces and the plate are made of, spaced for the size of the screen
  lattice() {
    const W = this.w, H = this.h, tall = W < H, o = [], gap = (tall ? 9.5 : 11.2) * clamp(W / 1440, tall ? .9 : .8, 1.35), k0 = W * (tall ? .0270 : .0118), k2 = W * (tall ? .0300 : .0128), T = tall ? [10, 8, 13, 10, 8, 9] : [13, 9, 18, 13, 10, 9];
    T.forEach((n, w) => { const k = (w < 2 ? k0 : k2) * (w === 5 ? .78 : 1), rp = k * n, thick = w === 5 ? k2 * 6 : k * (tall ? 6.5 : w < 2 ? 7.6 : 8.6), nl = Math.max(2, Math.round(thick / gap * .92));
      const per = 2 * Math.hypot(3 * k, .14 * 6.28 * k) + .72 * 6.28 * k, pt = Math.max(6, Math.round(per / gap * 1.05)); for (let l = 1; l <= nl; l++) for (let j = 0; j < n; j++) for (let i = 0; i < pt; i++) o.push(w, 0, (j + (i + .5 * (l % 2) + .25) / pt) / n, l / (nl + .35)); // sides
      const R1 = rp * (w === 2 ? .115 : .165); if (n >= 11) for (let h = 0; h < 5; h++) { const m = Math.max(8, Math.round(6.28 * R1 / gap)); for (let l = 1; l <= nl; l++) for (let i = 0; i < m; i++) o.push(w, 1, h + (i + .5 * (l % 2)) / m * .999, l / (nl + .35)); } // holes
      const rr = rp - 1.5 * k, nr = Math.floor(rr / (gap * 1.15)); for (let q = 1; q < nr; q++) { const r = q / nr, m = Math.max(6, Math.round(6.28 * r * rr / (gap * 1.15))); for (let i = 0; i < m; i++) o.push(w, 2, i / m, r); } }); // face
    const at = { 2: [0, o.length / 4] }, mark = (k, f) => { const b = o.length / 4; f(); at[k] = [b, o.length / 4 - b]; };
    mark(1, () => { const L = tall ? 11 : 32, P = tall ? 150 : 360; for (let l = 0; l < L; l++) for (let i = 0; i < P; i++) o.push(8, l, (l + .5) / L * 2 - 1, i / P); const n = tall ? 420 : 1100; for (let i = 0; i < n; i++) o.push(9, 0, i * .61803 % 1, (i + .5) / n); }); // the fainter threads, and the orb
    mark(3, () => { const S = tall ? W * 1.45 : Math.max(H, W * .56), lr = Math.max(W, H) + (.95 - .258) * S, ly = Math.min(W, H) * 1.42, g3 = gap * (tall ? 1.35 : 1.42), nr = Math.round(lr / g3), ny = Math.round(ly / g3); for (let i = 0; i < nr; i++) for (let j = 0; j < ny; j++) o.push(10, 0, (i + .5) / nr, (j + .5 * (i % 2) + .25) / ny * 2 - 1); }); // the air on the Resume page
    this.at = at;
    const g = this.g; g.bindBuffer(g.ARRAY_BUFFER, this.bodyB); g.bufferData(g.ARRAY_BUFFER, new Float32Array(o), g.STATIC_DRAW); this.nb = o.length / 4;
  }
  ripple(x, y, a) { const k = this.ripAt++ % 8 * 4; this.rip.set([x, this.h - y, 0, a], k); }
  swell(dt) {
    const G = this.hg, { nx, ny, h, v, pull, to } = G, W = this.w, H = this.h, A = Math.min(H * .250, W * .42), tall = W < H, px = (this.m[0] * .5 + .5) * W, py = (this.m[1] * .5 + .5) * H, on = this.hand; let busy = on > .02 || G.hit;
    if (busy) for (let j = 0; j < ny; j++) {
      const f = j / (ny - 1), z = lerp(1.70, 1, f), fy = H * (tall ? lerp(.680, .420, Math.pow(f, 1.25)) : lerp(.715, .400, Math.pow(f, 1.25))), over = (py - fy) / A, near = over > 0 ? 1 : clamp(1 + (py - fy) / (H * .15)), row = Math.exp(-Math.pow((f - .74) / .40, 2)) * near * on, t = clamp(over, -.20, 1.04);
      for (let i = 0; i < nx; i++) { const x = W * (.5 + (i / (nx - 1) * 2 - 1) * 1.04 * .84 / z), g = (x - px) / (W * .088), k = j * nx + i; pull[k] = row * Math.exp(-g * g); to[k] = t; if (G.hit) { const u = (x - G.hit[0]) / (W * .05), q = u * u + Math.pow((f - .8) / .3, 2); v[k] += G.hit[2] * (1 - q * .9) * Math.exp(-q * .8); } }
    } else pull.fill(0);
    G.hit = null; const n = Math.max(1, Math.min(4, Math.ceil(dt * 110))), s = dt / n;
    for (let c = 0; c < n; c++) { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * nx + i, y = h[k], l = i ? h[k - 1] : y, r = i < nx - 1 ? h[k + 1] : y, u = j ? h[k - nx] : y, d = j < ny - 1 ? h[k + nx] : y, w = pull[k]; v[k] += (150 * (l + r - 2 * y) + 19 * (u + d - 2 * y) - 1.1 * y - v[k] * (.62 + 8 * w) + 52 * w * (to[k] - y)) * s; } for (let k = 0; k < h.length; k++) h[k] += v[k] * s; }
    const g = this.g; g.activeTexture(g.TEXTURE8); g.bindTexture(g.TEXTURE_2D, G.tex); g.pixelStorei(g.UNPACK_ALIGNMENT, 4); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, nx, ny, g.RED, g.FLOAT, h); g.activeTexture(g.TEXTURE0);
  }
  // something heavy lands: a ripple runs out through the terrain and the page gives a little
  hit(x, y, a) { this.hits.push({ x, y, a: a * .10, age: 0 }); this.shk = Math.max(this.shk, a * 1.5); }
  frame(dt, P) {
    if (this.dead) return; if (this.due) { this.due = false; this.resize(); } const g = this.g, k = 1 - Math.exp(-dt * (P.act === 2 ? 20 : 7)), H = this.h; this.t += dt; this.m = this.m.map((v, i) => lerp(v, this.mt[i], k)); this.hand = lerp(this.hand, this.handT, 1 - Math.exp(-dt * 6)); this.bump = lerp(this.bump, P.act === 3 ? this.handT : 0, 1 - Math.exp(-dt * 5)); this.up = P.wan && !P.hm ? Math.min(1, this.up + dt / 1.9) : this.up; if (P.wan && !P.hm && dt > 0) this.swell(dt);
    for (let k = 2; k < 32; k += 4) { this.rip[k] += dt; if (this.rip[k] > 4) this.rip[k + 1] = 0; } this.hits.forEach(h => h.age += dt); this.hits = this.hits.filter(h => h.age < 2.6).slice(-2); this.shk *= Math.exp(-dt * 13); { const n = Math.max(1, Math.ceil(dt * 200)), q = dt / n; for (let i = 0; i < n; i++) { this.sinkV += (-420 * this.sink - 24 * this.sinkV) * q; this.sink += this.sinkV * q; } } // the page itself goes down a little under a heavy landing and comes back up
    const hv = i => { const h = this.hits[i]; return h ? [h.x, H - h.y, h.age, h.a] : [0, 0, 9, 0]; }, rs = () => (Math.random() - .5) * this.shk;
    const set = (p, o) => { this.ok(p, true); g.useProgram(p.p); for (const n in o) { const l = p.u[n], v = o[n]; if (!l) continue; if (typeof v === "number") g.uniform1f(l, v); else if (v.int !== undefined) g.uniform1i(l, v.int); else if (v.four) g.uniform4fv(l, v.four); else g["uniform" + v.length + "fv"](l, v); } }, bind = (u, t) => { g.activeTexture(g.TEXTURE0 + u); g.bindTexture(g.TEXTURE_2D, t); };
    const q2 = v => Math.round(v * this.dpr / 2) * 2 / this.dpr, clip = P.clip ? P.clip.map(q2) : [-1e5, 1e5]; this.fl = Math.min(1, this.fl + dt / .6);
    const base = { uClip: clip, uPg: P.pg || [P.A, P.B], uRes: [this.w, H], uMouse: this.m, uT: this.t, uScroll: P.scroll, uDpr: this.dpr, uCalm: P.calm, uHand: this.hand, uTop: this.top, uBox: this.box }; g.disable(g.BLEND); g.bindVertexArray(this.vq);
    if (0) { g.bindFramebuffer(g.FRAMEBUFFER, this.fb); g.viewport(0, 0, this.tw, this.th); set(this.pTer, { ...base, uBump: this.bump, uHitA: hv(0), uHitB: hv(1) }); g.drawArrays(g.TRIANGLES, 0, 3); g.bindFramebuffer(g.FRAMEBUFFER, null); }
    const zip = P.zip || [H - BAR - 44 * clamp(H / 900, .68, 1.2) * clamp(innerWidth / 1000, .52, 1), 0, 0, 1]; // closed, with the slider up at the collar
    const a = this.words[P.wa] || this.words[1] || this.words[0], b = this.words[P.wb] || a; if (a) { bind(0, a.tex); bind(1, b.tex); } bind(2, this.gly);
    const pc = [this.w / 2, H - this.cy, P.S], see = [P.A, P.B, ...(P.clip ? P.pg : [])], M = P.mat || {}; // the height of the liquid (2) and of the padding (4), when either is on screen
    bind(3, this.ter); g.viewport(0, 0, this.cv.width, this.cv.height);
    set(this.pMain, { ...base, uM: P.m, uE: P.e, uTitle: a ? P.title : 0, uFlat: P.flat, uEmerge: 1, uLit: 1, uA: { int: P.A }, uB: { int: P.B }, uWA: { int: 0 }, uWB: { int: 1 }, uGly: { int: 2 }, uTer: { int: 3 }, uH2: { int: 4 }, uH4: { int: 5 }, uH3: { int: 6 }, uLea: { int: 7 }, uShake: [rs(), rs() + this.sink], uC: [this.w / 2, H - this.cy, P.S], uInk: P.ink, uG: P.gather, uSame: P.same, uMet: P.met || 0, uZip: zip, uCoat: P.coat ? 1 : 0, uCover: P.A === 4 && !P.print ? M.pad || 0 : 0, uPull: this.pull, uDim: P.dim === undefined ? 1 : P.dim, uRev: P.rev === undefined ? 1 : P.rev }); g.drawArrays(g.TRIANGLES, 0, 3);
    if (P.flow > .003 && a && P.wan) { g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA); 
      const fu = { ...base, uGly: { int: 2 }, uHt: { int: 8 }, uHn: [this.hg.nx, this.hg.ny], uW: P.flow * this.fl, uHm: P.hm || 0, uPic: this.pic || [0, 0, 1, 1], uDev: [this.dev === undefined ? -1 : this.dev, this.grain], "uRp[0]": { four: this.rip }, uCo: Math.floor(this.nf / 4 * 3 / this.rows), uUp: this.up * (P.rise === undefined ? 1 : P.rise), uDv: 1 / (this.rows - 1), uG: P.swarm, uC: [this.w / 2, H - this.cy - (P.low || 0), P.S], uCell: a.cell, uNr: this.nr };
if (P.hm > 0 && P.hm < 4 && P.swarm < .55) { const key = this.w + "x" + this.h; if (this.bk !== key) { this.bk = key; this.lattice(); } const q = this.at[P.hm]; g.bindVertexArray(this.vbd); set(this.pBody, fu); g.drawArrays(g.POINTS, q[0], q[1]); }
      g.bindVertexArray(this.vf); g.bindBuffer(g.ARRAY_BUFFER, a.vb); g.enableVertexAttribArray(1); g.vertexAttribPointer(1, 3, g.FLOAT, false, 0, 0); bind(8, this.hg.tex); set(this.pFlow, fu); g.drawArrays(g.POINTS, 0, this.nf); }
    if (dt > .026 && dt < .2) this.slow++; else this.slow = Math.max(0, this.slow - .5); if (this.slow > 45 && this.scale > .5) { this.scale *= .82; this.slow = 0; this.due = true; } // keep it smooth: a notch less detail from the next frame on, if frames run long
  }
  desk() { // drawn once, and again only when the screen changes size or comes back
    if (this.dead || !this.ok(this.pDesk)) return; const D = this.D ||= { fresh: true }, g = this.g, p = this.pDesk; if (!D.fresh) return; D.fresh = false;
    g.disable(g.BLEND); g.bindVertexArray(this.vq); g.viewport(0, 0, this.cv.width, this.cv.height); g.useProgram(p.p); g.uniform2f(p.u.uRes, this.w, this.h); g.uniform1f(p.u.uDpr, this.dpr); g.drawArrays(g.TRIANGLES, 0, 3);
  }
}

// ---------- setting up ----------
const still = matchMedia("(prefers-reduced-motion: reduce)").matches, cv = $("#world"); let pt = null;
if (!still) try { pt = new Painter(cv); } catch (e) { console.warn("Plain backgrounds:", e.message); }
root.classList.add(pt ? "worlds" : "flat");
if (pt) run();

function run() {
  const fly = $("#fly"), ft = $("#fly text"), tabs = $$("#apps a"), h2 = $("#h-home"), S = () => window.SFX || {}, inapp = () => root.classList.contains("inapp") && !document.hidden;
  let gaps = [], tops = [], vh = 1, ends = 3; // ends: how far down the last change the photo on Contact is finished: when the bottom of the Send button comes up over the taskbar, or at the latest when the page has arrived (on a phone the button is further down than that)
  const measure = () => { if (!inapp()) return; vh = innerHeight; gaps = $$(".chap-in").map(g => { const r = g.getBoundingClientRect(); return { y: r.top + scrollY, h: r.height }; }); seat(); tops = IDS.map((id, i) => i ? gaps[i - 1].y + gaps[i - 1].h - BAR - (id === "contact" || (id === "interests" && innerWidth > 1000) ? 0 : Math.min(54, vh * .05)) : 0); const s = $("#contact .cxs button").getBoundingClientRect(), y0 = gaps[LAST - 1].y; ends = Math.max(2.3, Math.min(s.bottom + scrollY - (innerHeight - DOCK) - y0, tops[LAST] - y0) / vh + 1); };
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
  const tone = i => INK[i][0] > .5, rest = i => ({ A: i, B: i, m: 0, e: 0, scroll: scrollY, calm: 1, title: 0, flat: 0, S: pt.S, wa: i || 1, wb: i || 1, ink: INK[i], mat: null, hm: i, flow: i === LAST ? 0 : 1, wan: i === LAST ? 0 : 1, swarm: 0, gather: 0, same: 0, act: i, fi: null, fk: 0, met: 0 });
  // hop: a tab was clicked, so this is a jump straight from one title to another and not the ground between two pages
  // One material runs through the whole site: the symbols. Each page has its own machine made of them (see FLOWV): hills, threads, springs, a scanned sheet, rings, a sunflower.
  // Scrolling on, the symbols of one machine come together as the next title, set solid, come apart again and build the next machine. A jump from a tab is quieter: the light goes down, and comes up on the next title
  const quiet = (i, j, hop) => !!hop;
  function part(P, j, w) { if (w < 2.2 || !j) return; P.wan = 1; if (j === LAST) { P.hm = j; P.flow = seg(w, 2.28, 2.36); P.swarm = 1 - seg(w, 2.32, FORMED); P.title = 1 - sm(seg(w, 2.30, 2.44)); return; } P.hm = j; P.flow = seg(w, 2.28, 2.40); P.swarm = 1 - seg(w, 2.43, 2.8); P.title = 1 - sm(seg(w, 2.30, 2.50)); } // what becomes of a title once it has been read
  // ---------- the portrait on Contact: an outline made of symbols that turns into the photo ----------
  // The photo sits in #pin, which the browser itself holds still on the screen until the page has come up to it (position: sticky). So the outline and the photo are always in the same place, however you scroll.
  // The order never changes: the symbols finish the outline, then it dissolves into the photo. Going back, the photo dissolves into the outline first, and only then do the symbols leave.
  const fig = $("#contact .cxp"), photo = $("img", fig), pin = document.createElement("div"), card = document.createElement("figure"); let pic = 0, shownPic = -1;
  pin.id = "pin"; card.className = "cxp"; card.append(photo); pin.append(card); fig.classList.add("hollow"); $("#contact .body").before(pin);
  function seat() { const r = fig.getBoundingClientRect(), b = $("#contact .body").getBoundingClientRect(); Object.assign(card.style, { left: r.left - b.left + "px", top: r.top - b.top + "px", width: r.width + "px", height: r.height + "px" }); } // where the page keeps a place for it
  function portrait(P, dt) { // pic: 0 symbols only, 1 the photo only
    const J = jump && jump.j === LAST, g = g0 === LAST - 1 && !jump, w = J ? jump.w : g ? w0 : 2.8, near = J || g || cur === LAST, done = near && w >= FORMED;
    if (cur >= 2 && photo.loading !== "eager") photo.loading = "eager";
    if (!near || w < 2.28) pic = 0; else if (!live) pic = done ? 1 : 0; else if (!done) pic = Math.max(0, pic - dt / .28); else if (photo.complete) pic = Math.min(1, Math.max(pic + dt / .55, Math.min(pic + dt / .18, seg(w, FORMED, 2.78)))); // by itself in half a second, sooner if you scroll on, so that it is done by the time the Send button is there
    if (near && w >= 2.25) { if (pic < 1) { const b = photo.getBoundingClientRect(), s = Math.min(b.width / RATIO[0], b.height / RATIO[1]), W = s * RATIO[0]; pt.pic = [b.left + (b.width - W) / 2, pt.h - b.bottom, W, s * RATIO[1]]; } pt.dev = pic; P.wan = 1; P.hm = LAST; if (!J && !g) { P.flow = 1; P.swarm = 0; } P.flow *= 1 - sm(seg(pic, .5, 1)); }
    if (shownPic !== pic) { shownPic = pic; card.style.opacity = sm(seg(pic, .04, .72)).toFixed(3); }
  }
  function dim(P, i, j, w) {
    const b = w >= .5, k = b ? j : i; P.A = P.B = k; P.m = 0; P.flat = 1; P.act = k; P.wa = P.wb = b ? j || 1 : i || 1; P.hm = k; P.wan = b && j ? 0 : 1; P.flow = !b ? 1 - seg(w, 0, .4) : j ? 0 : seg(w, .6, 1.5); P.calm = b ? seg(w, 2.28, 2.8) : 1;
    P.dim = b ? 1 : 1 - sm(seg(w, .04, .46)); P.rev = b ? sm(seg(w, .5, 1.06)) : 1; if (b && j) { P.title = 1; part(P, j, w); }
  }
  function change(P, i, j, w, hop) {
    if (quiet(i, j, hop)) return dim(P, i, j, w);
    P.A = P.B = w < 1.5 ? i : j; P.wa = P.wb = j; P.m = 0; P.flat = 1; P.title = seg(w, .93, 1.04); P.ink = WHITE; P.act = w < 1.55 ? i : j; P.calm = w < 1.5 ? 1 - seg(w, .25, .8) : seg(w, 2.28, 2.8);
    P.wan = w < 1.3 ? 1 : 0; P.hm = i; P.flow = P.wan ? 1 - seg(w, 1, 1.1) : 0; P.swarm = P.wan ? Math.min(1, w) : 0; P.gather = !i && w <= 1.06 ? Math.min(1, w) : 0; part(P, j, w);
  }
  // the zipper at one moment of the change: both fronts swing in from the sides, and the slider runs from the hem up to the collar
  const zipAt = w => .93 * sm(seg(w, .16, .86)) + .07 * sm(seg(w, .86, 1.03));
  function zipTo(P, w) { const z = zipAt(w), H = pt.h, W = innerWidth, top = H - BAR - 44 * clamp(H / 900, .68, 1.2) * clamp(innerWidth / 1000, .52, 1); P.zip = [lerp(-H * .10, top, z), W * .22 * (1 - .70 * z), W * .62 * (1 - sm(seg(w, 0, .42))), 1]; P.closed = z; }
  let punch = 0;
  // ---------- a title in the air. It is a picture of the word in its own material: chrome, leather, nylon. It draws back, then comes down on its tab ----------
  const air = document.createElement("canvas"), ax = air.getContext("2d"); air.id = "air"; air.setAttribute("aria-hidden", "true"); document.body.append(air);
  let spr = null, held = null, shock = null, dirty = false;
  function snap(i, j, hop) { // photograph it where it lies, and cut it out along its letters
    const f = pt.words[j]; spr = null; if (!f || pt.dead) return; const P = rest(j); change(P, i, j, 2.2, hop); P.S = pt.S; if (j === 4) P.zip = [0, 0, 0, 0]; pt.frame(0, P);
    const S = pt.S, k = cv.width / innerWidth, pad = S * .03, w = f.w * S + pad * 2, h = f.h * S + pad * 2, make = () => { const c = document.createElement("canvas"); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); return [c, c.getContext("2d")]; };
    const [mask, m] = make(), [img, g] = make(), [dark, d] = make(); m.font = `${f.fs * S / f.W * k}px "${WORDS[j][1]}"`; const x = (w / 2 + f.bx * S) * k, y = (h / 2 + f.by * S) * k, tall = P.mat && P.mat.goo ? S * .011 * k : 0; for (let u = 0; u <= tall; u += 2) m.fillText(WORDS[j][0], x, y - u); // metal stands up off the page, so its picture reaches a little higher than its letters
    g.drawImage(cv, -(innerWidth - w) / 2 * k, -(pt.cy - h / 2) * k); g.globalCompositeOperation = "destination-in"; g.drawImage(mask, 0, 0); d.drawImage(mask, 0, 0); d.globalCompositeOperation = "source-in"; d.fillStyle = "#0a0a0b"; d.fillRect(0, 0, dark.width, dark.height); const [lite, l] = make(); l.drawImage(mask, 0, 0); l.globalCompositeOperation = "source-in"; l.fillStyle = "#f5f5f7"; l.fillRect(0, 0, lite.width, lite.height); spr = { i, j, S, W: innerWidth, H: innerHeight, img, dark, bar: tone(j) ? img : lite, w, h, len: f.w * S };
  }
  const fits = j => spr && spr.j === j && spr.S === pt.S && spr.W === innerWidth && spr.H === innerHeight;
  function pose(u) { // u: 0 lying on the page, 1 in the tab
    const s = slot(spr.j), a = sm(seg(u, 0, .38)), b = seg(u, .38, 1), up = 1 + .075 * a, fall = b * b * b, small = up * Math.pow(s.w * 1.75 / spr.len / up, Math.pow(b, 2.9)), v = b * b * (1 - seg(b, .90, 1) * 1.35);
    return { x: lerp(innerWidth / 2, s.x, Math.pow(b, 1.8)), y: lerp(pt.cy - innerHeight * .055 * a, s.y, fall), sx: small * (1 - .14 * v), sy: small * (1 + .55 * v), r: clamp((s.x - innerWidth / 2) / innerWidth, -1, 1) * .26 * Math.sin(Math.PI * Math.min(1, b * 1.05)) * -1, b, a, o: 1 };
  }
  function land(j, a) {
    
    tabs[j].animate([{ transform: "none", filter: "none" }, { transform: `scale(${1 + .10 * a})`, filter: `brightness(1.35) drop-shadow(0 0 ${12 * a}px rgba(255,255,255,.35))`, offset: .28, easing: "ease-in-out" }, { transform: "none", filter: "none" }], { duration: 520, easing: "ease-out" }); S().settle && S().settle(a);
  }
  function slam(j, a) { // it lands with its whole weight: the bar goes down under it and stays down for a moment, the tab swells round it, and everything comes back up slowly
    const t = tabs[j], q = t.getBoundingClientRect(), x = q.left + q.width / 2, y = innerHeight - DOCK, dock = $("#apptask"); t.classList.remove("springy"); t.classList.add("landed"); setTimeout(() => t.classList.remove("landed"), 700);
    dock.animate([{ transform: "none", easing: "cubic-bezier(.1,.9,.3,1)" }, { transform: `translateY(${13 * a}px)`, offset: .07 }, { transform: `translateY(${12 * a}px)`, offset: .19, easing: "cubic-bezier(.4,0,.25,1)" }, { transform: `translateY(${-5 * a}px)`, offset: .52, easing: "ease-in-out" }, { transform: `translateY(${1.5 * a}px)`, offset: .77 }, { transform: "none" }], { duration: 760 });
    t.animate([{ transform: `scale(${1 + .42 * a},${1 - .20 * a})`, filter: `brightness(2) drop-shadow(0 0 ${26 * a}px rgba(255,255,255,.55))`, easing: "cubic-bezier(.1,.9,.3,1)" }, { transform: `translateY(${3 * a}px) scale(${1 + .36 * a},${1 - .36 * a})`, filter: `brightness(1.4) drop-shadow(0 0 ${20 * a}px rgba(255,255,255,.4))`, offset: .08 }, { transform: `translateY(${3 * a}px) scale(${1 + .32 * a},${1 - .32 * a})`, offset: .20, easing: "cubic-bezier(.3,0,.2,1)" }, { transform: `translateY(${-13 * a}px) scale(${1 + .06 * a},${1 + .30 * a})`, filter: "none", offset: .46, easing: "ease-in-out" }, { transform: `translateY(${2 * a}px) scale(${1 + .05 * a},${1 - .10 * a})`, offset: .70 }, { transform: `translateY(${-1 * a}px) scale(1,${1 + .03 * a})`, offset: .86 }, { transform: "none", filter: "none" }], { duration: 760 });
    [$("#apptask .start"), ...tabs].forEach(o => { if (!o || o === t) return; const z = o.getBoundingClientRect(), far = (z.left + z.width / 2 - x) / Math.max(60, q.width), n = Math.abs(far), h = 12 * a * Math.exp(-Math.max(0, n - 1) / 1.8); o.animate([{ transform: "none" }, { transform: `translate(${Math.sign(far) * h * .7}px,${-h}px)`, offset: .34, easing: "ease-in" }, { transform: "none", offset: .74 }, { transform: `translateY(${-h * .12}px)`, offset: .87 }, { transform: "none" }], { duration: 620, delay: 45 + n * 30, easing: "cubic-bezier(.2,.7,.4,1)" }); }); // the ones beside it are shoved aside, nearest first
    const page = $("#" + IDS[j] + " .wrap"); if (page && a > .6) page.animate([{ transform: "none", easing: "cubic-bezier(.1,.9,.3,1)" }, { transform: "translateY(13px)", offset: .10 }, { transform: "translateY(12px)", offset: .20 }, { transform: "translateY(-3px)", offset: .58 }, { transform: "none" }], { duration: 700, easing: "ease-in-out" });
    shock = { x, y, t: 0, a, ink: tone(j) ? 0 : 1 }; pt.sinkV += 330 * a; pt.hit(x, innerHeight - 40, 1.3 * a); const q2 = .6 + .4 * a, F = S(); F.slam && F.slam(q2, a > .6);
  }
  function fly2(P, top, bot) { held = P.fi !== null && P.fi > 0 && !(P.fi === 3 && jump) && spr && spr.j === P.fi ? { u: 1 - P.fk, top, bot } : null; }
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
         for (let n = trail; n > 0; n--) put(img, pose(Math.max(0, u - n * .016)), .15 * (1 - n / (trail + 1)) * p.b); put(img, p, p.o); ax.restore(); } // under the page, over the taskbar, with the speed left hanging behind it
    }
  }
  const spring = i => { const t = tabs[i]; t.classList.remove("springy"); void t.offsetWidth; t.classList.add("springy"); setTimeout(() => t.classList.remove("springy"), 300); };
  // sounds and knocks that belong to moments in the change
  function moments(i, j, a, b) {
    const up = q => a < q && b >= q, dn = q => a > q && b <= q;
    if (quiet(i, j)) { if (up(2.8) && j) land(j, 1); return; } // the quiet change only has the title settling
    const at = q => Math.floor(Math.min(q, .86) / .86 * 40 + 1e-6), n0 = at(a), n1 = at(b); if (n0 !== n1 && S().gather) for (let k = 0; k < Math.min(2, Math.abs(n1 - n0)); k++) S().gather(0, Math.max(n0, n1) / 40, Math.sign(n1 - n0)); if (up(1) && S().form) S().form();
    { const off = q => Math.floor(seg(q, 2.44, 2.8) * 12 + 1e-6), m0 = off(a), m1 = off(b); if (m0 !== m1 && S().gather) S().gather(0, .55 - Math.max(m0, m1) / 30, Math.sign(m0 - m1)); } // and as it comes apart
    if (up(2.8)) land(j, 1);
  }
  // ---------- the metal balls beside the jobs: they hang on slack springs, roll to your cursor, knock into each other, and can be picked up and thrown ----------
  // on Interests the cursor draws ripples behind it, and a press drops a big one
let rx = 0, ry = 0; addEventListener("pointermove", e => { if (pt.dead || cur !== 4 && cur !== 1 || !inapp() || jump) return; const d = Math.hypot(e.clientX - rx, e.clientY - ry); if (d > (cur === 1 ? 210 : 95)) { rx = e.clientX; ry = e.clientY; pt.ripple(rx, ry, cur === 1 ? .8 * (pt.sgn = -pt.sgn) : .34); } }, { passive: true });
  addEventListener("pointerdown", e => { if (pt.dead || !inapp()) return; if (cur === 4) pt.ripple(e.clientX, e.clientY, 1.25); else if (cur === 1) pt.ripple(e.clientX, e.clientY, 1.3 * (pt.sgn = -pt.sgn)); else if (cur === 3) pt.ripple(e.clientX, e.clientY, 1.25); }, { passive: true }); // the plate rings, the smoke swirls, a sound leaves your finger
  const h21 = (x, y) => { x = x * 123.34 % 1; y = y * 456.21 % 1; const d = x * (x + 45.32) + y * (y + 45.32); return (x + d) * (y + d) % 1; };
  const balls = [0, 1, 2, 3, 4].map(f => ({ f, side: f % 2, a: h21(f, 3.7), b: h21(f, 9.1), x: 0, y: 0, vx: 0, vy: 0, hx: 0, hy: null, r: 0, s: 0, sv: 0, nx: 1, ny: 0 })); let grip = null, over = null, room = null, roomAt = 0;
  function margins() { // how far the words really reach on either side, which changes when a job is opened
    if (cur === 3 || cur === 4) { const b = $(cur === 3 ? "#resume .rgrid" : "#hob").getBoundingClientRect(); return [b.left, b.right]; }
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
  const ballAt = e => !inapp() || !room || jump || cur < 2 || cur > 4 || e.target.closest("#apptask,#nav,.wbtns") ? null : balls.find(b => b.r > 4 && Math.hypot(e.clientX - b.x, pt.h - e.clientY - b.y) < b.r * 1.12) || null;
  addEventListener("pointerdown", e => { const b = e.pointerType === "mouse" && e.button === 0 && ballAt(e); if (b) { grip = b; root.classList.add("holding"); } }, true); addEventListener("mousedown", e => { if (grip) e.preventDefault(); }, true);
  let threw = false; for (const n of ["pointerup", "pointercancel", "blur"]) addEventListener(n, () => { if (grip) { grip = null; threw = true; setTimeout(() => threw = false, 0); root.classList.remove("holding"); } }, true); addEventListener("click", e => { if (threw || (e.detail && ballAt(e))) { threw = false; e.stopPropagation(); e.preventDefault(); } }, true); // a ball in front of a job takes the click
  addEventListener("pointerdown", e => { if (inapp() && cur === 0 && !e.target.closest("a,button")) pt.hg.hit = [e.clientX, pt.h - e.clientY, 3.2]; }, { passive: true }); // a click on the first page drops a stone in the landscape
  // ---------- the slider's tab hangs, and is pulled along when the zipper moves; the sound follows its speed ----------
  const zp = { y: null, v: 0, a: 0, w: 0 };
  function tug(dt, P) {
    const y = P.zip && P.coat ? P.zip[0] : null, v = y !== null && zp.y !== null && dt > 0 ? (y - zp.y) / dt : 0; zp.y = y; zp.v = lerp(zp.v, v, 1 - Math.exp(-dt * 22)); const goal = zp.v > 70 ? .5 : 0, n = Math.max(1, Math.ceil(dt * 240)), h = dt / n; for (let i = 0; i < n; i++) { zp.w += ((goal - zp.a) * 60 - zp.w * 13) * h; zp.a += zp.w * h; } pt.pull = zp.a;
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
  window.WORLDS = { go, ready: () => pt.dead || document.hidden || (pt.ready() && !!pt.words[1]) }; window.__balls = balls;

  // where in a change the scroll position asks to be: gathering follows your scroll, the slam and the drop always finish at full speed once they start
  // on the first page it starts with the first turn of the wheel, and the word forms lower down and rides up with the page
  const want = (g, q) => { if (g === LAST - 1 && q >= 1.62) { const f = ends - .22; return q < f ? lerp(2.28, FORMED, (q - 1.62) / (f - 1.62)) : lerp(FORMED, 2.8, seg(q, f, ends)); } const [a, b, s, c, d, e] = g === 1 ? [.20, 1.62, 1.67, 1.72, 1.94, 2.66] : g === LAST - 1 ? [.24, 1.32, 1.37, 1.42, 1.62, 2.62] : g ? [.24, 1.32, 1.37, 1.42, 1.62, 2.28] : [Math.max(.03, 1.015 - gaps[0].y / vh), .93, 1.02, 1.12, 1.34, 1.98]; return q < a ? 0 : q < b ? .86 * (q - a) / (b - a) : q < s ? .86 : q < c ? 1.06 : q < d ? lerp(1.06, 1.9, (q - c) / (d - c)) : q < e ? 2.28 + .52 * (q - d) / (e - d) : 2.8; }; // a word made of symbols comes apart as slowly as you scroll
  const pace = (w, j) => w >= 2.28 ? .42 : w < .86 ? 1.6 : w < 1.06 ? 2 : w < 1.9 ? 2 : w < 2.28 ? 4.5 : .95; // units per second

  function bare() { // the graphics card is still preparing the pages: show the page's plain colour, never what the desktop left on the canvas
    if (pt.dead) return; const g = pt.g, c = gaps[LAST - 1] && scrollY >= gaps[LAST - 1].y + gaps[LAST - 1].h * .5 ? WHITE : BLACK; g.bindFramebuffer(g.FRAMEBUFFER, null); g.clearColor(c[0], c[1], c[2], 1); g.clear(g.COLOR_BUFFER_BIT);
  }
  function step(dt) {
    if (!pt.ready(window.__hold)) return bare(); let P, top = -1e5, bot = 1e5; punch *= Math.exp(-dt * 14); const y = scrollY;
    if (jump) {
      const J = jump, a = J.w; if (J.wait > 0) J.wait -= dt; else J.w = Math.min(2.8, J.w + dt * (J.w < 1.06 ? 1.5 : J.w < 1.9 ? 2.6 : J.w < 2.28 ? 2.8 : .6)); P = rest(J.i); change(P, J.i, J.j, J.w, true); if (0 && J.w >= 2.28 && a < 2.28) snap(J.i, J.j, true); if (J.j && a < 2.8 && J.w >= 2.8) land(J.j, 1);
      if (J.w > .5 && !J.moved) { J.moved = true; cur = J.j; scrollTo({ top: J.to, behavior: "instant" }); measure(); if (Math.abs(tops[J.j] - J.to) > 2) scrollTo({ top: tops[J.j], behavior: "instant" }); }
      mark(J.w < 2.8 ? (J.w < .5 ? J.i : -1) : J.j); if (J.w >= (J.j ? 2.8 : 2.5)) root.classList.remove("hop"); if (J.w >= 2.8) { jump = null; cur = J.j; w0 = 0; }
    } else {
      let g = -1, q = 0; for (let k = 0; k < gaps.length; k++) { q = (y - gaps[k].y) / vh + 1; if (q > 0 && q < gaps[k].h / vh + (k === LAST - 1 || (g0 === k && w0 < 2.8) ? 1 : .55)) { g = k; break; } }
      if (g < 0 && g0 !== null) { // the space between the two pages has left the screen, and its title leaves with it
        const down = y > gaps[g0].y, end = down ? 2.8 : 0;
        if (w0 !== end) { w0 = end; punch = 0; pt.fl = 0; pt.shk = 0; if (down) land(g0 + 1, .6); }
      }
      if (g >= 0) {
        if (g !== g0) { if (g0 !== null || Math.abs(g - cur) > 1 || !live) w0 = want(g, q) > 2.2 ? want(g, q) : 0; else w0 = cur > g ? 2.8 : 0; g0 = g; }
        // going back up, the change keeps pace with the hand
        const t = want(g, q), a = w0, sp = t > w0 ? (g === LAST - 1 && w0 >= 2.28 ? (w0 < FORMED ? 1.1 : 2.5) : pace(w0, g + 1)) * (q > (g === LAST - 1 ? ends : gaps[g].h / vh) ? 2.6 : 1) : g === LAST - 1 && w0 > 2.28 ? 1.1 : pace(w0 - 1e-4) * (1.4 + 2.2 * (w0 - t)); w0 += clamp((t <= .86 && w0 <= .86) || (t > 2.28 && w0 > 2.28) ? (t - w0) * (1 - Math.exp(-dt * (g === LAST - 1 && w0 > 2.28 ? 14 : 7))) : t - w0, -sp * dt, sp * dt); if (Math.abs(t - w0) < .0005) w0 = t; if (g === LAST - 1 && pic > 0 && a >= FORMED - .01 && w0 < FORMED) w0 = FORMED - .001; // while a word gathers it glides after your scroll, so a notched wheel still looks smooth
        P = rest(g); change(P, g, g + 1, w0); top = gaps[g].y - y; bot = top + gaps[g].h; if (0 && w0 >= 2.28 && w0 < 2.8 && (a < 2.28 || !fits(g + 1))) snap(g, g + 1);
        if (!g) { const u = top + (pt.words[1] ? pt.words[1].h : 0) * pt.S * .5 + 30 - pt.cy; P.low = u > 90 ? u : u > -90 ? (u + 90) * (u + 90) / 360 : 0; } // the spot where PROJECTS forms keeps clear of the page above it
        P.pg = [g, g + 1]; P.clip = [pt.h - bot, pt.h - top]; if (live) moments(g, g + 1, a, w0); cur = P.act; mark(w0 >= 2.8 ? g + 1 : w0 < (quiet(g, g + 1) ? .5 : 1.55) ? g : -1); if (q > gaps[g].h / vh + .5 || q < .02) { if (w0 === 2.8 || w0 === 0) g0 = null; }
      } else { cur = 0; for (let k = 1; k <= LAST; k++) if (y >= gaps[k - 1].y + gaps[k - 1].h - vh * .6) cur = k; g0 = null; P = rest(cur); mark(cur); }
    }
    portrait(P, dt); live = true;
    const tugging = tug(dt, P);
    const near2 = false; if (near2 && (!room || (roomAt -= dt) <= 0)) { const n = margins(); roomAt = .12; room = room ? room : n.slice(); room.to = n; } if (!near2) room = null;
    if (room) { const k = 1 - Math.exp(-dt * 7); room[0] = lerp(room[0], room.to[0], k); room[1] = lerp(room[1], room.to[1], k); }
    const bx = $([".landing", "#projects .wrap", "#tl", "#resume .rgrid", "#hob", "#contact .cxa"][cur]).getBoundingClientRect(); if (bx) pt.top = pt.h - bx.top; pt.box = cur === 2 ? (() => { const [l, r] = margins(), m = (l + r) / 2, k = sm(clamp((innerHeight - $("#tl").getBoundingClientRect().top) / (innerHeight * .45))); return [lerp(m + 140, l, k), lerp(m - 140, r, k)]; })() : cur === 3 && bx ? [sm(clamp((innerHeight - bx.top) / (innerHeight * .5))), bx.right] : bx ? [bx.left, bx.right] : pt.box;
    const rolling = room ? roll(dt, !jump && cur > 1 && cur < LAST && w0 !== undefined && (g0 === null || w0 === 0 || w0 === 2.8)) : false; const sig = grip ? 2 : over ? 1 : 0; if (sig !== roll.sig) { roll.sig = sig; root.classList.toggle("onball", sig > 0); } if (!room) over = grip = null;
    setFly(P.fi === 0 ? 0 : null, P.fk, P.out); fly2(P, top, bot); drawAir(dt);
    if (P.fi === 0 && cut) fly.style.clipPath = cut = "";
    const nm = P.fi === 0 || (P.title > 0 && (P.wa === 0 || P.wb === 0)) ? "hidden" : ""; if (h2.style.visibility !== nm) h2.style.visibility = nm;
    // when nothing is changing, half the frames are plenty for a drifting background
    const calm = !jump && g0 === null && (pic >= 1 || pic <= 0) && y === step.y && pt.shk < .2 && !pt.hits.length && !(pt.hand > .02) && !rolling && !tugging && Math.abs(pt.sinkV) < 2 && cur !== 0; step.y = y; step.n = (step.n | 0) + 1; step.acc = (step.acc || 0) + dt; if (calm && dt < .02 && step.n % 2) return; pt.frame(calm ? Math.min(.05, step.acc) : dt, P); step.acc = 0;
  }
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; const x = e.clientX / innerWidth * 2 - 1, y = 1 - e.clientY / pt.h * 2; if (pt.hand < .02) pt.m = [x, y]; pt.mt = [x, y]; pt.handT = e.clientY > innerHeight - DOCK || e.clientY < BAR ? 0 : 1; }, { passive: true }); root.addEventListener("pointerleave", () => { pt.handT = 0; });

  let on = false, raf = 0; const start = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }; function loop(now) { if (!on) return; raf = requestAnimationFrame(loop); if (window.__hold) return; const dt = Math.min(.05, (now - (prev || now)) / 1000) || .016; prev = now; inapp() ? step(dt) : deskStep(dt); }
  // ---------- the desktop answers to the cursor, to clicks and to fingers ----------
  const deskStep = () => pt.desk();
  let state = ""; const wake = () => { const v = inapp(), now = document.hidden ? "" : v ? "app" : "desk"; if (now === state) return; const was = on; state = now; on = !!now; if (pt.D) pt.D.fresh = true; if (!v) { if (live) setFly(null); held = shock = null; drawAir(0); S().zip && S().zip(0, 0, 1); live = false; jump = null; g0 = null; root.classList.remove("hop"); if (on && !was) { prev = 0; start(); } return; } root.classList.remove("hop"); jump = null; g0 = null; tabNow = -1; prev = 0; measure(); live = false; if (scrollY < innerHeight * .5) pt.up = 0; if (!was) start(); };
  new MutationObserver(wake).observe(root, { attributes: true, attributeFilter: ["class"] }); document.addEventListener("visibilitychange", wake);
  window.__step = dt => inapp() ? step(dt) : pt.desk(); window.__pt = pt; window.__st = () => ({ cur, g0, w0, jump });

  // titles are measured while the visitor is still on the desktop
  (async () => { for (let i = 0; i <= LAST; i++) { try { await Promise.race([document.fonts.load(`100px "${WORDS[i][1]}"`, WORDS[i][0]), new Promise(r => setTimeout(r, 5000))]); } catch (e) {} await new Promise(r => setTimeout(r, 60)); pt.word(i); } window.__words = 1; })();
  // things settle in as they arrive
  root.classList.add("rv"); const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting || !inapp() || (root.classList.contains("hop") && !(jump && jump.moved))) return; io.unobserve(e.target); e.target.classList.add("in"); }), { threshold: .06, rootMargin: "0px 0px -11% 0px" });
  $$(".job,.rpic").forEach(e => io.observe(e));
  wake();
}
