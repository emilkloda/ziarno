'use strict';
/* =====================================================================
   SILNIK: rysuje pulę punktów, poświatę i niebo. Sam nie zna historii,
   czyta tylko stan S, który zmienia reżyser (rezyser.js).
   ===================================================================== */
const FOREST = 0, FLAKE = 1, GALAXY = 2, WEB = 3, HOLE = 4, WAVE = 5, FLOWER = 6, TREE = 7, FALLEN = 8, SPACE = 9, TRUNKS = 10, SOLAR = 11, FLIGHT = 12, ATOM = 13;

// Stan sceny. Liczby zmienia reżyser, karta graficzna dostaje je w każdej klatce.
const S0 = { fire: 0, reveal: 0, strike: 9, strikeK: 0, seed: 0, ring: 9, neu: 0, snowV: 1, melt: 0, flT: 0, dive: 0, obs: 0, ang: 137.50776, lock: 1, arm: -1, armN: 55, age: 1, plant: 0, ash: 0, dim: 1, mass: 0, sat: .5, clkA: 0, clkB: 0, wave: 0, hits: 0, kind: 0, vol: 0, back: 0, sun: 0, yr: 0, mark: 0, eta: 0, trav: 0, eng: 0, sq: 0, road: 0, ex: 0, dark: 0, zoom: 0 };
const flight = [2, 0, 1, 1], man = new Float32Array(10); // to, co właśnie leci: czas 0..1, cel x, cel y, strona; man: ślady śnieżek rzuconych przez widza
const S = { ...S0, snowT: 0, holeT: 0, t: 0 };
const m = { x: 0, y: 0, sx: 0, sy: 0, on: false, down: false, moved: 0 };

const cv = $('c'), gl = cv.getContext('webgl2', { antialias: false, alpha: false, depth: false, powerPreference: 'high-performance' });
const HDR = gl && (!!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float'));
if (gl) gl.getExtension('EXT_float_blend');

/* Kompilacja w dwóch krokach: begin zleca ją karcie w tle, finish odbiera wynik. */
const HEAD = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler3D;\n';
function begin(vs, fs) { const p = gl.createProgram(), sh = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([t, src]) => { const o = gl.createShader(t); gl.shaderSource(o, HEAD + src); gl.compileShader(o); gl.attachShader(p, o); return o; }); gl.linkProgram(p); return { p, sh, u: null }; }
function finish(q) { if (q.u) return q; if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) throw new Error(q.sh.map(o => gl.getShaderInfoLog(o)).join('') + gl.getProgramInfoLog(q.p));
  q.u = {}; for (let i = gl.getProgramParameter(q.p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(q.p, i).name; q.u[n] = gl.getUniformLocation(q.p, n); } return q; }
const prog = (vs, fs) => finish(begin(vs, fs));
const v3 = a => `vec3(${a.map(x => x.toFixed(3)).join(',')})`;

