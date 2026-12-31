const float HOR=560.;const vec2 M=vec2(1072.,212.);
vec3 sky(vec2 p){float y=clamp(p.y/HOR,0.,1.);vec3 c=mix(vec3(.020,.038,.090),vec3(.070,.125,.235),smoothstep(0.,.72,y));c=mix(c,vec3(.215,.300,.420),smoothstep(.5,1.05,y)*.85);
 float d=length(p-M);c+=vec3(.62,.72,.86)*(exp(-d/60.)*.30+exp(-d/210.)*.17+exp(-d/520.)*.07);
 c+=stars(p,.9962)*smoothstep(.8,.1,y)*smoothstep(60.,260.,d);
 float r=43.,m=smoothstep(r+.9,r-.9,d);vec2 q=(p-M)/r;float mar=smoothstep(.40,.66,fb(q*1.5+vec2(3.1,8.4)))*.12+smoothstep(.45,.7,fb(q*4.+2.))*.03;
 c=mix(c,vec3(1.,.965,.875)*(.985-mar)*(1.-.10*dot(q,q)),m);
 float cl=smoothstep(.47,.80,fb(vec2(p.x*.0021+2.7,p.y*.0125+1.2)))*smoothstep(.10,.3,y)*smoothstep(.95,.55,y);
 c=mix(c,vec3(.150,.205,.310)+vec3(.62,.62,.60)*exp(-d/130.)*.62,cl*mix(.62,.30,m));return c;}
// limestone towers standing in the water, each layer paler
float karst(float x,float f){float t=0.,w=mix(150.,215.,f/3.);float u=x/w+f*7.31;for(int i=-1;i<=1;i++){float c=floor(u)+float(i),r=h(vec2(c,f+2.)),q=(u-c-.5-(h(vec2(c,f+5.))-.5)*.5)/mix(.20,.40,h(vec2(c,f+9.)));float b=r<.30?0.:mix(.35,1.,r)*exp(-pow(abs(q+.10*(fb(vec2(u*9.,f))-.5)),3.8)*1.5)*(1.+.34*(fb(vec2(u*5.+c,f*2.))-.5));t=max(t,b);}return t;}
vec3 land(vec2 p,float soft){vec3 c=sky(p);float g=exp(-pow((p.x-M.x)/520.,2.));
 for(int i=0;i<4;i++){float f=float(i),x=p.x+f*133.;float side=smoothstep(120.,620.,abs(p.x-690.));float ht=(karst(x,f)*mix(78.,215.,f/3.)*mix(i<2?.62:.0,1.,side)+4.+12.*fb(vec2(x*.012,f))+26.*(fb(vec2(x*.040,f*3.))-.5)*side);
  float y=HOR-p.y,a=smoothstep(-1.-soft,1.+soft,ht-y);vec3 hz=vec3(.200,.285,.400)+vec3(.10,.10,.09)*g,k=mix(hz,vec3(.030,.055,.105),mix(.24,.93,f/3.));
  k+=vec3(.8,.95,1.2)*(fb(vec2(x*.075,p.y*.016+f))-.5)*.060*f/3.;k=mix(k,hz,smoothstep(ht*.85+18.,0.,y)*mix(.75,.42,f/3.));k+=vec3(.6,.68,.78)*smoothstep(7.,0.,ht-y)*.035*(1.+g);c=mix(c,k,a);}
 float m=fb(vec2(p.x*.0032+4.,p.y*.02))*exp(-pow((HOR-p.y)/38.,2.));return mix(c,vec3(.235,.320,.435)+vec3(.12)*g,clamp(m*1.05,0.,.75));}
