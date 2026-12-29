import * as T from 'three'
import { halfWidth, spring, reveal, spacing } from './route.js'
const vertexShader = `
varying vec3 P,N;
varying vec2 V;
void main(){
  N=normalize(mat3(modelMatrix)*normal);
  P=(modelMatrix*vec4(position,1.)).xyz;
  V=uv;
  gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const library = `
varying vec3 P,N;
varying vec2 V;
uniform sampler2D grit;
uniform float roof;
uniform bool community;
uniform sampler2D wayfinding;
uniform vec2 axis;
uniform bool incoming;
uniform bool outgoing;
const float doorWidth=${halfWidth};
const float spring=${spring};
const float reveal=${reveal};
const float halfway=${spacing / 2};
uniform float radius;
uniform vec4 art[8];
uniform vec2 contact;
uniform vec2 rotation;
uniform vec2 resolution;
uniform sampler2D reflected;
uniform sampler2D painting;
uniform vec3 tint;
const vec3 ivory=vec3(1.,.982,.95);
const vec3 gold=vec3(1.,.84,.61);
float noiseGrain(vec2 q){return texture2D(grit,q).r-.50;}
float sq(float x){return x*x;}
float span(float a,float b,float p){return 1.-smoothstep(a,b,p);}
float fine(vec2 uv){
  return .030*noiseGrain(uv*.62)+.017*noiseGrain(uv*.175)+.008*noiseGrain(uv*.042)+.008*noiseGrain(uv*.009);
}
float grain(){
  return fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
}
float seam(float v,float width){
  return 1.-smoothstep(width,width+max(.00001,fwidth(v)),abs(v));
}
float grid(float v,float s){
  float k=abs(fract(v/s+.5)-.5)*s;
  return seam(k,.0022)*min(1.,.006/max(fwidth(v),.0001));
}
void outputColor(vec3 c){
  gl_FragColor=vec4(c+.012*grain(),1.);
}
`
export function finishes(uniforms) {
  return (shader, opts = {}, extra = {}) =>
    new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: {
        ...uniforms,
        ...Object.fromEntries(Object.entries(opts).map(([k, v]) => [k, { value: v }]))
      },
      vertexShader,
      fragmentShader: library + '\nvoid main(){' + shader + '}',
      ...extra
    })
}
export const wall = `
float h=P.y;
bool entry=P.z>7.;
float side=entry ? -P.x : dot(P.xz,vec2(-axis.y,axis.x));
bool openDoor=entry ? incoming : outgoing && dot(P.xz,axis)>7.;
float edgeDist=length(vec2(side,max(h-spring,0.)))-doorWidth;
if(openDoor&&edgeDist<0.)discard;
float a=atan(P.x,-P.z);
vec2 uv=vec2(radius*a,h);
float c=.812+.043*cos(a*2.-.4);
c+=.036*cos(.66*h-1.)+.045*exp(-sq((h-2.)/1.65));
c-=.075*exp(-3.5*(roof-h))+.074*exp(-4.*h);
c-=.03*exp(-1.1*h);
vec3 col=ivory*c;
if(community){
  col*=vec3(1.07,.91,.74);
  col+=.019*noiseGrain(uv*.019)+.008*noiseGrain(uv*.058);
}
float spot=0.;
for(int i=0;i<8;i++){
  float dx=length(P.xz-art[i].xy);
  if(dx>5.)continue;
  float dy=h-2.02;
  float w=1.56-.27*dy;
  float cone=exp(-sq(dx/w)-sq(dy/1.93));
  spot+=.20*cone+.028*exp(-sq(dx/3.9)-sq(dy/2.9));
  float beam=exp(-sq(dx/1.12)-sq((dy-1.76)/1.2));
  spot+=.108*beam;
  vec2 rel=P.xz-art[i].xy;
  vec2 side=vec2(-art[i].y,art[i].x)/radius;
  vec2 local=vec2(dot(rel,side),dy);
  vec2 delta=abs(local+vec2(.021,.047))-art[i].zw;
  float outD=length(max(delta,0.))+max(0.,dx-4.);
  col*=1.-.39*exp(-21.*outD)-.127*exp(-5.2*outD);
  float edge=length(max(abs(local+vec2(-art[i].z-.40,.83))-vec2(.231,.153),0.))+max(0.,dx-4.);
  col*=1.-.36*exp(-74.*edge)-.058*exp(-26.*edge);
}
col+=ivory*spot;
float light=exp(-sq((uv.x+2.)/4.2)-sq((h-2.8)/2.48));
col+=vec3(.11,.107,.099)*light;
float feet=.145*exp(-8.4*h)+.047*exp(-1.55*h);
col+=gold*feet;
col*=1.-.44*span(.017,.04,h);
col*=1.-.15*seam(h-.075,.004);
col+=.10*gold*seam(h-.091,.003);
if(openDoor){
  float d=max(0.,edgeDist-.155);
  col*=1.-.32*exp(-19.*d)-.12*exp(-3.9*d);
  col+=vec3(.10,.062,.025)*exp(-1.1*d);
  if(!entry){
    vec2 letters=(vec2(side,h)-vec2(2.38,1.16))/vec2(2.28,1.14);
    if(all(greaterThan(letters,vec2(0.)))&&all(lessThan(letters,vec2(1.)))){
      // Leave a clear backdrop behind the centerpiece from the entrance.
      float ink=1.-texture2D(wayfinding,letters).r;
      col*=1.-ink*span(10.,15.,length(cameraPosition.xz-P.xz));
    }
  }
}
col+=fine(uv)*.69;
outputColor(col);`
export const ceiling = `
float r=length(P.xz);
float inner=5.42;
float ao=smoothstep(0.,2.4,r-inner);
float c=.90+.084*exp(-1.3*(r-inner))-.106*ao+.08*cos(P.x*.35+.5);
c+=.125*exp(-1.2*(radius-r));
c-=.071*exp(-9.*(radius-r));
c-=.19*seam(r-5.68,.009);
c-=.09*seam(r-7.048,.017);
c-=.35*seam(r-7.15,.021);
c-=.10*seam(r-8.72,.01);
vec3 col=c*ivory;
if(community) {
  float slat=fract(atan(P.x,P.z)*30.557749);
  col=vec3(.86,.59,.35)*c*(.77+.19*slat);
  col*=.46+.54*smoothstep(.022,.13,slat);
  col+=.032*noiseGrain(vec2(r*.02,slat*.1));
}
outputColor(col+.58*fine(P.xz));`
export const lightwell = `
float h=P.y-roof;
float c=.92-.14*exp(-sq((h-.11)/.19))+.125*smoothstep(.12,.51,h);
c-=.22*seam(h-.105,.008)+.18*seam(h-.41,.009);
vec3 col=ivory*c;
if(community) col*=vec3(1.,.81,.62);
outputColor(col+fine(vec2(atan(P.x,-P.z)*4.6,h)));`
export const skylight = `
float r=length(P.xz);
float mullion=max(grid(P.x,1.3),grid(P.z,1.30));
vec3 col=vec3(.992,.999,1.02)-vec3(.082,.065,.042)*smoothstep(4.72,5.45,r);
col-=vec3(.14,.128,.117)*mullion;
if(community) col=vec3(1.,.993,.925)-.07*exp(-4.*(5.42-r));
outputColor(col);`
export const floor = `
float r=length(P.xz);
vec2 uv=P.xz;
float mottled=.044*noiseGrain(uv*.0056)+.03*noiseGrain(uv*.018)+.025*noiseGrain(uv*.041)+.025*noiseGrain(uv*.128);
vec2 screen=gl_FragCoord.xy/resolution;
vec2 refUV=vec2(screen.x,1.-screen.y);
vec2 variations=texture2D(grit,uv*.025).rg-.5;
float rough=smoothstep(0.,.8,(radius-r))*smoothstep(.0,.64,abs(r-1.65));
float blur=rough*.0055+.001;
refUV+=(texture2D(grit,uv*.18).rg-.5+variations)*blur;
float mip=log2(max(1.,resolution.y*.0046))+.42*rough;
vec3 refl=textureLod(reflected,refUV,mip).rgb*.42;
vec2 radiusUV=vec2(.0016,.0072)*(.32+.68*rough);
refl+=.145*(textureLod(reflected,refUV+radiusUV,mip).rgb+textureLod(reflected,refUV-radiusUV,mip).rgb);
radiusUV.x*=-1.;
refl+=.145*(textureLod(reflected,refUV+radiusUV,mip).rgb+textureLod(reflected,refUV-radiusUV,mip).rgb);
float fresnel=pow(1.-abs(normalize(cameraPosition-P).y),3.);
float k=.779+.028*cos(uv.x*.46)+.031*exp(-sq((r-5.9)*.9))-.093*exp(-sq((r-1.6)*.64));
k+=.045*exp(-sq((uv.x+4.)*.78)-sq((uv.y-2.)*.55));
k+=.033*exp(-sq((uv.x-5.)*.65)-sq((uv.y-1.5)*.62));
k+=mottled+.63*fine(uv);
k-=.15*grid(uv.x+2.,4.)+.12*grid(uv.y+2.6,4.);
vec3 col=ivory*k;
col=mix(col,refl,.147+.31*fresnel+.027*noiseGrain(uv*.05));
col+=gold*(.075*exp(-4.*(radius-r)));
col*=1.-.069*exp(-10.*(radius-r));
col*=1.-.13*exp(-sq(max(0.,r-1.57)*2.7))-.42*exp(-abs(r-1.60)*10.);
col*=1.-.136*exp(-sq((r-1.55)*1.1));
if(community) {
  vec2 wood=mat2(.93,.367,-.367,.93)*uv;
  float row=floor(wood.x/.275);
  float grainY=wood.y+.96*row;
  float grainX=wood.x+.007*sin(grainY*3.);
  float fibers=noiseGrain(vec2(grainX*.48,grainY*.009))+.66*noiseGrain(vec2(grainX*.091,grainY*.00091));
  float oak=.92+.115*fibers+.068*noiseGrain(vec2(.42*row,.056*floor(grainY/2.6)))+mottled;
  oak*=1.-.28*grid(wood.x,.275)-.29*grid(grainY,2.6);
  float sun=span(4.1,4.7,length(uv-vec2(-2.6,2.45)))*(.6+.4*smoothstep(.09,.18,abs(sin((uv.x+uv.y*.36)*3.))));
  vec3 maple=vec3(.81,.582,.387)*oak*(.84+.13*smoothstep(0.,1.,9.-r));
  maple+=vec3(1.,.945,.72)*.26*sun*smoothstep(1.45,2.32,r);
  maple*=1.-.59*exp(-2.*abs(r-1.58));
  col=mix(maple,refl,.091+.23*fresnel);
}
float depth=max(incoming?P.z:0., outgoing?dot(P.xz,axis):0.);
if(depth>3.) {
  float lateral=sqrt(max(0.,dot(P.xz,P.xz)-depth*depth));
  float dist=reveal-depth;
  float edge=length(vec2(dist,lateral-doorWidth));
  col*=1.-.42*exp(-3.6*edge);
  float pool=span(doorWidth-.18,doorWidth+.22+abs(dist)*.21,lateral)*exp(-.56*abs(dist));
  col+=vec3(.15,.085,.037)*pool;
  col+=vec3(.11,.094,.068)*span(.0,1.,abs(dist))*pool;
}
outputColor(col);`
export const plinth = `
float r=length(P.xz);
float h=P.y;
float ang=atan(P.x,-P.z);
float c=.872+.084*dot(normalize(P.xz+.0001),normalize(vec2(-.6,.5)))+.023*cos(ang*3.);
c-=.10*exp(-6.*h)+.052*exp(-28.*h);
c+=.035*smoothstep(.602,.64,h);
c-=.07*seam(h-.074,.002);
vec3 col=ivory*(c+.48*fine(vec2(ang*1.7,h)));
if(h<.061)col=vec3(.102,.10,.095)+.11*h;
if(h>.6395){
  vec2 local=mat2(rotation.x,rotation.y,-rotation.y,rotation.x)*P.xz;
  float d=length((local-contact)*vec2(.9,1.5));
  float ao=exp(-.92*sq(length(local*vec2(.83,1.2))));
  float shadow=.30*exp(-sq(d*3.3))+.45*exp(-sq(d*9.))+.086*exp(-sq(length(local-vec2(.315,.01))*.88));
  col=vec3(.995,.983,.953)*(1.-shadow);
  col+=vec3(-.093,-.070,.022)*ao+fine(P.xz)*.4;
}
if(community) {
  col*=vec3(1.,.921,.78);
  if(h<.6395) col*=.88+.087*cos(atan(P.x,P.z)*144.);
  else col=vec3(.97,.891,.75)*(.79+.19*smoothstep(.3,1.6,length(P.xz)))+.08*fine(P.xz);
}
outputColor(col);`
export const paint = `
vec3 color=texture2D(painting,V).rgb;
color*=1.02+.033*(V.y-.5)-.038*sq(V.x-.5);
color-=.16*exp(-min(min(V.x,1.-V.x),min(V.y,1.-V.y))*375.);
outputColor(color+.42*fine(V*2.8));`
export const glass = `
vec3 n=normalize(N),eye=normalize(cameraPosition-P);
vec3 r=reflect(-eye,n);
vec3 c=texture2D(painting,V).rgb;
float edge=pow(max(0.,1.-abs(dot(n,eye))),3.);
float glint=smoothstep(.67,.82,r.y)+.38*span(.01,.14,abs(r.x+.55));
float gloss=.065*span(.04,.39,abs(r.y-.24));
outputColor(c*(1.-.28*edge)+(.08+.92*edge)*glint+gloss*vec3(.82,.94,1.));`
export const solid = `
vec3 n=normalize(N);
float c=.87+.14*dot(n,normalize(vec3(-.35,1.,.21)))+.06*abs(n.z);
outputColor(tint*c+fine(vec2(P.x+P.z,P.y))*.36);`

// The ring grain follows the curved surface. Matching light strips,
// brass reveals and the center seam give the short walk depth cues.
export const lining = `
float u=V.x, d=V.y;
float distanceToFloor=max(0.,P.y);
float slat=floor(u/.186);
float fibers=.018*sin(103.*u+1.6*sin(20.*u+d*2.4))
  +.13*noiseGrain(vec2(.54*u,.041*d))+.07*noiseGrain(vec2(u*1.93,d*.08))
  +.086*noiseGrain(vec2(slat*.13,.021*d));
