const float HOR=588.;
float rn(vec2 p){float v=ns(p);return 1.-abs(v*2.-1.);}
vec3 curtain(vec3 rd,vec2 fc){vec3 s=vec3(0.);float avg=0.;float j=h(fc*.71);
 for(int i=0;i<90;i++){float f=(float(i)+j)/90.;float ht=1.+pow(f,1.3)*1.15;float t=ht/(max(rd.y,0.)*1.9+.27);vec2 q=rd.xz*t;
  float x=rd.x*t,z=t;float r1=1.10+.62*pow(x-.22,2.)+.15*sin(x*3.1+1.2)+.055*sin(x*8.3+.4)+.10*(ns(vec2(x*2.3,4.))-.5),r2=1.95+.30*sin(x*1.7+2.4)+.10*sin(x*5.1);
  float ry=.30+1.05*pow(ns(vec2(x*15.,2.))*.6+ns(vec2(x*41.,7.))*.4,1.6);
  float d=exp(-pow((z-r1)/.050,2.))*ry*smoothstep(1.15,.35,abs(x+.05))+exp(-pow((z-r2)/.085,2.))*.42*(.4+ns(vec2(x*9.,11.)))*smoothstep(-.2,.7,abs(x+.3));
  vec3 k=mix(vec3(.16,.95,.56),vec3(.12,.62,.74),smoothstep(.05,.42,f));k=mix(k,vec3(.46,.26,.80),smoothstep(.36,.95,f));s+=k*d*exp(-f*2.9)*smoothstep(0.,.045,f);}
 return s/90.*9.2*smoothstep(.015,.16,rd.y);}
vec3 sky(vec3 rd,vec2 p,vec2 fc){float y=clamp(rd.y/.6,0.,1.);vec3 c=mix(vec3(.075,.185,.225),vec3(.018,.045,.085),smoothstep(0.,.62,y));c=mix(c,vec3(.008,.018,.045),smoothstep(.5,1.,y));
 c+=vec3(.05,.17,.13)*exp(-rd.y*5.5);c+=stars(p,.9950)*smoothstep(.04,.3,rd.y);return c+curtain(rd,fc);}
float rf(vec2 p){float a=.5,s=0.,w=1.;for(int i=0;i<6;i++){float n=rn(p);n*=n;s+=a*n*w;w=clamp(n*1.9,0.,1.);p=mat2(1.58,1.22,-1.22,1.58)*p+3.7;a*=.42;}return s;}
float T(vec2 q){float d=q.y;float env=smoothstep(7.5,12.,d)*(1.-.35*smoothstep(15.,24.,d));float side=mix(.50,1.12,smoothstep(.10,.62,abs(q.x/d+.03)));return -.06+env*side*(rf(q*.20+vec2(1.9,6.2))*3.5-.55);}
vec4 mount(vec3 ro,vec3 rd){float t=7.4,dt;for(int i=0;i<700;i++){vec3 p=ro+rd*t;float d=p.y-T(p.xz);if(d<.0012*t){vec2 e=vec2(.022,0.);vec2 q=p.xz;vec3 n=normalize(vec3(T(q-e.xy)-T(q+e.xy),2.*e.x,T(q-e.yx)-T(q+e.yx)));
   vec2 E=vec2(.09,0.);vec3 N=normalize(vec3(T(q-E.xy)-T(q+E.xy),2.*E.x,T(q-E.yx)-T(q+E.yx)));
   float sn=smoothstep(.44,.66,n.y+.16*(fb(q*5.)-.5)+.07*p.y);float l1=clamp(dot(n,normalize(vec3(-.55,.62,-.30))),0.,1.),up=.5+.5*N.y;
   vec3 rock=vec3(.050,.075,.095)*(.55+.9*l1),ic=vec3(.40,.68,.68)*(.10+.86*l1)*up;vec3 c=mix(rock,ic,sn);c=mix(c,vec3(.085,.215,.235),clamp((1.-exp(-(t-7.)*.080))+exp(-p.y*2.6)*.58,0.,.93));return vec4(c,1.);}
  t+=max(d*.30,.0011*t);if(t>26.||p.y>4.6)break;}return vec4(0.);}
vec3 world(vec3 rd,vec2 p,vec2 fc){vec4 m=mount(vec3(0.,.35,0.),rd);return m.a>.5?m.rgb:sky(rd,p,fc);}
float pine(vec2 q,float ht,float s){ // q.y up from the foot
 float t=q.y/ht;if(t<0.||t>1.02)return 0.;float wd=ht*.185*pow(1.-t,.86);float n=t*15.+s*3.,f=fract(n);float br=mix(1.,.52,f)*(.80+.36*h(vec2(floor(n),s+sign(q.x))));float ed=wd*br+1.6*(ns(vec2(q.x*.7,q.y*.9)+s)-.5);return max(smoothstep(.8,-.8,abs(q.x)-ed),smoothstep(.6,-.6,abs(q.x)-ht*.010*(1.2-t)));}
void main(){vec2 p=vec2(gl_FragCoord.x,H*S-gl_FragCoord.y)/S;vec3 c;
 vec3 rd=vec3((p.x-720.)/1000.,(HOR-p.y)/1000.,1.);
 if(p.y<HOR)c=world(rd,p,gl_FragCoord.xy);
 else{float dy=p.y-HOR,z=1000./max(dy,.6);vec2 w=vec2((p.x-720.)*z/1000.,z),r=ripple(w,z,dy)*.55;vec3 s=vec3(0.);
  for(int i=0;i<5;i++){float k=(float(i)-2.)/2.;vec2 q=vec2(p.x+r.x*4.+k*1.2,HOR-max(dy*.98-r.y*4.+k*(2.+dy*.06),.5));s+=world(vec3((q.x-720.)/1000.,(HOR-q.y)/1000.,1.),vec2(-9.),gl_FragCoord.xy+k*31.);}s/=5.;
  c=mix(vec3(.010,.040,.058),s,mix(.86,.62,smoothstep(0.,310.,dy)));float m=exp(-dy/9.)*.5+smoothstep(.35,.8,fb(vec2(p.x*.003,p.y*.016)))*exp(-dy/40.)*.7;c=mix(c,vec3(.110,.260,.275),clamp(m,0.,.6));}
 // a dark shore of firs at both edges
 float bank=0.;for(int i=0;i<34;i++){float f=float(i),a=h(vec2(f,1.)),l=mod(f,2.)*2.-1.;float dst=pow(a,1.5)*260.;float x=l<0.?dst-12.:W+12.-dst;float ht=mix(265.,70.,pow(a,.65))*(.72+.5*h(vec2(f,3.)));float ed=max(l<0.?x:W-x,0.),ft=905.-112.*smoothstep(420.,0.,ed)+6.;bank=max(bank,pine(vec2(p.x-x,ft-p.y),ht,f));}
 float e=min(p.x,W-p.x),gy=905.-112.*smoothstep(420.,0.,e)-14.*fb(vec2(p.x*.02,1.));bank=max(bank,smoothstep(-1.5,1.5,p.y-gy)*smoothstep(470.,380.,e));
 vec3 fc=vec3(.008,.024,.032)+vec3(.02,.075,.06)*smoothstep(900.,640.,p.y)*.5;c=mix(c,fc,bank);
 o=vec4(finish(c,.74),1.);}
