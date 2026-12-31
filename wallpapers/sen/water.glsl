#version 300 es
precision highp float;out vec4 o;uniform sampler2D Up,Re;uniform vec2 sun;uniform vec3 top,mid,low,glow,hill,haze,water;uniform float sunR,mist,key,S;
const float HOR=528.,W=1440.,H=900.;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
float box(vec2 p,vec2 b){vec2 d=abs(p)-b;return max(d.x,d.y);}
// a small tower on the far shore
float tower(vec2 p){float d=1e3;for(int i=0;i<5;i++){float f=float(i),w=7.5-f*1.05,y=f*8.2;d=min(d,box(p-vec2(0,y+3.),vec2(w*.62,3.6)));float t=(p.y-(y+6.2))/2.4;float ww=mix(w*1.28,w*.55,clamp(t,0.,1.))+.9*pow(abs(p.x)/w,6.)*0.;d=min(d,max(abs(p.x)-ww,max(-t,t-1.)*2.4));}d=min(d,box(p-vec2(0,43.),vec2(.7,3.)));return d;}
vec3 sky(vec2 p,float soft){float y=clamp(p.y/HOR,0.,1.);float e=pow(y,1.5);vec3 c=mix(top,mid,smoothstep(0.,.78,e));
 float dx=(p.x-sun.x)/W;float near=exp(-dx*dx*(key<.5?15.:5.));
 c=mix(c,low,smoothstep(.50,1.06,y)*((key<.5?.13:.26)+(key<.5?.75:.62)*near)*(key>1.5?.62:1.));
 float d=length((p-sun)*vec2(1.,key>1.5?1.:1.35));
 c+=glow*(exp(-d/46.)*.34+exp(-d/170.)*.22+exp(-d/420.)*.10)*(key>1.5?.55:.80);
 // long, thin cloud, lit from the sun's side
 float cl=fb(vec2(p.x*.0023+3.*key,p.y*.0135+key));cl=smoothstep(.50,.80,cl)*smoothstep(.06,.4,y)*smoothstep(1.02,.72,y);
 c=mix(c,mix(mid*1.12,low*1.02,near*.8),cl*(key>1.5?.22:.42));
 if(key>1.5){vec2 g=floor(p/5.);float s=h(g+3.);vec2 q=(fract(p/5.)-.5)*5.+vec2(h(g+1.),h(g+9.))*3.-1.5;c+=vec3(.75,.9,.85)*step(.9965,s)*exp(-dot(q,q)*3.)*smoothstep(.75,.1,y)*(h(g)*.6+.12);}
 float disc=smoothstep(sunR+.8+soft,sunR-.8-soft,length(p-sun));vec3 dc=key>1.5?vec3(.93,.96,.86)*(.90+.10*smoothstep(.35,.6,fb((p-sun)*.055+4.))):mix(glow,vec3(1.,.96,.86),.72);
 c=mix(c,dc,disc*(key>1.5?.96:.88));
 return c;}
vec3 land(vec2 p,float soft){vec3 c=sky(p,soft);float near=exp(-pow((p.x-sun.x)/W,2.)*(key<.5?16.:7.));
 for(int i=0;i<5;i++){float f=float(i),x=p.x*mix(.0020,.0052,f/4.)+f*17.3+2.;float e=fb(vec2(x,f*3.1));
  float amp=mix(250.,62.,f/4.),base=mix(20.,4.,f/4.);float open=mix(.55,1.,smoothstep(.0,.42,abs(p.x-650.)/W));
  float ht=base+amp*pow(max(e-.22,0.),1.35)*open*1.25;float y=HOR-p.y;
  float a=smoothstep(-1.-soft,1.+soft,ht-y);
  vec3 hz=mix(haze,low*1.02,near*.55);vec3 k=mix(hz,hill,mix(.24,.88,f/4.));if(i==0)k=mix(c,key>1.5?hz:hill,key>1.5?.22:.26);
  k=mix(k,hz,smoothstep(ht*.95,0.,y)*mix(.80,.34,f/4.)*mist*(i==0?.6:1.1));
  k+=glow*near*smoothstep(9.,0.,ht-y)*.05;
  c=mix(c,k,a);
  if(i==2){vec2 q=p-vec2(415.,HOR-8.);q.y=-q.y;float t=smoothstep(.7+soft,-.7-soft,tower(q*.62));c=mix(c,mix(hz,hill,.60),t*(.80+.2*smoothstep(0.,40.,q.y)));}
 }
 // shoreline mist
 float m=fb(vec2(p.x*.0032+9.,p.y*.020))*exp(-pow((HOR-p.y)/44.,2.));c=mix(c,mix(haze,low,near*.55),clamp(m*1.35*mist,0.,.86));
 return c;}