const POINT_VS = `
layout(location=0) in vec4 aP; layout(location=1) in vec4 aC; layout(location=2) in vec4 bP; layout(location=3) in vec4 bC; layout(location=4) in vec4 aR;
uniform mat4 uV,uPr; uniform mat3 uTilt; uniform vec3 uCam,uLamp;
uniform float uMix,uT,uH,uFocus,uAper,uExpo,uAng,uObs,uFog,uSize,uFire,uReveal,uStrike,uStrikeK,uSeed,uRing,uNeu,uSnowT,uMelt,uFlT,uHoleT,uLock,uArm,uArmN,uAge,uPlant,uDive,uAsh,uMass,uSat,uClkA,uClkB,uWave,uHits,uKind,uVol,uBack,uSun,uYr,uMark,uEta,uTrav,uEng,uSq,uRoad,uEx,uDark,uZoom; uniform vec4 uShot; uniform vec2 uMan[5]; uniform vec4 uPl[8]; uniform sampler2D uPath;
uniform sampler3D uLens; uniform sampler2D uFl;
out vec4 vC; out float vS;
const float PI=3.14159265, BH=${BH.toFixed(3)}, SL=${SLIT.toFixed(3)}; const vec3 FP=${v3([FP[0], groundH(FP[0], FP[2]), FP[2]])}, SPOT=${v3([SPOT[0], groundH(SPOT[0], SPOT[2]) + .12, SPOT[2]])};
const vec3 NDIR=normalize(vec3(.34,1.,.16));
struct Q{vec3 p;vec3 c;float b;float star;float sz;};
float gAdd=0., gCoc=1.; float h1(float n){ return fract(sin(n*12.9898)*43758.5453); }
float h3(vec3 p){ p=fract(p*vec3(.1031,.11369,.13787)); p+=dot(p,p.yzx+19.19); return fract((p.x+p.y)*p.z); }
float vn(vec3 p){ vec3 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z); }

/* ---------- las, drzewo, powalony pień ---------- */
Q land(int T,vec4 P,vec4 C){
  Q q; q.p=P.xyz; q.c=C.rgb; q.b=C.a*C.a; q.star=0.; q.sz=1.; float w=P.w; bool grow=w>9., log=w>1.2&&w<1.3, stone=w>1.3&&w<1.4; if(grow) w-=10.; if(log||stone) w=0.;
  if(w>1.5&&w<2.5){ q.star=1.; q.b*=.8+.35*sin(uT*(1.+3.*aR.x)+aR.y*40.); if(T==0) q.b*=smoothstep(.35,1.,uReveal); }
  else if(w<1.5){
    float k=1.;
    if(grow&&T==7){ vec3 G=vec3(0.,.12,0.); k=uAge;
      float yg=smoothstep(.74,.46,k+(aR.x-.5)*.08); if(w>.05&&yg>0.){ // młoda sosna jest stożkiem z okółkami gałęzi, korona rozrasta się dopiero z wiekiem
        float h=1.-sqrt(aR.y), n=h*12., t=floor(n), f=n-t, j=floor(aR.z*7.), e=vn(vec3(j*3.7,t*5.3,1.)), a=j*.8976+t*2.4+e*1.1+(fract(aR.z*7.)-.5)*(1.05-.6*aR.w), R=(1.-(t+f*.5)/12.6)*4.9*(.5+.75*e), r=R*pow(aR.w,.6);
        vec3 c=vec3(cos(a)*r,1.3+14.*(t+.5+(e-.5)*1.3)/12.+r*(.1+.3*e)+(f-.5)*(1.7-1.2*aR.w),sin(a)*r); float g1=vn(c*vec3(1.5,2.4,1.5)+7.), l=clamp(.2+.62*cos(a)*aR.w-.2*sin(a)+.3*(f-.5),0.,1.); l*=.12+2.1*g1*g1;
        q.p=mix(q.p,c,yg); q.c=mix(q.c,mix(vec3(.2,.3,.16),vec3(1.,.86,.36),min(1.,l*1.5)),yg); q.b=mix(q.b,(.045+.8*l)*(.55+.9*fract(aR.x*17.)),yg); } q.p=G+(q.p-G)*vec3(pow(k,1.12),pow(k,.94),pow(k,1.12)); q.b*=mix(.05,1.,smoothstep(0.,.12,k)); }
    if(grow&&T==8){ float r=uAge*9.5-q.p.y-.6*aR.x; q.b*=smoothstep(-.3,.7,r); }
    float g=sin(uT*.55+q.p.x*.35)*.6+sin(uT*1.27+q.p.z*.8+aR.x*2.)*.4; q.p.x+=g*w*.11*k; q.p.z+=g*w*.05*k; q.p.y+=sin(uT*1.9+aR.y*20.)*w*.014;
    if(T==0){
      vec3 d=q.p-FP; float d2=dot(d,d), fl=1.+.1*sin(uT*11.3)+.07*sin(uT*17.9+1.)+.05*sin(uT*29.), L=uFire*fl/(1.+d2*.13);
      float strikeL=uStrikeK*exp(-uStrike*5.)*.8/(1.+d2*1.4); bool body=stone||gl_VertexID>=${PERSON0}&&gl_VertexID<${PERSON0 + PERSON}; if(log){ L*=.1+.2*smoothstep(.1,.6,q.p.y-FP.y); float f=smoothstep(0.,1.,clamp(uAsh*1.7-aR.x*.7,0.,1.)), gl0=pow(max(0.,1.-abs(uAsh*2.2-1.)),1.5)*(.5+.5*sin(uT*2.3+q.p.x*9.+q.p.z*7.))*smoothstep(.3,1.,aR.z);
        q.p=mix(q.p,vec3(FP.x+(q.p.x-FP.x)*(.75+.5*aR.y),FP.y+.012+.05*aR.w*aR.w,FP.z+(q.p.z-FP.z)*(.75+.5*aR.y)),f); q.p.xz=mix(q.p.xz,FP.xz+normalize(q.p.xz-FP.xz+.0001)*max(length(q.p.xz-FP.xz),.13+.3*aR.y),f)+(vec2(aR.x,aR.z)-.5)*.46*f; q.c=mix(q.c,vec3(.36,.4,.45),f); q.b*=mix(1.,.2*aR.z*step(.35,aR.x),f); q.c=mix(q.c,vec3(1.,.27,.03),clamp(gl0*2.2,0.,1.)); q.b+=gl0*.34*C.a;
        float cr=smoothstep(.52,.8,vn(vec3(P.xz*26.,P.y*18.-uT*.25)))*smoothstep(.5,.1,length(P.xz-FP.xz))*uFire*(1.-f)*(.75+.25*sin(uT*3.+P.x*20.)); q.c=mix(q.c,vec3(1.,.3,.04),clamp(cr*1.6,0.,1.)); q.b+=cr*.42*C.a; } // żar w pęknięciach
      q.b*=smoothstep(0.,1.,(uReveal*46.-sqrt(d2))/7.);
      if(body){ float li=max(0.,(C.b-.2*C.r)/.76), wa=max(0.,C.r-.5*li)*(uFire*fl*1.25+uSeed*.08), a=.25+.22*li+.32*wa; q.c=vec3(.5,.74,.86)*li+vec3(1.,.55,.2)*wa; float na=C.g*6.2832; q.b=a*a*smoothstep(0.,1.,(uReveal*46.-sqrt(d2))/7.)*smoothstep(-.2,.2,dot(vec2(cos(na),sin(na)),normalize(uCam.xz-q.p.xz))); q.sz=stone?.85:1.8; } // tył postaci znika, bo zasłania go przód; płaszcz: osobno światło nocy i ognia
      else { bool snow=!log&&P.w<.01; bool base=snow&&P.w>.003; float gl=snow&&!base&&aR.w>.982?1.:0.; if(snow) L*=1.35/(1.+d2*.22); q.c=mix(q.c,vec3(1.,.5,.2)*(.55+.6*C.b),clamp(L*1.15,0.,.86)); q.b*=1.+L*1.7; if(snow){ q.sz=mix(mix(.42,2.2,smoothstep(1.,8.,length(q.p-uCam))),.5,gl); q.b*=mix(.4,2.2*(.5+.5*sin(uT*(.6+aR.x)+aR.y*40.)),gl); if(base){ q.sz=8.; q.b*=.8; } } if(!log) q.b*=smoothstep(.22,.62,sqrt(d2)+.12*sin(atan(d.z,d.x)*5.+1.)*sin(atan(d.z,d.x)*3.)); }
      q.b+=strikeL*C.a*C.a; q.c=mix(q.c,vec3(1.,.72,.4),clamp(strikeL*2.,0.,.8));
      float ds=body?0.:log?uSeed*mix(.034/(.1+d2*2.4),.075/(.03+d2*11.),uAsh):uSeed*.17/(.1+d2*2.4); q.c=mix(q.c,vec3(1.,.55,.18),clamp(ds*1.3,0.,.85)); q.b+=ds*(log?mix(.3,.07,uAsh):.3)*C.a;
      float rw=(sqrt(d2)-uRing*11.)*1.5, R=exp(-rw*rw)*exp(-uRing*2.4)*step(uRing,3.); q.c=mix(q.c,vec3(1.,.72,.36),clamp(R*1.4,0.,.9)); q.b+=R*.5*C.a; q.p.y+=R*.05;
      if(uSeed>0.&&d2<.5&&!body){ vec3 O=FP+vec3(0.,.07-.03*uPlant,0.), sd=normalize(q.p-uCam); q.b*=mix(1.,smoothstep(.06,.085,length(uCam+sd*dot(O-uCam,sd)-O)),uSeed*uAsh); } // nic nie zasłania ziarna
    } else if(w<.6){
      vec3 d=q.p-SPOT; float d2=dot(d,d), s=smoothstep(.93,1.,uPlant), ds=s*.7/(.3+d2*1.6), rw=(sqrt(d2)-uRing*9.)*1.5, R=exp(-rw*rw)*exp(-uRing*2.2)*step(uRing,3.);
      q.c=mix(q.c,vec3(1.,.62,.24),clamp(ds+R,0.,.9)); q.b+=(ds*.4+R*.45)*C.a;
    }
  }
  else if(w<3.5){
    if(T==0){ q.p.y=mod(P.y-uSnowT*(.42+.3*aR.y),9.)-.1; q.p.x+=sin(uSnowT*.7+aR.x*40.)*.35+uSnowT*0.; q.p.z+=cos(uSnowT*.6+aR.z*40.)*.3; vec3 d=q.p-FP; float L=uFire/(1.+dot(d,d)*.16); q.c=mix(q.c,vec3(1.,.66,.34),clamp(L*1.6,0.,.9)); q.b*=(1.+L*2.)*smoothstep(.1,.5,uReveal)*smoothstep(-.1,.3,q.p.y)*smoothstep(9.,7.5,q.p.y); q.sz=.9; }
    else { q.p+=vec3(sin(uT*.13+aR.x*50.),sin(uT*.17+aR.y*50.)*.6,cos(uT*.11+aR.z*50.))*1.1; q.b*=.45+.55*sin(uT*.9+aR.w*50.); }
  }
  else if(w<4.5){
    if(T==0){ float s=1.+.07*sin(uT*1.7); vec3 c=FP+vec3(0.,.07,0.); q.p=c+(q.p-c)*s-vec3(0.,.06*uPlant,0.); q.b*=(.75+.2*sin(uT*1.7))*uSeed; q.c=mix(vec3(1.,.56,.2),vec3(1.,.8,.48),aR.w); q.sz=.6; gAdd=mix(.6,.94,uAsh); if(aR.y>.985){ q.sz=9.; q.b*=.1; } }
    else { // pytanie widza: ziarno wychodzi z drzewa i ląduje w trawie
      float t=smoothstep(0.,1.,clamp(uPlant*1.25-aR.x*.25,0.,1.)); vec3 to=SPOT+normalize(aR.xyz-.5+.001)*.085*pow(aR.w,.5); q.p=mix(q.p,to,t); q.p.y+=sin(PI*t)*(3.2+aR.y*1.2); q.p.x+=sin(PI*t)*(aR.z-.5)*1.6; q.b=mix(q.b,.6,t)*(1.+.2*sin(uT*1.7)); q.sz=mix(1.,.8,t); q.c=mix(q.c,vec3(1.,.66,.3),t); if(T==7) q.b*=mix(smoothstep(.03,.3,uAge),1.,t); }
  }
  else if(w<5.5){ // płomień: kolumny gorącego powietrza o zmiennej wysokości, które wiją się w ruchomym szumie i odrywają na końcach
    float F=max(uFire,0.), big=step(.93,C.b), rr=sqrt(P.y), a=P.z*6.2832, life=fract(P.x+uT*(.62+.38*C.r)); vec2 o=vec2(cos(a),sin(a))*rr;
    float col=vn(vec3(o*2.4+3.,uT*.9)), col2=vn(vec3(o*3.6+9.,uT*2.1)), H=(.3+1.35*pow(1.-rr*rr,1.1)*(.25+1.2*col)+.5*(col2-.4))*pow(F,.8), y=life*max(H,.06);
    vec3 n=vec3(o*1.3,0.)+vec3(0.,0.,y*1.35-uT*1.9); float n1=vn(n)-.5, n2=vn(n+17.)-.5, m1=vn(n*2.6+5.)-.5, m2=vn(n*2.6+31.)-.5;
    vec2 xz=o*.37*mix(.4,1.,min(F,1.))*(1.-.66*pow(life,.8))+vec2(n1,n2)*(.1+.62*y)*smoothstep(0.,.35,y)+vec2(m1,m2)*(.03+.22*y);
    q.p=FP+vec3(xz.x,.1+y,xz.y); float br=vn(vec3(q.p.xz*4.2,y*2.3-uT*3.1)), lace=smoothstep(mix(-.25,.5,life),mix(.2,.78,life),br), heat=clamp(1.08-life*.95-rr*.32+(br-.5)*.5,0.,1.);
    q.c=mix(vec3(.86,.1,.015),vec3(1.,.36,.05),smoothstep(.05,.4,heat)); q.c=mix(q.c,vec3(1.,.68,.24),smoothstep(.38,.72,heat)); q.c=mix(q.c,vec3(1.,.9,.62),smoothstep(.8,1.1,heat));
    q.b=C.a*.05*lace*(.35+1.05*heat)*smoothstep(0.,.22,life)*mix(1.,.6,exp(-y*7.))*smoothstep(1.,.72,life)*smoothstep(0.,.12,F)*pow(min(F,1.2),.9); q.sz=mix(.62,1.,C.g); if(big>.5){ q.sz=5.5; q.b*=.2; } gAdd=1.;
  }
  else if(w<6.5){ // iskry nad ogniskiem
    float sp=.13+.16*P.y, life=fract(P.x+uT*sp), a=P.z*6.2832, wide=.25+1.5*fract(P.y*13.7); vec3 v=vec3(cos(a)*wide,(2.2+4.2*P.y)*(1.3-.3*life),sin(a)*wide)*life;
    v.x+=(sin(life*8.+a*3.+uT*.4)*.5+.55)*life; v.z+=cos(life*7.+a*2.)*.4*life; q.p=FP+vec3(0.,.35,0.)+v; gAdd=1.; q.c=mix(vec3(1.,.72,.34),vec3(1.,.3,.07),life); q.b=.5*pow(1.-life,1.7)*smoothstep(0.,.04,life)*uFire*(.6+.4*sin(uT*14.+a*9.))*step(P.y,.2+.8*fract(P.z*7.)); q.sz=.8;
    if(uSun>0.){ float l=fract(P.x+uT*.16), k=smoothstep(0.,1.,clamp(uSun*1.6-aR.x*.6,0.,1.)); vec3 e=FP+vec3(cos(a)*.42*sqrt(P.y),.12+.3*aR.y,sin(a)*.42*sqrt(P.y)), s=e+vec3(.62,1.,-.42)*7.*(1.-l)+vec3(cos(a),0.,sin(a))*(1.-l)*.9; q.p=mix(q.p,s,k); q.c=mix(q.c,vec3(1.,.86,.5),k); q.b=mix(q.b,.85*smoothstep(0.,.25,l)*smoothstep(1.,.93,l),k); q.sz=mix(q.sz,.75,k); } // dawne lato: światło wraca do drewna
  }
  else { // iskry z krzesiwa
    float id=float(gl_VertexID/14), al=float(gl_VertexID%14)/13., a=h1(id)*6.2832, sp=pow(h1(id+.37),2.)*4.6+.3, el=mix(-.35,1.4,h1(id+.71)), T=max(uStrike-.045*al,0.), t=T*(1.-.16*T); vec3 v=vec3(cos(a)*cos(el),sin(el),sin(a)*cos(el))*sp; vec3 O=FP+vec3(0.,.42,0.);
    q.p=O+v*t+vec3(0.,-2.2*T*T,0.); gAdd=1.; q.p.y=max(q.p.y,FP.y+.02); q.c=mix(vec3(1.,.93,.75),vec3(1.,.45,.12),clamp(uStrike*1.6,0.,1.)); q.b=.75*uStrikeK*(1.-.85*al)*exp(-uStrike*(1.6+4.*h1(id+.9))); q.sz=.42; if(uStrike>3.) q.b=0.;
  }
  if(T==0&&uNeu>0.){ // widzenie poza światłem: las szklany, z ziemi lecą neutrina
    float id=float(gl_VertexID/96); bool body=gl_VertexID>=${PERSON0}&&gl_VertexID<${PERSON0 + PERSON}, fixedP=w>3.5||body;
    if(h1(id)<.62&&!fixedP){
      float ph=fract(h1(id+.31)+uT*(.24+.2*h1(id+.77))), y=mix(-5.,15.,ph), al=float(gl_VertexID%96)/95., len=.8+1.7*h1(id+.13);
      vec3 s=vec3((h1(id+.51)-.5)*30.,0.,(h1(id+.91)-.5)*24.-1.5)+NDIR*(y+al*len); float k=smoothstep(0.,1.,clamp(uNeu*1.8-h1(id+.2)*.8,0.,1.));
      q.p=mix(q.p,s,k); q.c=mix(q.c,mix(vec3(.3,.62,1.),vec3(.86,.95,1.),al),k); q.b=mix(q.b,(.05+.5*al*al)*smoothstep(0.,.1,ph)*smoothstep(1.,.85,ph),k); q.star*=1.-k; q.sz=mix(q.sz,.7,k); gCoc=1.-.85*k; q.b*=mix(1.,smoothstep(1.2,4.,length(q.p-uCam)),k);
    } else { q.c=mix(q.c,vec3(.24,.52,1.)*(.55+.45*dot(q.c,vec3(.33))),.88*uNeu*(w>3.5&&w<4.5?0.:1.)); q.b*=mix(1.,body?.8:w>3.5&&w<4.5?1.6:.3,uNeu); if(body) gAdd=.93*uNeu; }
  }
  return q;
}

/* ---------- płatek: punkt przymarza w chwili, w której zamarzła jego komórka ---------- */
float ice(ivec2 c){ vec2 f=texelFetch(uFl,c,0).rg; return f.r>.5&&f.r<=uFlT?f.g:0.; }
Q flake(vec4 P,vec4 C){
  Q q; q.star=0.; q.sz=1.; q.c=C.rgb;
  if(P.w>.5){ q.p=P.xyz+vec3(sin(uT*.1+aR.x*30.),cos(uT*.12+aR.y*30.),0.)*.3; q.b=C.a*C.a*(.7+.3*sin(uT*.8+aR.z*40.)); return q; }
  ivec2 c=ivec2(C.rg*255.+.5); vec2 f=texelFetch(uFl,c,0).rg; float SC=.0295, a=f.r>.5?clamp((uFlT-f.r)/55.,0.,1.):0.; a=a*a*(3.-2.*a);
  float M=ice(c), gx=ice(c+ivec2(1,0))-ice(c-ivec2(1,0)), gy=ice(c+ivec2(0,1))-ice(c-ivec2(0,1)); gy=(gy-.5*gx)*1.1547;
  vec3 n=normalize(vec3(-vec2(gx,gy)*1.15,1.)); float side=P.z<0.?-1.:1.; n.z*=side; n=uTilt*n;
  vec3 X=uTilt*vec3(P.xy*SC,side*M*.035+P.z*.012);
  vec3 F=vec3(P.xy*SC*1.9,P.z*2.6); float t=uT*.1; F+=vec3(sin(F.y*.9+t+aR.x*6.),cos(F.x*.8-t+aR.y*6.),sin(F.x*.6+t*1.3))*1.1; F.y-=mod(uT*.12+aR.w*9.,9.)-4.5; // mgła wokół
  float cold=pow(max(dot(n,normalize(vec3(-.6,.66,.45))),0.),4.), warm=pow(max(dot(n,normalize(vec3(.72,-.5,.48))),0.),4.), rim=1.-abs(n.z), fresh=(1.-clamp((uFlT-f.r)/420.,0.,1.))*step(.5,f.r);
  float tw=pow(max(0.,sin(uT*.9+aR.x*90.)),24.)*step(.965,aR.y);
  vec3 ic=mix(vec3(.36,.62,.86),vec3(.9,.97,1.),clamp(cold*1.1+fresh*.6,0.,1.)); ic=mix(ic,vec3(1.,.66,.36),clamp(warm*.8,0.,.75));
  q.p=mix(F,X,a); q.c=mix(vec3(.45,.66,.86),ic,a); q.b=mix(.0035+.012*aR.z*aR.z,(.014+.24*cold*cold+.1*cold+.12*warm+.05*rim+.13*fresh*fresh+tw*.7)*(.6+.4*C.a),a);
  if(uMelt>0.){ float r=length(P.xy)/104., k=clamp(uMelt*1.7-(1.-r)*.7,0.,1.); k=k*k*(3.-2.*k); vec3 d=normalize(aR.xyz-.5+.001)*vec3(1.,1.1,1.), dn=normalize(d); d*=pow(aR.w,.4)*.42; float hl=pow(max(dot(dn,normalize(vec3(-.45,.6,.66))),0.),60.), hw=pow(max(dot(dn,normalize(vec3(.6,-.6,.4))),0.),6.), rm=pow(max(0.,1.-abs(dn.z)),2.5);
    q.p=mix(q.p,mix(q.p,d,a),k); q.b=mix(q.b,.002+.5*hl+.035*hw+.03*rm,k*a); q.c=mix(q.c,mix(vec3(.5,.75,.95),vec3(1.,.7,.4),hw),k*a); }
  return q;
}

/* ---------- czarna dziura: punkt stoi tam, gdzie naprawdę byłoby go widać ---------- */
Q hole(vec4 P,vec4 C){
  Q q; q.sz=1.; float kind=P.w,r; vec3 X; bool star=kind>1.5&&kind<3.5; float R=length(uCam)/BH; vec3 eo=normalize(uCam);
  if(star){ X=P.xyz*R*.97; r=R*.97; }
  else { r=P.x; float a=P.y+uHoleT*7.*pow(r,-1.5); X=vec3(cos(a)*r,P.z,sin(a)*r); }
  vec3 ep=normalize(X); float c=clamp(dot(eo,ep),-1.,1.), ps=acos(c); vec3 t=ep-c*eo; t/=max(length(t),1e-4);
  bool sec=(kind>.5&&kind<1.5)||(kind>2.5&&kind<3.5); float ph=ps; if(sec){ph=2.*PI-ps;t=-t;}
  float u0=1.0005/R,u1=1./5.9,lx=clamp((1./max(r,6.)-u0)/(u1-u0),0.,1.)*(${LW - 1}./${LW}.)+.5/${LW}.;
  float lz=(clamp(log(R/${BH_NEAR}.)/log(${BH_FAR}./${BH_NEAR}.),0.,1.)*${LD - 1}.+.5)/${LD}.; float pk=(${LH - 1}./${LH}.)/(2.*PI);
  float al=texture(uLens,vec3(lx,ph*pk+.5/${LH}.,lz)).r, da=abs(texture(uLens,vec3(lx,min(ph+.03,2.*PI)*pk+.5/${LH}.,lz)).r-texture(uLens,vec3(lx,max(ph-.03,0.)*pk+.5/${LH}.,lz)).r)/.06;
  vec3 d=-eo*cos(al)+t*sin(al); q.p=uCam+d*length(X*BH-uCam); q.star=star?1.:0.; q.c=C.rgb; q.b=C.a*C.a;
  if(star){ q.b*=clamp(da*1.4,.05,1.3)*(1.+uDive*.8); q.c=mix(q.c,vec3(.6,.78,1.),uDive*.6); }
  else {
    float b=sin(al)*R/sqrt(1.-2./R), Lz=b*dot(cross(t,eo),vec3(0.,-1.,0.)), g=sqrt(1.-3./r)/(1.-pow(r,-1.5)*Lz); // grawitacja i Doppler
    float flat0=r/R*max(.12,abs(cos(ps))*.5+.2), mag=clamp(da*sin(al)/max(.02,flat0*sin(ps)*r/R)*.9,.12,3.), h=clamp(g*pow(9./r,.55),0.,1.7);
    if(kind<3.5){ q.c=mix(vec3(.95,.2,.05),vec3(1.,.62,.27),smoothstep(.35,.85,h)); q.c=mix(q.c,vec3(1.,.93,.84),smoothstep(.85,1.45,h)); q.b*=pow(g,3.)*mag*1.5; if(sec)q.b*=1.1; float front=dot(normalize(X.xz),normalize(eo.xz)); q.b*=mix(1.,mix(1.35,.07,smoothstep(-.12,.3,front)),uBack); } // uBack: na chwilę świeci tylko tył dysku
  }
  return q;
}

/* ---------- śnieżny mur z dwiema przerwami: śnieżki lecą zwyczajnie, prosto z ręki w miejsce swojego śladu ---------- */
vec3 toss(vec2 to,float t){ float e=sign(to.x); return mix(vec3(e*${STAND.toFixed(2)},e>0.?1.2:.85,-${HANDZ.toFixed(1)}),vec3(to,${WALL.toFixed(1)}-.12),t)+vec3(0.,(1.2+.25*sin(to.y*40.))*t*(1.-t),0.); }
Q fort(vec4 P,vec4 C){
  Q q; q.star=0.; q.sz=1.; q.p=P.xyz; q.c=C.rgb; q.b=C.a*C.a;
  if(P.w<.5){ q.p.y-=.02; q.b*=.5; q.c=vec3(.34,.56,.74); }
  else if(P.w>4.5&&P.w<5.5){
    float t=uShot.x; q.p=toss(uShot.yz,clamp(t,0.,1.))+P.xyz; q.b*=smoothstep(0.,.05,t)*step(t,.999)*.5; q.c=vec3(.86,.95,1.);
  }
  else if(P.w>5.5){ // każdy ślad jest najpierw śnieżką: id = numer + 0,5; pierwszych pięć rzuca widz, reszta leci według zegara uVol
    float id=(P.w-6.)*${HITS}., age=uHits-id, few=smoothstep(900.,30.,uHits), flash=exp(-max(age,0.)*1.1)*smoothstep(400.,40.,uHits); bool own=id<${MAN}.; vec2 to=own?uMan[clamp(int(id),0,4)]:vec2(P.z,C.r*2.55);
    float t=own?-1.:1.-(${VOL0.toFixed(2)}+${VOL1.toFixed(2)}*sqrt(max(0.,id-${MAN}.)/${BALLS - MAN}.)-uVol)/${FLY.toFixed(2)}; q.c=vec3(.9,.97,1.); gCoc=.2; gAdd=.35;
    if(age>=0.){ q.p=vec3(to,${WALL.toFixed(1)}-.1); q.b=(mix(.5,.85,few)+flash*1.2)*step(uKind,.5); q.sz=mix(1.5,3.4,few)+flash*3.; }
    else { q.p=toss(to,clamp(t,0.,1.)); q.b=step(0.,t)*step(t,1.)*step(id,${BALLS}.)*step(uKind,.5)*.85; q.sz=3.6; } }
  q.p.xz=-q.p.xz; return q; // patrzymy zza pleców dziecka
}

/* ---------- dwie przerwy między pniami: uObs = 0 dodają się fale, uObs = 1 osobno każda strona ---------- */
vec2 beam(float d,float z){ vec2 s=vec2(0.); z=max(z,.02); ${BEAM.map(([c, w]) => { const zr = Math.PI * w * w / LAM; return `{ float u=z/${zr.toFixed(4)}, w2=${(w * w).toFixed(4)}*(1.+u*u), f=${(Math.PI / LAM).toFixed(4)}*d*d/(z+${(zr * zr).toFixed(6)}/z)-.5*atan(u); s+=${c.toFixed(2)}*pow(1.+u*u,-.25)*exp(-d*d/w2)*vec2(cos(f),sin(f)); }`; }).join(' ')} return s; }
float two(float x,float z,float V){ vec2 a=beam(x-SL,z), b=beam(x+SL,z); return dot(a,a)+dot(b,b)+2.*V*dot(a,b); }
Q wave(vec4 P,vec4 C){
  const float Z0=7., ZW=${SHORE.toFixed(2)};
  Q q; q.star=0.; q.sz=1.; q.p=P.xyz; q.c=C.rgb; q.b=C.a*C.a; float k=2.*PI/${LAM.toFixed(3)}, ang=uT*2.6, t=uShot.x, live=smoothstep(0.,.06,t)*smoothstep(1.,.93,t), zp=mix(-Z0,ZW,t);
  if(P.w<.5){ // powierzchnia: faluje cała (uWave) albo tylko tam, gdzie właśnie przechodzi cząstka
    float z=P.z,h,I,see;
    if(z<0.){ h=cos(k*z-ang); I=.3*exp(z*.09)*smoothstep(11.,5.,abs(P.x)); q.p.y=h*.07; see=exp(-(z-zp)*(z-zp)*.7-P.x*P.x*.05); }
    else {
      float d1=P.x-SL, d2=P.x+SL, V=1.-uObs; vec2 b1=beam(d1,z), b2=beam(d2,z), w=vec2(cos(k*z-ang),-sin(k*z-ang)), one=dot(b1,b1)>dot(b2,b2)?b1:b2; I=dot(b1,b1)+dot(b2,b2)+2.*V*dot(b1,b2);
      h=mix(dot(one,w),dot(b1+b2,w),V); q.p.y=.2*h/(1.+.7*abs(h)); h=h/max(.05,sqrt(max(I,.0025))); I=I*.8/(1.+.35*I);
      float r=length(vec2(min(abs(d1),abs(d2)),z)); see=exp(-(r-zp)*(r-zp)*.7)*mix(1.,step(0.,P.x*uShot.w),uObs);
    }
    see=max(uWave,see*live*.95); float crest=.3+.7*pow(clamp(h*.5+.5,0.,1.),2.); q.p.y*=see; q.b*=mix(.016,.012+I*crest*1.7,see)*mix(1.,.07,smoothstep(ZW-1.6,ZW-.5,z)); /* brzeg pochłania falę */ q.c=mix(vec3(.16,.42,.62),vec3(.86,.96,1.),clamp(I*crest*1.2,0.,1.)*see); q.p.x+=(aR.y-.5)*.05;
  }
  else if(P.w>4.5&&P.w<5.5){ // elektron: jedna mgiełka, która płynie prosto jak fala przez obie przerwy, a na brzegu cała naraz znika i zostaje kropka
    float tz=Z0/(Z0+ZW); q.c=vec3(1.,.66,.3); gAdd=.85;
    if(uObs>.5){ // podejrzany leci jedną drogą
      float b=clamp(t/tz,0.,1.), a=clamp((t-tz)/(1.-tz),0.,1.); vec3 to=vec3(uShot.y,.1,ZW+(uShot.z-1.2)*${DEEP}), g=vec3(uShot.w*SL,.3,0.);
      q.p=(t<tz?mix(vec3(0.,.42,-Z0),g,b):mix(g,to,a))+P.xyz; q.b*=smoothstep(0.,.05,t)*step(t,.999)*step(P.w,5.1)*.8; q.sz=1.1;
    } else {
      vec3 g=P.xyz*10.; float s=smoothstep(0.,.3,t), x=g.x*mix(.12,2.7,s), m=zp+g.z*mix(.12,.75,s), side=x<0.?-1.:1., d=x-side*SL; // m: jak daleko zaszedł ten kawałek mgiełki
      float ph=k*m-ang, I=1.; q.p=vec3(x,mix(.42,.2,s)+g.y*mix(.1,.06,s),m);
      if(m>0.){ // za pniami: tylko to, co trafiło w przerwę, i już jako dwie nakładające się fale
        const float zr=${(Math.PI * BEAM[0][1] ** 2 / LAM).toFixed(3)}; float r=m, D, z;
        if(fract(aR.x*17.)<.6){ D=d*sqrt(1.+r*r/(zr*zr)); z=r-D*D/(2.*(r+zr*zr/r)); } else { D=d*.5+(aR.y+aR.z+aR.w-1.5)*.95*r; z=sqrt(max(r*r-D*D,0.)); }
        q.p.x=side*SL+D; q.p.z=z; I=min(two(q.p.x,max(z,.05),1.)/max(two(q.p.x,max(z,.05),0.),.02),2.)*smoothstep(1.25,.95,abs(d))*mix(1.1,2.,r/ZW)*smoothstep(ZW+.5,ZW-.2,z);
      } else I=mix(1.,.15,smoothstep(-.35,0.,m)*smoothstep(.95,1.25,abs(d)));
      q.b*=I*mix(1.,.12+1.5*pow(.5+.5*cos(ph),2.),s)*mix(.3,1.,s)*smoothstep(0.,.05,t)*smoothstep(1.,.96,t)*.5; q.sz=1.05;
    }
  }
  else if(P.w>5.5){ // kropki na brzegu
    float id=(P.w-6.)*${HITS}., age=uHits-id, few=smoothstep(900.,30.,uHits), flash=exp(-max(age,0.)*1.1)*smoothstep(400.,40.,uHits); q.p=vec3(uKind<1.5?P.x:P.y,.05,ZW+(C.r*2.55-1.2)*${DEEP});
    q.b=step(0.,age)*(mix(.24,.85,few)+flash*1.2)*step(id,uHits)*step(.5,uKind); q.sz=mix(1.,3.,few)+flash*mix(3.,7.,smoothstep(12.,2.,uHits)); q.c=vec3(1.,.64,.27); gCoc=.2; gAdd=.5;
  }
  if(P.w<2.5){ float L=uObs*2.6/(.6+dot(q.p-uLamp,q.p-uLamp)*.9); q.c=mix(q.c,vec3(1.,.66,.32),clamp(L*.8,0.,.92)); q.b*=1.+L*(P.w>.5&&P.w<1.5?2.4:.5); }
  return q;
}

/* ---------- przestrzeń jako siatka, którą wygina masa ---------- */
float dip(float r){ float e=max(uMass-1.,0.); return -min(uMass,1.)*3.3/sqrt(1.+r*r/2.6)-e*7./sqrt(1.+r*r*2.2); }
vec2 orbit(float s){ float f=clamp(s,0.,1.)*254.; int i=int(f); return mix(texelFetch(uPath,ivec2(i,0),0).xy,texelFetch(uPath,ivec2(i+1,0),0).xy,fract(f)); }
Q space(vec4 P,vec4 C){
  Q q; q.star=0.; q.sz=1.; q.p=P.xyz; q.c=C.rgb; q.b=C.a*C.a; float w=P.w, e=clamp(uMass-1.,0.,1.);
  if(w<2.5&&(w<.5||w>1.5)){
    float r=length(P.xz); q.p.xz*=1.-min(uMass,1.6)*.34*exp(-r*r*.11)*smoothstep(0.,.8,r); float y=dip(length(q.p.xz)); q.p.y=y; float t=clamp(-y*.42,0.,1.);
    if(w<.5){ q.c=mix(q.c,vec3(.6,.88,1.),t*.7); q.b*=1.+t*.7; }
    else { float ph=uClkA-uClkB*2.6/(1.+r*r*.16), on=pow(.5+.5*cos(ph),8.); q.p+=normalize(aR.xyz-.5+1e-4)*pow(fract(aR.w*7.31),.6)*(.05+.06*on)+vec3(0.,.05,0.); q.b*=(.05+.55*on)*uWave; q.sz=1.+.8*on; gAdd=.5; q.c=mix(vec3(1.,.72,.4),vec3(1.,.93,.78),on); }
  }
  else if(w<1.5){ float R=1.28*pow(min(uMass,1.),.34)*(1.-.8*e), a=uT*.16; vec3 n=P.xyz; n.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*n.xz; vec3 O=vec3(0.,dip(0.)+R*.92,0.); q.p=O+n*R;
    float sun=max(dot(n,normalize(vec3(-.75,.5,.42))),0.), rim=pow(1.-abs(dot(n,normalize(uCam-q.p))),3.); q.b=(.012+.3*sun*sun)*smoothstep(-.05,.12,dot(n,normalize(uCam-q.p)))*smoothstep(0.,.06,uMass)*(1.-e); q.c=mix(q.c,vec3(.45,.72,1.),rim*.7); q.b+=rim*.1*(1.-e)*smoothstep(0.,.06,uMass); }
  else if(w<4.5){
    bool line=w<3.5; float s=line?P.x:uSat; vec2 o=orbit(s), T=normalize(orbit(s+.006)-orbit(s-.006)+1e-5); float shut=smoothstep(.93,1.,uMass), ends=mix(smoothstep(.2,.32,s)*smoothstep(1.,.93,s),1.,shut); vec3 c=vec3(o.x,dip(length(o))+.1,o.y);
    if(line){ float d=fract(uSat-s); if(shut<.5&&s>uSat) d=1.; q.p=c+vec3(P.y,0.,P.z)*.022; q.b*=(.16+1.1*exp(-d*9.))*ends; q.c=mix(q.c,vec3(1.,.92,.75),exp(-d*20.)); gAdd=.6; }
    else { q.p=c+vec3(T.x*P.x-T.y*P.z,P.y+.16,T.y*P.x+T.x*P.z)*1.9; q.b*=ends*1.5; q.sz=.8; }
    q.b*=1.-e;
  }
  else { q.star=1.; q.b*=.8+.35*sin(uT*(1.+3.*aR.x)+aR.y*40.); }
  if(w<.5||w>1.5){ float R=1.28*pow(min(uMass,1.),.34)*(1.-.8*e); vec3 O=vec3(0.,dip(0.)+R*.92,0.),d=q.p-uCam; float l=length(d); d/=l; float s=dot(O-uCam,d); if(s<l) q.b*=mix(1.,smoothstep(R*.96,R*1.01,length(uCam+d*s-O)),smoothstep(0.,.06,uMass)*(1.-e)); } // planeta zasłania to, co za nią
  return q;
}

Q flower(vec4 P,vec4 C){
  Q q; q.p=P.xyz; q.c=C.rgb; q.b=C.a*C.a; q.star=0.; q.sz=1.;
  if(P.w>=0.){
    float n=P.w, a=n*uAng, r=.105*sqrt(n); vec2 d=vec2(cos(a),sin(a)); vec3 l=P.xyz;
    if(n>=${FL}.){ float o=smoothstep(0.,1.,clamp(uLock*1.6-fract(n*.618)*.6,0.,1.)); float s=l.x; l=vec3(s*mix(.18,1.,o),l.y+(1.-o)*s*.75,l.z*mix(.35,1.,o)); q.b*=mix(.22,1.,o); }
    else if(uArm>=0.){ float k=mod(mod(n,uArmN)*(uArmN<60.?21.:34.),uArmN), e=uArm-k*.5, on=e<0.?0.:max(exp(-e*.8),.42*(1.-mod(k,2.)))*smoothstep(uArmN*.5+4.,uArmN*.5+2.5,uArm); q.b=q.b*mix(1.,.5,min(1.,uArm))+on*.55*C.a; q.c=mix(q.c,vec3(1.,.95,.8),on*.85); l.y+=on*.08; }
    q.p=vec3(d.x*(r+l.x)-d.y*l.z, l.y-.028*r*r+.5+.02*sin(uT*.9-r*1.6), d.y*(r+l.x)+d.x*l.z);
  }
  else if(P.w>-1.5) q.p+=vec3(sin(uT*.2+aR.x*40.),sin(uT*.27+aR.y*40.),cos(uT*.22+aR.z*40.))*.5;
  else q.p.y+=.5;
  return q;
}

mat2 rot(float a){ return mat2(cos(a),sin(a),-sin(a),cos(a)); }
/* ---------- Układ Słoneczny: uPl = miejsce, kąt i promień planety. Wszystko obiega Słońce i obraca się przeciwnie do zegara (patrząc z północy),
   tylko Wenus kręci się na odwrót, a Uran leży na boku. Tempo obrotów planet w prawdziwych proporcjach ---------- */
const float SPIN[8]=float[8](.0035,-.0009,.21,.2,.5,.47,.29,.31);
Q solar(vec4 P,vec4 C){
  Q q; q.star=0.; q.sz=1.; q.c=C.rgb; q.b=C.a*C.a; q.p=P.xyz; float w=P.w; const float SR=${SUNR.toFixed(2)};
  if(w<.5){ vec3 n=P.xyz; n.xz=rot(-uT*.05)*n.xz; float g=vn(n*7.+vec3(0.,0.,uT*.22)), g2=vn(n*19.-uT*.3), mu=dot(n,normalize(uCam-n*SR)), h=clamp(g*.9+g2*.7-.35+.3*mu,0.,1.); q.p=n*SR*(1.+.015*g2); q.c=mix(vec3(1.,.4,.07),vec3(1.,.84,.46),h); q.b=smoothstep(0.,.12,mu)*(.05+.3*h*h)*(.45+.55*mu); q.sz=1.3; }
  else if(w<8.5){ int i=int(w-.5); vec4 o=uPl[i]; vec3 n=P.xyz; n.xz=rot(-uT*SPIN[i])*n.xz; if(i==5) n.xy=rot(.47)*n.xy; if(i==6) n.xy=rot(1.71)*n.xy; vec3 O=vec3(o.x,0.,o.y); float day=dot(n,-normalize(O)); q.p=O+n*o.w; q.b*=(smoothstep(-.12,.45,day)*.95+.03)*smoothstep(-.02,.2,dot(n,normalize(uCam-O)))*(i<4?.13:.2); q.sz=.8; }
  else if(w<9.5){ float l=fract(aR.x+uT*(.05+.06*aR.y)), a=vn(P.xyz*3.+uT*.1); q.p=P.xyz*SR*(1.+l*(.35+.9*a*a)); q.b*=(1.-l)*(1.-l)*.4; }
  else if(w<18.5){ vec4 o=uPl[int(w-9.5)]; float a=P.x*2.*PI, d=fract((o.z-a)/(2.*PI)); q.p=vec3(cos(a)*P.y,0.,-sin(a)*P.y)+(aR.xyz-.5)*.02; q.b*=.2+1.5*exp(-d*6.); q.sz=.8; gAdd=.6; }
  else if(w<25.){ float a=P.y*2.*PI+uYr*2.*PI*pow(P.x/2.05,-3.); q.p=vec3(cos(a)*P.x,P.z,-sin(a)*P.x); }
  else if(w<35.){ vec4 o=uPl[5]; float a=P.y*2.*PI-uT*.4; vec3 r=vec3(cos(a)*P.x,P.z,sin(a)*P.x)*o.w; r.xy=rot(.47)*r.xy; vec3 O=vec3(o.x,0.,o.y), s=normalize(O); float t=dot(r,s); q.p=O+r; if(t>0.&&length(r-s*t)<o.w) q.b*=.1; vec3 v=normalize(uCam-O); float b=dot(r,v); if(b<0.&&length(r-v*b)<o.w) q.b=0.; q.b*=.3; q.sz=.7; }
  else if(w<45.){ q.star=1.; q.b*=.8+.35*sin(uT*(1.+3.*aR.x)+aR.y*40.); }
  else { vec4 o=uPl[2]; float a=P.x*2.*PI, r=.3+.02*sin(uT*2.4)+P.y*.007; vec3 z=normalize(uCam-vec3(o.x,0.,o.y)), x=normalize(cross(vec3(0.,1.,0.),z)), y=cross(z,x); q.p=vec3(o.x,0.,o.y)+(x*cos(a)+y*sin(a))*r; q.b*=uMark; q.sz=.7; gAdd=.6; }
  return q;
}

/* ---------- lot: uEta to pospieszność (rapidity). Gwiazdy zbiegają się przed statkiem i zmieniają barwę według wzorów Einsteina ---------- */
Q ride(vec4 P,vec4 C){
  Q q; q.star=0.; q.sz=1.; q.c=C.rgb; q.b=C.a*C.a;
  if(P.w>3.5){ vec3 O=vec3(.02*sin(uT*.7),-.42+.03*sin(uT*.9),-3.6); gAdd=1.; q.sz=.24; if(aR.w<.3){ q.p=O+P.xyz; q.b=.5; } else { float l=fract(aR.x+uT*(1.2+aR.y)), a=aR.z*6.2832; q.p=O+vec3(cos(a),sin(a),0.)*(.012+.05*l)*sqrt(aR.y)+vec3(0.,-.06*l,.05+l*(.25+1.1*uEng)); q.c=mix(vec3(1.,.9,.62),vec3(1.,.36,.1),l); q.b=(.05+.6*uEng)*pow(1.-l,2.); } return q; }
  bool far=P.w>.5; vec3 p=P.xyz; float al=float(gl_VertexID%8)/7., sh=sinh(uEta), ch=cosh(uEta);
  if(!far){ p.z=mod(p.z+uTrav,200.)-190.; q.b*=smoothstep(-190.,-120.,p.z)*mix(1.,.35+.65*al,min(1.,uEta)); p.z-=(1.-al)*(.02+1.7*min(1.,uEta)); }
  float d=length(p), c=-p.z/d, t2=2.*atan(exp(-uEta)*tan(acos(clamp(c,-.9999,.9999))*.5)), D=ch+sh*c, x=log2(D);
  q.p=vec3(normalize(p.xy+1e-4)*sin(t2),-cos(t2))*d; q.c=mix(q.c,vec3(.5,.72,1.),clamp(x*.55,0.,.85)); q.c=mix(q.c,vec3(1.,.2,.06),clamp(-x*1.1,0.,.95));
  q.b*=clamp(pow(D,1.4),.004,2.4)*mix(1.,.3,clamp(uEta*.5,0.,1.)); q.sz=far?2.4:.95; return q;
}

/* ---------- atom: uZoom 0 chmura elektronów, 1 jądro, 2 kwarki w protonie ---------- */
const vec3 NC[12]=vec3[12](${NUC.map(v3).join(',')});
vec3 quark(int j){ float a=uT*(1.1+.23*float(j))+float(j)*2.094, b=uT*.83+float(j)*1.7; return vec3(cos(a),sin(a)*cos(b),sin(a)*sin(b))*(.24+.05*sin(uT*1.7+float(j)*2.)); }
Q atom(vec4 P,vec4 C){
  Q q; q.star=0.; q.sz=1.; q.c=C.rgb; q.b=C.a*C.a; q.p=P.xyz; float w=P.w, z1=clamp(uZoom,0.,1.), z2=clamp(uZoom-1.,0.,1.), sN=1.15*exp(5.6*(z1-1.))*mix(1.,3.9,z2*z2*(3.-2.*z2)); vec3 c0=NC[0]*z2;
  if(w<.5){ float e=exp(5.6*z1); q.p*=e; q.p.xz=rot(uT*.07)*q.p.xz; q.b*=(1.-smoothstep(.2,.72,z1))*(.1+.75*step(.74,fract(aR.x*7.+floor(uT*4.+aR.y*4.)*.618034))); q.sz=mix(.85,1.7,z1); q.b*=mix(smoothstep(-.1,.9,length(P.xyz)),1.6,smoothstep(0.,.25,z1)); gAdd=.8; }
  else if(w<12.5){ int i=int(w-.5); vec3 n=P.xyz, c=(NC[i]-c0)*(1.+.02*sin(uT*3.+float(i)*2.)); vec3 O=c*sN; q.p=O+n*.52*sN; vec3 v=normalize(uCam-q.p); float mu=dot(n,v), l=max(dot(n,normalize(vec3(-.5,.75,.5))),0.); float near=smoothstep(.3,.8,z1);
    if(i==0){ float r=pow(1.-abs(mu),2.5); q.b=mix((.02+.24*l*l)*smoothstep(-.05,.15,mu),.012+.2*r,z2)*near; } else q.b=(.02+.24*l*l)*smoothstep(-.05,.15,mu)*near*(1.-smoothstep(.25,.8,z2)); q.sz=mix(1.4,1.,z2); gAdd=.4*z2; }
  else if(w<25.){ int j=int(w-19.5); q.p=(quark(j)+P.xyz*.022)*sN; float r2=dot(P.xyz,P.xyz); q.b=smoothstep(.35,.9,z2)*(.06+.6*exp(-r2*.6)); q.sz=1.2; gAdd=.9; }
  else if(w<35.){ int j=int(w-29.5); vec3 a=quark(j); float t=P.x, k=sin(PI*t); q.p=(a*t+vec3(P.yz,P.y*P.z)*.012*(1.+k)+.02*k*vec3(sin(t*20.-uT*6.),cos(t*17.+uT*5.),sin(t*13.+uT*4.)))*sN; q.b*=smoothstep(.45,1.,z2)*(.25+.35*sin(t*26.-uT*9.)); gAdd=.9; }
  else if(w<45.){ q.b*=.6+.3*sin(uT*aR.x+aR.y*40.); }
  else { q.p=P.xyz*mix(.02,.35,z1)*sN*mix(3.,1.,z1); q.b*=(1.-smoothstep(.45,.85,z1))*(.5+.1*sin(uT*2.)); q.sz=.7; gAdd=.9; }
  return q;
}

Q shape(int T,vec4 P,vec4 C){
  if(T==11) return solar(P,C); if(T==12) return ride(P,C); if(T==13) return atom(P,C);
  if(T==1) return flake(P,C); if(T==4) return hole(P,C); if(T==5) return fort(P,C); if(T==10) return wave(P,C); if(T==6) return flower(P,C); if(T==9) return space(P,C);
  if(T==2){ Q q; q.p=P.xyz; q.c=C.rgb; q.b=C.a*C.a; q.star=0.; q.sz=1.; if(P.w>1.5&&P.w<2.5){ q.star=1.; q.b*=.8+.35*sin(uT*(1.+3.*aR.x)+aR.y*40.); } else { float a=-uT*.018; /* ramiona ciągną się z tyłu */ q.p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*q.p.xz; if(P.w>3.5){ q.b*=.75+.25*sin(uT*2.); if(uRoad>0.){ float s=aR.x*2.-1., g=exp(-pow((fract(uT*.22)*2.4-1.2-s)*9.,2.)); q.p=mix(q.p,vec3(s*11.,.35+(aR.y-.5)*.05,(aR.z-.5)*.05),uRoad); q.b=mix(q.b,.2+.7*g,uRoad); q.sz=mix(1.,1.2+g,uRoad); gAdd=.7*uRoad; } } q.p.x*=mix(1.,.03,uSq); q.b*=mix(1.,.3,uSq*uSq); } return q; }
  if(T==3){ Q q; q.p=P.xyz; q.c=C.rgb; q.b=C.a*C.a; q.star=0.; q.sz=1.; if(P.w>3.5){ q.b*=.32+.08*sin(uT*2.); q.c=vec3(1.,.55,.2); q.p*=1.+uEx; } else { q.p*=1.+uEx; float far=length(q.p-uCam), k=uEx*(.72-.45*uDark)*smoothstep(12.,58.,far); q.c=mix(q.c,vec3(1.,.16,.04),clamp(k*1.9,0.,.95)); q.b*=1.-clamp(k*1.3,0.,.97); if(uDark>0.&&aR.x<.45){ float n=smoothstep(.0,.5,C.r-.25); q.c=mix(q.c,vec3(.36,.24,1.),uDark); q.b=mix(q.b,.008+.034*n,uDark); q.sz=mix(1.,9.,uDark*uDark); gAdd=uDark; } } return q; }
  return land(T,P,C);
}

void main(){
  Q q; float fly=0.;
  if(uTA==uTB) q=shape(uTA,aP,aC);
  else {
    Q A=shape(uTA,aP,aC), B=shape(uTB,bP,bC); bool conv=uTA==6&&bP.w>9.;
    if(conv){ // kwiat zbiega się w ziarno, z którego za chwilę wyrośnie drzewo
      float i=clamp(uMix*1.7-aR.x*.7,0.,1.); i=i*i*(3.-2.*i); float a=i*i*3.2; vec3 f=A.p; f.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*f.xz;
      q.p=mix(f,uTB==7?B.p:mix(vec3(0.,.3,0.),B.p,smoothstep(.75,1.,i)),i); q.c=mix(A.c,B.c,i*i); q.b=mix(A.b,B.b,i); q.star=0.; q.sz=1.;
    } else {
      float dl=aR.x*.75+.25*clamp(length(aP.xz)/14.,0.,1.), t=clamp(uMix*1.75-dl*.75,0.,1.); t=t*t*t*(t*(t*6.-15.)+10.); fly=sin(PI*t);
      q.p=mix(A.p,B.p,t); vec3 s=q.p*.42; float Tm=uT*.35; // przepływ ABC: bezźródłowy, więc chmura płynie, a nie puchnie
      q.p+=fly*1.7*vec3(sin(s.z+Tm)+cos(s.y),sin(s.x+Tm*.8)+cos(s.z),sin(s.y-Tm)+cos(s.x))*(.5+aR.y);
      q.c=mix(A.c,B.c,t); q.b=mix(A.b,B.b,t); q.star=mix(A.star,B.star,t); q.sz=mix(A.sz,B.sz,t);
    }
  }
  vec4 v=uV*vec4(q.p,1.); gl_Position=uPr*v; float z=max(-v.z,.05), px=uH*uPr[1][1]*.5;
  float s=mix(uSize*q.sz*(.6+.9*aR.z)*px/z, (.8+2.*q.b)*uH/1000., q.star);
  float lot=uTA==uTB?0.:sqrt(sin(PI*clamp(uMix,0.,1.))), coc=gCoc*uAper*abs(z-uFocus)/z*uH/1000.*(1.-q.star)*(1.-.9*lot), lim=uH*mix(.03,.005,lot); s=min(s,lim); // w locie małe punkty: to one kosztują najwięcej
  float S=clamp(sqrt(s*s+coc*coc),1.35,lim), e=q.b*(s*s)/(S*S); if(-v.z<.15) e=0.;
  e*=mix(exp(-max(0.,z-8.)*uFog),1.,q.star);
  vC=vec4(q.c*q.c*e*uExpo*(1.+fly*.35), min(1.,s*s/(S*S))*(1.-gAdd)); vS=S; gl_PointSize=S;
  if(!(e>=.0004&&e<1e4)) gl_Position=vec4(2.,2.,2.,1.); // także gdyby gdzieś wyszło NaN
}`;
const POINT_FS = `
in vec4 vC; in float vS; uniform float uOcc; out vec4 o;
void main(){ float d=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,mix(.15,.75,clamp(vS/14.,0.,1.)),d); if(a<=0.)discard; o=vec4(vC.rgb*a*3.2,vC.a*a*uOcc); }`;
const pointsFor = {}, order = (a, b) => pointsFor[a + '_' + b] ||= begin(`const int uTA=${a},uTB=${b};` + POINT_VS, POINT_FS), points = (a, b) => finish(order(a, b));
const PAR = gl && gl.getExtension('KHR_parallel_shader_compile'), ready = q => !!q.u || !PAR || gl.getProgramParameter(q.p, PAR.COMPLETION_STATUS_KHR);