float light=.8+.15*cos(3.14159*d/(halfway-reveal))+.09*smoothstep(0.,1.5,P.y);
vec3 walnut=vec3(.68,.437,.265)*(light+fibers);
walnut*=1.-.40*grid(u,.186);
walnut*=1.-.46*exp(-7.*distanceToFloor);
walnut*=1.-.19*smoothstep(2.2,4.,P.y);
float strip=min(abs(d-.27),abs(d-1.48));
vec3 col=walnut+vec3(.55,.35,.16)*exp(-8.*strip);
col=mix(col,vec3(1.,.985,.85),seam(strip,.016));
col*=1.-.3*seam(d-(halfway-reveal),.007);
if(d<.034){
  col=vec3(.65,.422,.24)*(.95+fibers)+.07*sin(u*2.);
  col*=1.-.53*seam(d+.11,.006);
  col+=.21*seam(d+.098,.004);
  if(d>-.032) col=vec3(.38,.23,.11)+.14*smoothstep(-.03,.02,d);
}
if(P.y<.081) col=vec3(.31,.222,.127)+.13*seam(P.y-.072,.003);
outputColor(col+.6*fine(V));`
export const thresholdFloor = `
float x=(V.x-.5)*2.*doorWidth;
float d=(1.-V.y)*(halfway-reveal);
float side=doorWidth-abs(x);
vec2 screen=gl_FragCoord.xy/resolution;
vec3 ref=textureLod(reflected,vec2(screen.x,1.-screen.y),3.6).rgb;
float variation=.078*noiseGrain(vec2(.04*x,.16*d))+.071*noiseGrain(vec2(.01*x,.48*d));
float value=.91+.062*cos(3.14159*d/(halfway-reveal))+variation;
vec3 col=vec3(.81,.617,.439)*value;
col*=1.-.26*grid(d,(halfway-reveal)/7.);
col=mix(col,ref,.21);
col*=1.-.43*exp(-8.*side)-.11*exp(-2.*side);
col+=vec3(.2,.16,.07)*exp(-5.*side-5.*abs(d-.27));
if(d<.046 || d>halfway-reveal-.021) col=vec3(.56,.38,.19)+.18*cos(x*3.);
outputColor(col+.8*fine(vec2(x,d)));`
