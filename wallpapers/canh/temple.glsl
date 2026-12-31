// From inside a temple veranda before sunrise: lamplight on old wood, and the lake waking up outside.
const float HOR=520.;const vec3 RO=vec3(0.,.80,0.);const vec3 L1=vec3(-1.50,1.93,3.55),L2=vec3(1.50,1.93,3.55);
float box(vec3 p,vec3 b){vec3 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.);}
float bx2(vec2 p,vec2 b){vec2 d=abs(p)-b;return max(d.x,d.y);}
float tower(vec2 p){float d=1e3;for(int i=0;i<7;i++){float f=float(i),w=11.-f*1.05,y=f*10.6;d=min(d,bx2(p-vec2(0,y+4.),vec2(w*.60,4.8)));float t=(p.y-(y+8.))/3.0,ww=mix(w*1.30,w*.52,clamp(t,0.,1.));d=min(d,max(abs(p.x)-ww,max(-t,t-1.)*3.));}return min(d,bx2(p-vec2(0,80.),vec2(.8,5.)));}
vec3 sky(vec2 p){float y=clamp(p.y/HOR,0.,1.);float g=exp(-pow((p.x-930.)/520.,2.));vec3 c=mix(vec3(.055,.095,.160),vec3(.205,.290,.365),smoothstep(.1,.78,y));c=mix(c,vec3(.900,.610,.430),smoothstep(.56,1.02,y)*(.24+.62*g));
 float cl=smoothstep(.48,.80,fb(vec2(p.x*.0024+1.3,p.y*.015+4.)))*smoothstep(.15,.45,y)*smoothstep(1.,.75,y);c=mix(c,mix(vec3(.30,.35,.42),vec3(.92,.64,.50),g*.75),cl*.42);return c+stars(p,.9968)*smoothstep(.55,.2,y);}
vec3 land(vec2 p,float soft){vec3 c=sky(p);float g=exp(-pow((p.x-930.)/520.,2.));for(int i=0;i<4;i++){float f=float(i),e=fb(vec2(p.x*mix(.0022,.0055,f/3.)+f*13.1+5.,f*2.7));float ht=mix(26.,6.,f/3.)+mix(250.,74.,f/3.)*pow(max(e-.2,0.),1.3);float y=HOR-p.y,a=smoothstep(-1.-soft,1.+soft,ht-y);vec3 hz=mix(vec3(.330,.385,.430),vec3(.780,.560,.440),g*.75),k=mix(hz,vec3(.060,.100,.130),mix(.28,.88,f/3.));k=mix(k,hz,smoothstep(ht,0.,y)*mix(.70,.35,f/3.));c=mix(c,k,a);
   if(i==1){vec2 q=vec2(p.x-1012.,HOR-6.-p.y);c=mix(c,mix(hz,vec3(.06,.10,.13),.62),smoothstep(.8+soft,-.8-soft,tower(q))*(.62+.38*smoothstep(0.,50.,q.y)));}}
 float m=fb(vec2(p.x*.0034+2.,p.y*.02))*exp(-pow((HOR-p.y)/40.,2.));return mix(c,mix(vec3(.400,.440,.470),vec3(.800,.600,.480),g*.7),clamp(m*1.05,0.,.75));}
vec3 outside(vec3 rd){vec2 p=vec2(720.+rd.x/max(rd.z,.05)*1000.,HOR-rd.y/max(rd.z,.05)*1000.);if(p.y<HOR)return land(p,0.);float dy=p.y-HOR,z=1000./max(dy,.6);vec2 w=vec2((p.x-720.)*z/1000.,z),r=ripple(w,z,dy);vec3 s=vec3(0.);for(int i=0;i<5;i++){float k=(float(i)-2.)/2.;s+=land(vec2(p.x+r.x*4.+k*2.,clamp(HOR-dy*1.2+r.y*4.+k*(3.+dy*.08),0.,HOR-.5)),2.);}
 vec3 c=mix(vec3(.040,.075,.100),s/5.,mix(.92,.62,smoothstep(0.,200.,dy)));float g=exp(-pow((p.x-930.)/520.,2.));return mix(c,mix(vec3(.38,.42,.45),vec3(.78,.58,.46),g*.7),exp(-dy/22.)*.5);}