const QUAD = `out vec2 v; void main(){ v=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(v*2.-1.,0.,1.); }`;
let SKY, DOWN, UP, FINAL, empty, rnd, flTex, lensTex; const vaos = {}, bufs = [];
function initGL() {
  SKY = prog(QUAD, `in vec2 v; out vec4 o; uniform vec3 uX,uY,uZ,uZen,uHor,uSunC,uSun; uniform vec2 uTan; uniform float uSh,uFlat,uWarm; uniform vec3 uEye,uGnd;
void main(){ vec2 p=(v*2.-1.-vec2(uSh,0.))*uTan; vec3 d=normalize(uX*p.x+uY*p.y-uZ); float h=d.y; vec3 c=mix(uHor,uZen,smoothstep(-.02,.42,h)); if(uFlat<.5&&h<0.){ vec2 g=uEye.xz+d.xz*(uEye.y/max(-h,.002))-${`vec2(${FP[0].toFixed(2)},${FP[2].toFixed(2)})`}; float r2=dot(g,g), L=uWarm/(1.+r2*.13)*1.35/(1.+r2*.22); float wr=clamp(L*1.8,0.,1.); vec3 s=(uGnd*(1.+L*1.2)*vec3(1.,1.-.45*wr,1.-.88*wr)+vec3(1.,.24,.04)*L*.2)*exp(-sqrt(r2)*.045)*smoothstep(.35,1.4,sqrt(r2)); c=mix(s,c,smoothstep(-.035,0.,h)); }
 float s=max(dot(d,normalize(uSun)),0.); c+=uSunC*(pow(s,7.)*.32+pow(s,60.)*.5+pow(s,900.)*1.2)*smoothstep(-.12,.02,h); o=vec4(c,1.); }`);
  DOWN = prog(QUAD, `in vec2 v; out vec4 o; uniform sampler2D uS; uniform vec2 uP; void main(){ vec3 c=texture(uS,v).rgb*4.; for(int i=0;i<4;i++){ vec2 d=vec2(i&1,i>>1)*2.-1.; c+=texture(uS,v+d*uP).rgb; } o=vec4(min(c/8.,vec3(40.)),1.); }`);
  UP = prog(QUAD, `in vec2 v; out vec4 o; uniform sampler2D uS; uniform vec2 uP; uniform float uK; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 d=vec2(i&1,i>>1)*2.-1.; c+=texture(uS,v+d*uP*.5).rgb*2.; c+=texture(uS,v+(i<2?vec2(d.x,0.):vec2(0.,d.x))*uP).rgb; } o=vec4(c/12.*uK,1.); }`);
  FINAL = prog(QUAD, `in vec2 v; out vec4 o; uniform sampler2D uS,uB; uniform float uBl,uT,uDim; uniform vec2 uRes;
float h(vec2 p){ p=fract(p*vec2(443.897,441.423)); p+=dot(p,p+19.19); return fract(p.x*p.y); }
void main(){ vec3 c=(texture(uS,v).rgb+texture(uB,v).rgb*uBl)*uDim; vec2 q=v-.5; c*=1.-dot(q,q)*.75; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); c=pow(clamp(c,0.,1.),vec3(1./2.2)); c+=(h(v*uRes*.37+fract(uT)*7.)-.5)*.022; o=vec4(c,1.); }`);
  rnd = gl.createBuffer(); const d = new Uint8Array(N * 4); for (let i = 0; i < d.length; i++) d[i] = R() * 256; gl.bindBuffer(gl.ARRAY_BUFFER, rnd); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); empty = gl.createVertexArray();
  flTex = tex(gl.TEXTURE_2D, gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, 256, 256, 0, gl.RG, gl.FLOAT, new Float32Array(256 * 256 * 2));
}
function tex(t, f) { const x = gl.createTexture(); gl.bindTexture(t, x); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_R, gl.CLAMP_TO_EDGE]]) gl.texParameteri(t, k, v); return x; }
function upload(i, f) { const p = gl.createBuffer(), c = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, p); gl.bufferData(gl.ARRAY_BUFFER, f.p, gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, c); gl.bufferData(gl.ARRAY_BUFFER, f.c, gl.STATIC_DRAW); bufs[i] = [p, c]; }
function vao(a, b) { const k = a + '_' + b; if (vaos[k]) return vaos[k]; const v = vaos[k] = gl.createVertexArray(); gl.bindVertexArray(v);
  const at = (l, buf, t, n) => { gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, t, n, 0, 0); };
  at(0, bufs[a][0], gl.FLOAT, false); at(1, bufs[a][1], gl.UNSIGNED_BYTE, true); if (a !== b) { at(2, bufs[b][0], gl.FLOAT, false); at(3, bufs[b][1], gl.UNSIGNED_BYTE, true); } at(4, rnd, gl.UNSIGNED_BYTE, true); return v; }