float wave(vec2 w){return fb(w*vec2(1.1,3.2))+.5*fb(w*vec2(2.7,8.5)+4.);}
void main(){vec2 p=vec2(gl_FragCoord.x,H*S-gl_FragCoord.y)/S;vec3 c;float near=exp(-pow((p.x-sun.x)/W,2.)*(key<.5?16.:7.));
 if(p.y<HOR)c=land(p,0.);
 else{float dy=p.y-HOR,z=1000./max(dy,.6);vec2 w=vec2((p.x-720.)*z/1000.,z);
  float e=.02,a=wave(w),sx=(wave(w+vec2(e,0))-a)/e,sz=(wave(w+vec2(0,e*z*.3))-a)/(e*z*.3);
  float amp=smoothstep(4.,90.,dy);vec2 r=vec2(sx*.9,sz*3.2)*amp;
  // rings leaving the stems
  vec3 ct[4]=vec3[4](vec3(1112.,734.,1.),vec3(262.,704.,.6),vec3(985.,690.,.6),vec3(905.,768.,key==1.?1.:0.));
  for(int i=0;i<4;i++){float zz=1000./(ct[i].y-HOR);vec2 q=w-vec2((ct[i].x-720.)*zz/1000.,zz);float d=length(q);r.y+=sin(d*46.)*exp(-d*4.6)*2.6*ct[i].z*smoothstep(.02,.08,d);}
  vec3 s=vec3(0.);for(int i=0;i<9;i++){float k=(float(i)-4.)/4.;s+=land(vec2(p.x+r.x*5.+k*2.,clamp(HOR-dy*.97+r.y*5.+k*(4.+dy*.09),0.,HOR-.5)),2.+dy*.03);}s/=9.;
  float fr=mix(.92,.40,smoothstep(0.,350.,dy));c=mix(water,s,fr);
  // broken light under the sun or moon
  float col=exp(-pow((p.x-sun.x+r.x*7.)/(16.+dy*.17),2.));float g=smoothstep(.54,.80,ns(vec2(w.x*7.,w.y*w.y*1.2+dy*.36))*.62+ns(vec2(w.x*17.+3.,dy*.60))*.5);
  c+=glow*col*(g*.62+.10)*smoothstep(3.,26.,dy)*exp(-dy/(key>1.5?230.:150.))*(key>1.5?.62:.82);
  vec4 q=texture(Re,(p+vec2(r.x*1.8,r.y*2.0)*(.35+dy*.0035))/vec2(W,H));
  c=mix(c,q.rgb/max(q.a,.001)*.74+water*.22,q.a*mix(.72,.56,smoothstep(100.,370.,dy)));
  // mist lying on the water
  float m=smoothstep(.32,.78,fb(vec2(p.x*.0034+key*4.,p.y*.017)))*exp(-dy/70.)+exp(-dy/13.)*.62;c=mix(c,mix(haze,low,near*.55),clamp(m*mist*.72,0.,.8));}
 vec4 u=texture(Up,clamp(p,vec2(9.),vec2(W,H)-9.)/vec2(W,H));
 c=c*(1.-u.a)+u.rgb;
 // a last thin veil in front of everything but the nearest leaves
 float v=smoothstep(.42,.85,fb(vec2(p.x*.0021+key*3.+5.,p.y*.0085)))*exp(-pow((p.y-HOR-42.)/64.,2.));c=mix(c,mix(haze,low,near*.5),v*.30*mist);
 if(key<.5){vec2 d=p-sun;float an=atan(d.y,d.x);float ry=smoothstep(.25,.90,ns(vec2(an*5.,1.))*.7+ns(vec2(an*11.,3.))*.3);c+=glow*ry*exp(-length(d)/300.)*.075*smoothstep(20.,110.,length(d));}
 if(key>1.5){for(int i=0;i<11;i++){float f=float(i);vec2 q=vec2(i<7?930.+h(vec2(f,2.))*440.:70.+h(vec2(f,2.))*330.,560.+h(vec2(f,7.))*190.);float d=length(p-q),b=.35+.65*h(vec2(f,4.));c+=vec3(1.,.86,.48)*(exp(-d*d*.55)*.85+exp(-d/6.5)*.24)*b;}}
 // quiet middle for the clock, soft corners, a breath of grain against banding
 vec2 k=(p-vec2(720.,430.))/vec2(980.,640.);c*=mix(1.,.70,smoothstep(.35,1.25,dot(k,k)));
 c*=1.-.13*exp(-dot((p-vec2(720.,345.))/vec2(330.,150.),(p-vec2(720.,345.))/vec2(330.,150.)));
 c=c/(1.+max(c-.82,0.)*.75);
 c+=(h(gl_FragCoord.xy*.37+key)-.5)/170.;o=vec4(c,1.);}