// x: distance, y: what it is
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float post(vec3 p,vec2 at,float r){vec2 q=p.xz-at;float d=max(length(q)-r*(1.+.05*sin(p.y*1.5)),p.y-2.7);float b=max(length(q)-r*1.55+.10*pow(abs(p.y-.09)*4.,2.),abs(p.y-.08)-.10);return min(d,b);}
vec2 map(vec3 p){vec2 r=vec2(max(p.y,p.z-4.25),1.);vec3 a=vec3(abs(p.x),p.yz);
 r=U(r,vec2(min(post(a,vec2(2.10,3.92),.125),post(a,vec2(2.02,2.55),.15)),2.));
 r=U(r,vec2(min(box(p-vec3(0.,2.42,3.92),vec3(6.,.115,.075)),box(p-vec3(0.,2.70,3.92),vec3(6.,.060,.06))),2.));
 vec2 bq=vec2(2.10-a.x,2.31-p.y);float br=max(max(bq.x+bq.y-.52,-bq.y),max(abs(p.z-3.92)-.035,-bq.x));br=max(br,-(length(bq-vec2(.42,.42))-.27));br=max(br,-(length(bq-vec2(.21,.15))-.052));r=U(r,vec2(br*.7,2.)); // carved brackets
 float ey=2.80-.24*(p.z-3.92)+.022*p.x*p.x;float rx=mod(p.x+.13,.26)-.13;r=U(r,vec2(max(box(vec3(rx,p.y-ey,p.z-4.4),vec3(.035,.05,.62)),-p.z+3.95)*.8,2.));
 float roof=max(abs(p.y-ey-.09)-.035,abs(p.z-3.5)-1.55);r=U(r,vec2(roof*.8,3.));float tx=mod(p.x,.13)-.065;r=U(r,vec2(max(length(vec2(tx,p.y-ey+.243-.24*.52-.02-.06))-.052,abs(p.z-5.03)-.05)*.8,3.));
 float rl=min(box(vec3(a.x-1.62,p.y-.44,p.z-4.08),vec3(.46,.022,.03)),box(vec3(a.x-1.62,p.y-.14,p.z-4.08),vec3(.46,.016,.022)));float cx=clamp(floor((a.x-1.18)/.115+.5),0.,8.);rl=min(rl,box(vec3(a.x-1.18-cx*.115,p.y-.22,p.z-4.08),vec3(.011,.22,.013)));rl=min(rl,box(vec3(a.x-1.14,p.y-.27,p.z-4.08),vec3(.032,.27,.034)));r=U(r,vec2(rl,2.));
 vec3 l=a-vec3(L2.x,L2.y,L2.z);float an=atan(l.z,l.x);float s=(length(l*vec3(1.,1.16,1.))-.150-.0035*cos(an*16.))*.8;r=U(r,vec2(s,4.));r=U(r,vec2(min(max(length(l.xz)-.060,abs(abs(l.y)-.132)-.012),max(length(l.xz)-.005,abs(l.y-.32)-.19)),5.));r=U(r,vec2(max(length(l.xz)-.012*(1.+.6*smoothstep(-.18,-.34,l.y)),abs(l.y+.24)-.10),6.));
 // a bronze burner with three sticks, and the mõ asleep on its cushion
 vec3 b=p-vec3(1.06,.0,3.35);b.y-=.17;float bw=max(length(b*vec3(1.,1.25,1.))-.150,b.y-.060);bw=max(bw,-(length(b*vec3(1.,1.25,1.))-.128));bw=min(bw,length(vec2(length(b.xz)-.140,b.y-.062))-.013);for(int i=0;i<3;i++){float f=float(i)*2.094+.5;bw=min(bw,length(vec3(b.x-cos(f)*.095,(b.y+.125)*.7,b.z-sin(f)*.095))-.030);}r=U(r,vec2(bw*.8,5.));
 float ic=1.;for(int i=0;i<3;i++){float f=float(i)-1.;ic=min(ic,max(length(vec2(b.x-f*.022-(b.y)*f*.10,b.z-f*f*.012))-.0032,abs(b.y-.14)-.13));}r=U(r,vec2(ic,7.));
 vec3 m=p-vec3(-1.10,.075,3.35);float cu=(length(vec3(m.x,m.y*3.0,m.z))-.235)*.42;r=U(r,vec2(cu,8.));m.y-=.175;m.xz=mat2(.90,.43,-.43,.90)*m.xz;float mo=length(m*vec3(.96,1.10,1.))-.150;mo=max(mo,-max(abs(m.y+.030)-.010-.02*smoothstep(.10,.16,abs(m.x)),-m.z*-1.+.02));mo=min(mo,length(vec2(length(m.xy-vec2(0.,.135))-.040,m.z))-.017);r=U(r,vec2(mo*.8,9.));
 return r;}