const flData = new Float32Array(256 * 256 * 2);
function sendFlake(f) { for (const i of f.cells) { flData[i * 2] = f.when[i]; flData[i * 2 + 1] = f.when[i] ? f.s[i] : 0; } gl.bindTexture(gl.TEXTURE_2D, flTex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, 256, gl.RG, gl.FLOAT, flData); }
/* Tor satelity. Startuje zawsze tak samo; zmienia się tylko masa planety. Bez masy to prosta, z pełną masą okrąg. */
let pathTex = null, pathFor = -1; const pathD = new Float32Array(256 * 2);
function sendPath(M) { M = Math.min(1, M); if (pathTex && Math.abs(M - pathFor) < 1e-5) return; pathFor = M; const T = Math.PI * ORBIT, h = T / 128 / 8, GM = M * ORBIT;
  for (const dir of [1, -1]) { let x = 0, z = ORBIT, vx = 1, vz = 0; const acc = () => { const r3 = Math.pow(x * x + z * z, 1.5); return [-GM * x / r3, -GM * z / r3]; }; let a = acc(); for (let i = 0; i <= 128; i++) { const k = dir > 0 ? Math.min(255, 127 + i) : 127 - i; if (k >= 0) { pathD[k * 2] = x * dir; pathD[k * 2 + 1] = z; } for (let j = 0; j < 8; j++) { vx += a[0] * h / 2; vz += a[1] * h / 2; x += vx * h; z += vz * h; a = acc(); vx += a[0] * h / 2; vz += a[1] * h / 2; } } }
  if (!pathTex) { pathTex = tex(gl.TEXTURE_2D, gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, 256, 1, 0, gl.RG, gl.FLOAT, pathD); } else { gl.bindTexture(gl.TEXTURE_2D, pathTex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 256, 1, gl.RG, gl.FLOAT, pathD); } }