const vec2 B=vec2(1010.,694.);
float hat(vec2 q){return max(-q.y,abs(q.x)-(1.-q.y)*1.);}
vec2 boat(vec2 p){vec2 q=(p-B)*vec2(1.,-1.); // x: body distance, y: lantern distance
 float k=q.x/68.,top=5.+15.*pow(abs(k),3.),bot=-6.*(1.-k*k*k*k);float hull=max(max(q.y-top,bot-q.y),abs(q.x)-68.);
 vec2 r=q-vec2(-14.,5.);float roof=max(length(r/vec2(24.,19.))-1.,-r.y/19.)*19.;
 vec2 m=q-vec2(37.,8.);float man=min(max(abs(m.x+m.y*.06)-(4.6-m.y*.09),max(-m.y,m.y-23.)),length(m-vec2(-1.4,25.5))-3.1);
 vec2 ha=(m-vec2(-1.6,26.5))/vec2(8.6,5.4);float ht=max(-ha.y,abs(ha.x)+ha.y-1.)*4.6;float pole=min(seg(q,vec2(56.,-30.),vec2(30.,62.))-.7,seg(m,vec2(0.,18.),vec2(7.,13.))-1.3);
 float mast=min(seg(q,vec2(-46.,8.),vec2(-46.,30.))-.6,seg(q,vec2(-46.,30.),vec2(-53.,29.))-.5);
 return vec2(min(min(min(hull,roof),min(man,ht)),min(pole,mast)),length((q-vec2(-53.,22.))/vec2(1.,1.35))-3.4);}
void main(){vec2 p=vec2(gl_FragCoord.x,H*S-gl_FragCoord.y)/S;vec3 c;
 if(p.y<HOR)c=land(p,0.);
 else{float dy=p.y-HOR,z=1000./max(dy,.6);vec2 w=vec2((p.x-720.)*z/1000.,z),r=ripple(w,z,dy);
  vec3 s=vec3(0.);for(int i=0;i<9;i++){float k=(float(i)-4.)/4.;s+=land(vec2(p.x+r.x*5.+k*2.,clamp(HOR-dy*1.02+r.y*5.+k*(4.+dy*.09),0.,HOR-.5)),2.+dy*.03);}s/=9.;
  c=mix(vec3(.018,.040,.085),s,mix(.90,.44,smoothstep(0.,330.,dy)));
  float col=exp(-pow((p.x-M.x+r.x*8.)/(24.+dy*.24),2.)),g=smoothstep(.52,.80,ns(vec2(w.x*7.,w.y*w.y*1.2+dy*.36))*.62+ns(vec2(w.x*17.+3.,dy*.60))*.5);
  c+=vec3(.86,.90,.92)*col*(g*.62+.09)*smoothstep(3.,26.,dy)*exp(-dy/240.);
  // the boat's own dark, and its lantern's gold, upside down
  if(p.y>B.y){vec2 bp=vec2(p.x+r.x*2.2,2.*B.y+4.-p.y+r.y*2.4);vec2 bd=boat(bp);c=mix(c,vec3(.012,.024,.050),smoothstep(1.8,-1.8,bd.x)*.74*exp(-(p.y-B.y)/95.));}
  vec2 L=B+vec2(-53.,-22.);float lx=exp(-pow((p.x-L.x+r.x*5.)/(4.+(p.y-B.y)*.07),2.));c+=vec3(1.,.60,.24)*lx*step(B.y,p.y)*(g*.9+.14)*exp(-(p.y-B.y)/70.)*.95;
  float m=smoothstep(.34,.78,fb(vec2(p.x*.0034+4.,p.y*.017)))*exp(-dy/60.)+exp(-dy/13.)*.5;c=mix(c,vec3(.245,.330,.445),clamp(m*.55,0.,.7));}
 vec2 b=boat(p);vec2 L=B+vec2(-53.,-22.);float ld=length(p-L);
 vec3 bc=vec3(.020,.032,.058)+vec3(1.,.55,.22)*exp(-ld/22.)*.42;c=mix(c,bc,smoothstep(.8,-.8,b.x));
 c+=vec3(1.,.58,.24)*(exp(-ld/11.)*.62+exp(-ld/42.)*.20);c=mix(c,vec3(1.,.84,.52),smoothstep(.8,-.8,b.y));
 o=vec4(finish(c,.66),1.);}