vec2 march(vec3 ro,vec3 rd,int n,float mx){float t=.02;for(int i=0;i<n;i++){vec2 d=map(ro+rd*t);if(d.x<.0006*(1.+t))return vec2(t,d.y);t+=d.x*.9;if(t>mx)break;}return vec2(-1.);}
vec3 lamp(vec3 p,vec3 n,vec3 l){vec3 d=l-p;float r=dot(d,d);return vec3(1.,.60,.27)*max(dot(n,d)/sqrt(r)*.8+.2,0.)/(1.+r*2.2);}
vec3 shade(vec3 p,vec3 rd,float id,vec3 n){if(id==4.){vec3 a=vec3(abs(p.x),p.yz)-L2;float an=atan(a.z,a.x);float f=pow(max(dot(-rd,n),0.),.7);return mix(vec3(.80,.27,.08),vec3(1.,.72,.38),f)*(.90+.10*cos(an*16.))*mix(.80,1.05,smoothstep(.13,-.10,a.y));}
 vec3 al=vec3(.20,.115,.070);if(id==1.){float bd=p.x/.235,b=floor(bd);al=vec3(.215,.128,.080)*(.72+.5*h(vec2(b,3.)))*(.70+.6*fb(vec2(p.x*34.+b*5.,p.z*1.7+b*9.)));float e=abs(fract(bd)-.5);al*=mix(.28,1.,smoothstep(.5,.483,e));}
 else if(id==2.){al*=.62+.75*fb(vec2(p.x*22.+p.z*22.,p.y*2.6));}else if(id==3.)al=vec3(.115,.070,.055);else if(id==5.)al=vec3(.30,.215,.115);else if(id==6.)al=vec3(.55,.10,.05);else if(id==7.)al=p.y>.425?vec3(3.,.9,.3):vec3(.42,.20,.12);else if(id==8.)al=vec3(.40,.085,.050);else if(id==9.)al=vec3(.33,.120,.050);
 float ao=1.;{float s=0.,w=1.;for(int i=1;i<=5;i++){float d=.045*float(i);s+=(d-map(p+n*d).x)*w;w*=.72;}ao=clamp(1.-s*3.6,.12,1.);}
 float g=exp(-pow((p.x-.6)/1.9,2.));vec3 day=mix(vec3(.20,.27,.34),vec3(.78,.56,.42),g*.6)*pow(clamp(dot(n,normalize(vec3(.12,.22,1.)))*.5+.5,0.,1.),1.6)*smoothstep(1.3,4.4,p.z);
 vec3 c=al*ao*(lamp(p,n,L1)*3.0+lamp(p,n,L2)*3.0+day*1.05+vec3(.030,.034,.046));
 if(id==5.||id==9.){for(int i=0;i<2;i++){vec3 l=normalize((i==0?L1:L2)-p);c+=vec3(1.,.66,.34)*pow(max(dot(n,normalize(l-rd)),0.),40.)*.42;}}return c;}
vec3 nor(vec3 p){vec2 e=vec2(.0015,0.);return normalize(vec3(map(p+e.xyy).x-map(p-e.xyy).x,map(p+e.yxy).x-map(p-e.yxy).x,map(p+e.yyx).x-map(p-e.yyx).x));}
void main(){vec2 p=vec2(gl_FragCoord.x,H*S-gl_FragCoord.y)/S;vec3 rd=normalize(vec3((p.x-720.)/1000.,(HOR-p.y)/1000.,1.));vec2 t=march(RO,rd,420,9.);vec3 c;
 if(t.x<0.)c=outside(rd);else{vec3 q=RO+rd*t.x,n=nor(q);c=shade(q,rd,t.y,n);
  if(t.y==1.&&n.y>.7){vec3 a=vec3(0.);for(int i=0;i<4;i++){vec3 nn=normalize(n+vec3((h(gl_FragCoord.xy+float(i)*17.)-.5)*.020+.012*sin(q.x*26.7),0.,(h(gl_FragCoord.yx+float(i)*31.)-.5)*.085));vec3 r=reflect(rd,nn);vec2 u=march(q+vec3(0.,.004,0.),r,110,7.);a+=u.x<0.?outside(r):shade(q+r*u.x,r,u.y,nor(q+r*u.x));}
   float fr=.05+.62*pow(1.-max(dot(-rd,n),0.),3.);c+=a/4.*fr*.80;}}
 // lamplight in the air, and smoke climbing from the sticks
 for(int i=0;i<2;i++){vec3 l=i==0?L1:L2;vec2 s=vec2(720.+l.x/l.z*1000.,HOR-(l.y-RO.y)/l.z*1000.);float d=length(p-s);c+=vec3(1.,.58,.26)*(exp(-d/52.)*.20+exp(-d/170.)*.075);}
 vec2 s=vec2(720.+1.06/3.35*1000.,HOR-(.44-RO.y)/3.35*1000.);float up=s.y-p.y;if(up>0.){float sm=0.;for(int i=0;i<2;i++){float f=float(i);float x=s.x+f*7.-3.+sin(up*.021+f*1.9)*up*.075+(fb(vec2(up*.012,f*5.))-.5)*up*.42;float w=1.2+up*.045;sm+=exp(-pow((p.x-x)/w,2.))*(.55+.45*sin(up*.05+f*2.));}c+=vec3(.78,.74,.72)*sm*.13*exp(-up/230.)*smoothstep(0.,14.,up);}
 o=vec4(finish(c,.72),1.);}