function sendLens(d) { lensTex = tex(gl.TEXTURE_3D, gl.LINEAR); gl.texImage3D(gl.TEXTURE_3D, 0, gl.R16F, LW, LH, LD, 0, gl.RED, gl.FLOAT, d); }

/* ---------- bufory obrazu i ochrona karty ---------- */
let budget = LITE ? 1.1e6 : 2.2e6, W = 0, H = 0, rt = [];
function target(w, h) { const t = tex(gl.TEXTURE_2D, gl.LINEAR); if (HDR) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; }
function resize() { const cw = Math.max(1, innerWidth), ch = Math.max(1, innerHeight), dpr = Math.min(devicePixelRatio || 1, 2), k = Math.min(dpr, Math.sqrt(budget / (cw * ch))), w = Math.max(2, Math.round(cw * k)), h = Math.max(2, Math.round(ch * k)); if (w === W && h === H) return;
  W = cv.width = w; H = cv.height = h; for (const r of rt) { gl.deleteTexture(r.t); gl.deleteFramebuffer(r.f); } rt = [target(w, h)]; for (let i = 1; i <= 6; i++) rt.push(target(Math.max(1, w >> i), Math.max(1, h >> i))); }

/* =====================================================================  Ujęcia kamery  */
const holeR = () => { const e = S.dive * S.dive * (3 - 2 * S.dive); return mix(BH_FAR, BH_NEAR, e); };
const night = { gnd: [.011, .033, .055], occ: .55, fog: .03, size: .026, bloom: .42, zen: [.0012, .003, .008], hor: [.0045, .016, .023], sun: [0, 0, 0], dir: [-.6, .2, -1] };
const space = c => ({ flat: 1, occ: 0, fog: 0, zen: c, hor: c, sun: [0, 0, 0], dir: [0, 0, -1] });
const dawn = { gnd: [.0065, .003, .0022], occ: .8, fog: .01, size: .04, bloom: .42, zen: [.004, .009, .024], hor: [.05, .02, .014], sun: [.34, .13, .035], dir: [.6, .045, -1] };
const treeK = () => clamp(S.age, .1, 1);
const VIEW = {
  czern:     t => ({ ...night, cam: [1.9 + m.sx * .2, .92 - m.sy * .06, 4.1], at: [FP[0], .5, FP[2]], fov: 40, focus: 3.6, aper: 5, expo: 1.1 }),
  zar:       t => ({ ...night, cam: [1.75 + m.sx * .3 + Math.sin(t * .09) * .08, .8 - m.sy * .1, 3.5], at: [FP[0] - .45, .72, FP[2]], fov: 40, focus: 2.9, aper: 3.4, expo: 1.1 }),
  ziarnko:   t => ({ ...night, cam: [1.95 + m.sx * .15 + Math.sin(t * .1) * .05, 1.75 - m.sy * .05, 3.0], at: [FP[0] - .08, .16, FP[2] + .1], fov: 30, focus: 2.95, aper: 4.5, expo: 1.15 }),
  ogien:     t => ({ ...night, cam: [.4 + m.sx * 1.1 + Math.sin(t * .07) * .35, 1.3 - m.sy * .25, 9.4], at: [.35, 2.75, 0], fov: 44, focus: 9, aper: 4.5, expo: 1.1 }),
  blisko:    t => ({ ...night, cam: [1.5 + m.sx * .5 + Math.sin(t * .09) * .15, .85 - m.sy * .12, 5.2], at: [.5, .95, .4], fov: 40, focus: 4.5, aper: 3, expo: 1.1 }),
  platek:    t => ({ flat: 1, occ: .12, fog: 0, cam: [m.sx * .8, -m.sy * .5, W < H ? 12 : 9.4], at: [0, W < H ? -.9 : 0, 0], shift: .14, fov: 42, focus: 9.4, aper: 26, expo: 1.05, size: .024, bloom: .55, zen: [.002, .006, .014], hor: [.004, .009, .015], sun: [0, 0, 0], dir: [0, 0, -1] }),
  neutrina:  t => ({ ...night, cam: [.9 + m.sx * 1.4 + Math.sin(t * .06) * .5, .75 - m.sy * .3, 8.2], at: [.1, 2.5, 0], fov: 50, focus: 8, aper: 4, expo: 1.25, zen: [.0008, .003, .012], hor: [.002, .011, .034], fog: .02 }),
  galaktyka: t => ({ ...space([.003, .004, .009]), cam: [Math.sin(.5 + m.sx * .35 - t * .012) * 13.2, 6.4 - m.sy * 2.6, Math.cos(.5 + m.sx * .35 - t * .012) * 13.2], at: [0, -.4, 0], shift: .1, fov: 46, focus: 14, aper: 4, expo: .66, size: .021, bloom: .62 }),
  ziarenko:  t => { const a = Math.log(6.1 / 1.1) / Math.tan(.27) - S.t * .018, x = Math.cos(a) * 6.1, z = Math.sin(a) * 6.1; return { ...space([.003, .004, .009]), cam: [x * 1.35 + m.sx * .5, 1.5 - m.sy * .5, z * 1.35 + .6], at: [x * .9, 0, z * .9], shift: .1, fov: 44, focus: 2.8, aper: 9, expo: .6, size: .011, bloom: .62 }; },
  siec:      t => ({ ...space([.0016, .0018, .005]), cam: [Math.sin(t * .02 + m.sx * .4) * 13, 2.2 - m.sy * 2.4, Math.cos(t * .02 + m.sx * .4) * 13], at: [0, -.3, 0], fov: 58, focus: 13, aper: 5, expo: 1.35, fog: .012, size: .034, bloom: .7 }),
  dziura:    t => { const r = holeR() * BH, a = m.sx * .5 + t * .01, e = .16 - m.sy * .16; return { ...space([.0015, .002, .004]), cam: [Math.sin(a) * Math.cos(e) * r, Math.sin(e) * r, Math.cos(a) * Math.cos(e) * r], at: [0, 0, 0], shift: .12, fov: 36 + 14 * S.dive, focus: r, aper: 0, expo: .74 + .1 * S.dive, size: .024 - .006 * S.dive, bloom: .55 }; },
  fala:      t => ({ occ: .55, fog: .012, cam: [m.sx * 1.5 + Math.sin(t * .06) * .3, (W < H ? 9 : 7) - m.sy * .9, 13.4], at: [0, W < H ? -1.7 : .9, -4], shift: .13, fov: W < H ? 47 : 32, focus: 17, aper: 3, expo: 1.1, size: .026, bloom: .45, zen: [.0012, .003, .008], hor: [.0045, .016, .023], sun: [0, 0, 0], dir: [0, 0, -1] }),
  pnie:      t => ({ occ: .22, fog: .008, cam: [m.sx * 1.2 + Math.sin(t * .06) * .3, (W < H ? 12.5 : 7.2) - m.sy * .8, W < H ? 17.5 : 13.8], at: W < H ? [0, 0, 5.2] : [0, .6, 2.6], shift: .19, fov: W < H ? 56 : 42, focus: 14.5, aper: 4, expo: 1.1, size: .026, bloom: .5, zen: [.002, .006, .012], hor: [.004, .015, .026], sun: [0, 0, 0], dir: [0, 0, -1] }),
  uklad:     t => { const a = .5 + m.sx * .3 + t * .01; return { ...space([.0016, .0024, .006]), cam: [Math.sin(a) * 16.8, 8.2 - m.sy * 2.4, Math.cos(a) * 16.8], at: [0, W < H ? -2.6 : -.7, 0], shift: .15, fov: 44, focus: 15, aper: 3, expo: 1.05, size: .022, bloom: .62 }; },
  neptun:    t => { const [r, a] = planetAt(7, S.yr), u = [Math.cos(a), -Math.sin(a)], w = W < H, k = w ? 2.9 : 1.5, s = (w ? 1.1 : 1.8) + m.sx * .25 - t * .006, c = [u[0] * (r + k) - u[1] * s, .55 - m.sy * .4, u[1] * (r + k) + u[0] * s], d = Math.hypot(k, s), e = Math.hypot(r + k, s), q = [-k / d - (r + k) / e, s / d + s / e];
    return { ...space([.0016, .0024, .006]), cam: c, at: [c[0] + (u[0] * q[0] + u[1] * q[1]) * 1.5, w ? -.12 : .22, c[2] + (u[1] * q[0] - u[0] * q[1]) * 1.5], shift: w ? 0 : .14, fov: 44, focus: d, aper: 3, expo: 1.05, size: .012, bloom: .62 }; },
  okrazenia: t => { const a = .7 + m.sx * .3 + t * .01; return { ...space([.0016, .0024, .006]), cam: [Math.sin(a) * 7.6, 4.9 - m.sy * 1.4, Math.cos(a) * 7.6], at: [0, W < H ? -1.4 : -.35, 0], shift: .17, fov: 42, focus: 8.6, aper: 5, expo: 1.05, size: .015, bloom: .62 }; },
  lot:       t => ({ ...space([.0012, .0016, .0045]), cam: [m.sx * .3, .1 - m.sy * .22, .2], at: [m.sx * .3, W < H ? -2.2 : 0, -10], shift: .16, fov: 58, focus: 40, aper: 0, expo: 1.1, size: .06, bloom: .7 }),
  scisk:     t => ({ ...space([.003, .004, .009]), cam: [m.sx * 1.6, 18 - m.sy * 1.6, 13], at: [0, W < H ? -2 : -.9, 0], shift: .16, fov: 46, focus: 22, aper: 3, expo: .72, size: .023, bloom: .62 }),
  ciemno:    t => ({ ...space([.0012, .0014, .004]), cam: [Math.sin(t * .02 + m.sx * .4 + 2.6) * 9, 1.6 - m.sy * 2, Math.cos(t * .02 + m.sx * .4 + 2.6) * 9], at: [0, -.2, 0], fov: 62, focus: 12, aper: 4, expo: 1.35, fog: .008, size: .036, bloom: .7 }),
  atom:      t => { const a = m.sx * .5 + Math.sin(t * .07) * .3; return { ...space([.0014, .003, .007]), cam: [Math.sin(a) * 9.4, 1.4 - m.sy * 2, Math.cos(a) * 9.4], at: [0, W < H ? -1.7 : 0, 0], shift: .16, fov: 44, focus: 9.4, aper: 4, expo: 1.05, size: .024, bloom: .6 }; },
  siatka:    t => { const e = clamp(S.mass - 1); return { ...space([.002, .003, .007]), cam: [m.sx * 2.2 + Math.sin(t * .05) * .8, mix(7.4, 9.5, e) - m.sy * 1.4, mix(13.2, 10.5, e)], at: [0, mix(-.9, -3.2, e), .3], shift: .165, fov: 46, focus: 13, aper: 3, expo: 1.05, size: .026, bloom: .5 }; },
  slonecznik:t => ({ flat: 1, occ: .4, fog: 0, cam: [Math.sin(t * .05) * 1.2, 11.8, 8.9], at: [0, 0, .75], shift: .16, fov: 49, focus: 14, aper: 6, expo: .95, size: .021, bloom: .45, zen: [.01, .007, .006], hor: [.01, .007, .006], sun: [0, 0, 0], dir: [0, 0, -1] }),
  powrot:    t => { const k = Math.pow(treeK(), .8); return { ...dawn, cam: [m.sx * 2.2 * k + Math.sin(t * .05) * .6 - 1 * k, mix(1.5, 1.7, k) - m.sy * .4, mix(10.5, 25, k)], at: [mix(.9, 0, k), mix(2.1, 7.6, k), 0], shift: .1, fov: 42, focus: mix(9.6, 24, k), aper: 4, expo: .95, size: mix(.03, .04, k) }; },
  las:       t => ({ ...dawn, cam: [m.sx * 2.2 + Math.sin(t * .05) * .6 + .6, 2.1 - m.sy * .4, 14.5], at: [-.2, 2.9, -.5], shift: .1, fov: 40, focus: 13.5, aper: 4, expo: .95, size: .034 }),
  pytanie:   t => { const k = Math.pow(treeK(), .8), f = S.fallen ? .62 : k; return { ...dawn, cam: [m.sx * 1.6 - 2.4, 1.6 - m.sy * .3, mix(12, 21, f)], at: [-.4, mix(2, 4.9, f), 0], shift: .06, fov: 44, focus: mix(6, 14.5, f), aper: 5, expo: .95, size: .036 }; }
};
const DEF = { shift: 0, flat: 0, gnd: [.0006, .0014, .002] }, NUM = ['flat', 'fov', 'focus', 'aper', 'expo', 'occ', 'fog', 'size', 'bloom', 'shift'], VEC = ['gnd', 'cam', 'at', 'zen', 'hor', 'sun', 'dir'];
const lerp3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t)), smooth = t => t * t * t * (t * (t * 6 - 15) + 10);
const cam = { a: VIEW.czern, b: VIEW.czern, t: 1, dur: 1 }, pool = { from: FOREST, to: FOREST, t: 1, dur: 1 };
function view(t) { const B = { ...DEF, ...cam.b(t) }; if (cam.t >= 1) return B; const A = { ...DEF, ...cam.a(t) }, k = smooth(cam.t), o = {}; for (const n of NUM) o[n] = mix(A[n], B[n], k); for (const n of VEC) o[n] = lerp3(A[n], B[n], k); return o; }
function look(name, dur) { const snap = cam.t < 1 ? view(S.t) : null, prev = cam.b; cam.a = snap ? () => snap : prev; cam.b = VIEW[name]; cam.t = dur ? 0 : 1; cam.dur = dur || 1; }

