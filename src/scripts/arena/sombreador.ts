export const PUNTOS = 32;

export const FRAGMENTO_ARENA = `precision highp float;
uniform sampler2D tx;uniform vec2 r;uniform vec4 pts[${PUNTOS + 1}];uniform float ancho,celda;uniform vec3 col,lila;uniform vec2 reg;uniform float t,esc,ondas,sem,viento,techo;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float gv(vec2 p,float o){float k=floor(sem),u=fract(sem);u=u*u*(3.-2.*u);return .5+(mix(hs(p+fract(k*.618+o)*97.),hs(p+fract((k+1.)*.618+o)*97.),u)-.5)/sqrt(u*u+(1.-u)*(1.-u));}
float A(vec2 p){return texture2D(tx,p/r).a;}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float T(vec2 p,vec2 f){
 vec2 c=f/esc;
 vec2 d=vec2(sin(sem*.45),cos(sem*.35))*4.;
 vec2 j=vec2(n((c+d)/2.6)+.5*n((c-d)/1.1+5.3),n((c-d)/2.6+9.7)+.5*n((c+d)/1.1+2.1))-.75;
 j*=.6+.8*n(c/16.+vec2(sem*.28,-sem*.17));
 float a=A(p+j*1.1*esc);
 float e=clamp(4.*a*(1.-a)*1.6,0.,1.);
 float g=gv(floor(c*.5),0.)*.6+gv(floor(c),.37)*.4;
 return clamp(a+(g-.5)*.9*e,0.,1.);
}
vec3 tinta(vec2 f){
 vec2 p=f/esc/260.;
 float tt=t*.22;
 vec2 w=vec2(sin(p.y*2.3+tt)+.6*sin(p.x*1.4-tt*.7+1.3),sin(p.x*1.9-tt*.8+2.1)+.6*sin(p.y*1.2+tt*.5+.4));
 vec2 q=p+.32*w;
 w=vec2(sin(q.y*3.1-tt*.6+4.2),sin(q.x*2.7+tt*.9+.7));
 q+=.22*w;
 float fase=q.x*1.15+q.y*1.95+.35*sin(q.x*2.2-q.y*1.6+tt*.4);
 float onda=.5+.5*sin(fase*3.1416*1.6);
 return mix(col,mix(lila,vec3(.29,.165,.369),.25),onda*.32*ondas);
}
void main(){
 vec2 f=gl_FragCoord.xy;
 if(viento<.001&&f.y>techo){gl_FragColor=vec4(0.);return;}
 float mejor=1e9,w=0.,dist=0.;vec2 eje=f,nor=vec2(0.,1.),tg=vec2(1.,0.);
 for(int i=1;i<${PUNTOS + 1};i++){
  if(viento>.001)break;
  vec4 a=pts[i-1];vec4 b=pts[i];
  if(b.w<.5||a.z+b.z<.001)continue;
  vec2 ab=b.xy-a.xy;float l2=dot(ab,ab);
  float t=l2>.0001?clamp(dot(f-a.xy,ab)/l2,0.,1.):0.;
  vec2 q=a.xy+ab*t;
  float we=ancho*mix(a.z,b.z,t);
  if(we<.5)continue;
  float d=length(f-q);float n=d/we;
  if(n<mejor){mejor=n;w=we;dist=d;eje=q;
   vec2 u=l2>.0001?ab/sqrt(l2):vec2(1.,0.);tg=u;
   nor=d>.5?(f-q)/d:vec2(-u.y,u.x);}
 }
 vec2 s=f;
 float a=T(f,f),cerca=0.;
 if(mejor<6.){
  float fuerza=clamp(w/ancho,0.,1.);
  float activa=smoothstep(.05,.4,fuerza);
  vec2 lado=vec2(-nor.y,nor.x);
  vec2 cel=floor(f/celda);
  vec2 loc=fract(f/celda)-.5;
  float gh2=h(cel+vec2(17.3,4.1)),gh3=h(cel+vec2(41.7,9.2));
  float grano=smoothstep(.62,.12,length(loc-(vec2(gh2,gh3)-.5)*.5));
  float gm=n(f/(celda*7.)+3.1);
  float x=dist/w;
  float empuje=w*1.35*exp(-x*x*.45)*activa;
  float arrastre=w*2.4*fuerza*exp(-x*x*.28)*(.55+.9*gm);
  s=eje+nor*max(dist-empuje,0.)-tg*arrastre+lado*(gm-.5)*w*.35*activa;
  a=T(s,f);
  float l=(dist-w*.5)/(w*4.6);
  if(l>0.&&l<1.){
   float p=.85*pow(1.-l,1.5)*fuerza;
   vec2 o=eje+nor*(w*.7*gm)-tg*w*(.5+1.4*gh2)*fuerza+lado*(gh3-.5)*w*1.4;
   float suelto=A(o)*smoothstep(1.-p-.05,1.-p+.05,h(cel+vec2(88.1,23.7)))*grano;
   a=max(a,suelto*.95);
  }
  cerca=fuerza*(1.-smoothstep(w*2.,w*5.,dist));
 }
 if(viento>.001){
  vec2 cv=f/esc;
  float rh=h(floor(cv/1.6)+vec2(3.1,7.7));
  float thr=.3*n(cv/46.+7.3)+.45*rh+.25*(1.-f.y/r.y);
  float lp=clamp((viento*1.9-thr)/.8,0.,1.);
  vec2 o=vec2((n(cv/34.+1.9)-.5)*120.*lp,lp*lp*(120.+260.*rh))*esc;
  s=f-o;
  a=T(s,f)*(1.-smoothstep(.35,1.,lp*(.7+.6*rh)));
  cerca=0.;
 }
 float b=max(A(s+reg)-A(s),0.)*.4*cerca;
 vec2 cm=f/esc;
 float man=n(cm/22.+vec2(sem*.28,-sem*.17))+.5*n(cm/8.-vec2(sem*.21,sem*.33)+4.2);
 vec3 c=tinta(f)*(1.+(gv(floor(f/esc*.5),0.)-.5)*.09+(man-.75)*.2);
 gl_FragColor=vec4(c*a+lila*b,a+b);
}`;