const nrm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const planets = new Float32Array(32), lamp = [0, .8, 0], tilt = new Float32Array(9);
let ray = null, toward = null; // kierunek kursora w świecie: dla latarki i dla rzutu śnieżką

function draw() {
  const V0 = view(S.t), asp = W / H, sh = asp > 1.5 ? V0.shift : 0, wide = asp < 1.25 ? mix(1.55, 1, clamp((asp - .5) / .75)) : 1, ty = Math.tan(V0.fov * Math.PI / 360) * wide, tx = ty * asp;
  const c = V0.cam, z = nrm([c[0] - V0.at[0], c[1] - V0.at[1], c[2] - V0.at[2]]), x = nrm(crs([0, 1, 0], z)), y = crs(z, x), n = .1, f = 220;
  const VM = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, c), -dot(y, c), -dot(z, c), 1], P = [1 / tx, 0, 0, 0, 0, 1 / ty, 0, 0, -sh, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0];
  toward = (a, b) => ({ o: c, d: nrm([0, 1, 2].map(i => x[i] * (a - sh) * tx - y[i] * b * ty - z[i])) }); ray = toward(m.x, m.y);
  const rx = -.42 - m.sy * .35 + Math.sin(S.t * .11) * .08, ry = Math.sin(S.t * .09) * .22 + m.sx * .45, rz = S.t * .035, cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  tilt.set([cy * cz, cx * sz + sx * sy * cz, sx * sz - cx * sy * cz, -cy * sz, cx * cz - sx * sy * sz, sx * cz + cx * sy * sz, sy, -sx * cy, cx * cy]);

  gl.bindVertexArray(empty); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, rt[0].f); gl.viewport(0, 0, W, H);
  gl.useProgram(SKY.p); let u = SKY.u; const lit = pool.to === FOREST && pool.from === FOREST ? .12 + .88 * S.reveal : 1; gl.uniform3fv(u.uX, x); gl.uniform3fv(u.uY, y); gl.uniform3fv(u.uZ, z); gl.uniform3fv(u.uZen, V0.zen.map(v => v * lit)); gl.uniform3fv(u.uHor, V0.hor.map(v => v * lit)); gl.uniform3fv(u.uSunC, V0.sun); gl.uniform3fv(u.uSun, V0.dir); gl.uniform2f(u.uTan, tx, ty); gl.uniform1f(u.uSh, sh); gl.uniform1f(u.uFlat, V0.flat); gl.uniform1f(u.uWarm, S.fire * lit); gl.uniform3fv(u.uEye, c); gl.uniform3fv(u.uGnd, V0.gnd.map(v => v * lit * (1 - .85 * S.neu))); gl.drawArrays(gl.TRIANGLES, 0, 3);

  const pp = points(pool.from, pool.to); gl.useProgram(pp.p); u = pp.u; gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(vao(pool.from, pool.to));
  gl.uniformMatrix4fv(u.uV, false, VM); gl.uniformMatrix4fv(u.uPr, false, P); gl.uniformMatrix3fv(u.uTilt, false, tilt); gl.uniform3fv(u.uCam, c); gl.uniform3fv(u.uLamp, lamp);
  const num = { uMix: pool.t, uT: S.t, uH: H, uFocus: V0.focus, uAper: V0.aper, uExpo: V0.expo, uAng: S.ang * Math.PI / 180, uObs: S.obs, uFog: V0.fog, uSize: V0.size * (LITE ? 1.25 : 1), uOcc: V0.occ, uFire: S.fire, uReveal: S.reveal, uStrike: S.strike, uStrikeK: S.strikeK, uSeed: S.seed, uRing: S.ring, uNeu: S.neu, uSnowT: S.snowT, uMelt: S.melt, uFlT: S.flT, uHoleT: S.holeT, uLock: S.lock, uArm: S.arm, uArmN: S.armN, uAge: S.age, uAsh: S.ash, uPlant: S.plant, uDive: S.dive, uMass: S.mass, uSat: S.sat, uClkA: S.clkA % 6283.1853, uClkB: S.clkB, uWave: S.wave, uHits: S.hits, uKind: S.kind, uVol: S.vol, uBack: S.back, uSun: S.sun, uYr: S.yr, uMark: S.mark, uEta: S.eta, uTrav: S.trav % 200, uEng: S.eng, uSq: S.sq, uRoad: S.road, uEx: S.ex, uDark: S.dark, uZoom: S.zoom };
  if (u['uPl[0]']) { for (let i = 0; i < 8; i++) { const [r, a] = planetAt(i, S.yr); planets.set([Math.cos(a) * r, -Math.sin(a) * r, a, PLANETS[i][5]], i * 4); } gl.uniform4fv(u['uPl[0]'], planets); }
  if (u.uShot) gl.uniform4fv(u.uShot, flight); if (u['uMan[0]']) gl.uniform2fv(u['uMan[0]'], man); if (u.uPath) { sendPath(S.mass); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, pathTex); gl.uniform1i(u.uPath, 3); }
  for (const k in num) if (u[k]) gl.uniform1f(u[k], num[k]);
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_3D, lensTex || null); if (u.uLens) gl.uniform1i(u.uLens, 2); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, flTex); if (u.uFl) gl.uniform1i(u.uFl, 1); gl.activeTexture(gl.TEXTURE0);
  gl.drawArrays(gl.POINTS, 0, N);

  gl.bindVertexArray(empty); gl.disable(gl.BLEND); gl.useProgram(DOWN.p); gl.uniform1i(DOWN.u.uS, 0);
  for (let i = 1; i < rt.length; i++) { gl.bindFramebuffer(gl.FRAMEBUFFER, rt[i].f); gl.viewport(0, 0, rt[i].w, rt[i].h); gl.bindTexture(gl.TEXTURE_2D, rt[i - 1].t); gl.uniform2f(DOWN.u.uP, 1 / rt[i - 1].w, 1 / rt[i - 1].h); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(UP.p); gl.uniform1i(UP.u.uS, 0); gl.uniform1f(UP.u.uK, .85);
  for (let i = rt.length - 1; i > 1; i--) { gl.bindFramebuffer(gl.FRAMEBUFFER, rt[i - 1].f); gl.viewport(0, 0, rt[i - 1].w, rt[i - 1].h); gl.bindTexture(gl.TEXTURE_2D, rt[i].t); gl.uniform2f(UP.u.uP, 1 / rt[i].w, 1 / rt[i].h); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.useProgram(FINAL.p); u = FINAL.u; gl.bindTexture(gl.TEXTURE_2D, rt[0].t); gl.uniform1i(u.uS, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, rt[1].t); gl.uniform1i(u.uB, 1); gl.activeTexture(gl.TEXTURE0);
  gl.uniform1f(u.uBl, V0.bloom * .32); gl.uniform1f(u.uT, S.t % 10); gl.uniform1f(u.uDim, S.dim); gl.uniform2f(u.uRes, W, H); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
