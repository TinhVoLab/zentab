// A bamboo grove in bright morning mist. Pale in the middle for dark text; the near stalks stand at the sides.
// sprays: a thin drooping twig with a fan of narrow leaves at its tip. x: cover, y: shade of the leaf
float blade(vec2 p,vec2 o,float an,float len,float w){vec2 q=p-o,d=vec2(cos(an),sin(an));float u=dot(q,d)/len,v=dot(q,vec2(-d.y,d.x))+len*.10*u*u;if(u<0.||u>1.)return 0.;return smoothstep(.9,-.5,abs(v)-w*2.1*pow(u,.42)*pow(1.-u,.85));}
// how leafy the grove is at a point: thick overhead and to the sides, bare in the middle
float thick(vec2 p,float gap,float k){float edge=smoothstep(gap*.62+30.,gap*.62+430.,abs(p.x-735.)),hi=smoothstep(mix(430.,370.,k),0.,p.y);return clamp(edge*.40+hi*.46*(.35+edge),0.,.7)*smoothstep(680.,440.,p.y)*mix(.75,1.,k);}
vec2 leafy(vec2 p,float sz,float seed,float gap,float k0){vec2 r=vec2(0.);vec2 g=floor(p/sz);for(int y=-3;y<=1;y++)for(int x=-3;x<=3;x++){vec2 c=g+vec2(x,y);vec2 o=(c+vec2(h(c+seed+1.),h(c+seed+2.)))*sz;if(h(c+seed)>thick(o,gap,k0)*.80)continue;
  float dir=h(c+seed+3.)<.5?1.:-1.,an=1.5708-dir*mix(.35,1.15,h(c+seed+4.)),tl=sz*mix(.35,.7,h(c+seed+5.));vec2 tip=o+vec2(cos(an),sin(an))*tl;float tw=smoothstep(.9,-.3,seg(p,o,tip)-sz*.006);if(tw>r.x)r=vec2(tw,.15);
  for(int k=0;k<6;k++){float f=float(k),e=h(c+seed+f*3.1+9.);vec2 b=mix(tip,o,f<4.?f*.05:.30+.22*(f-4.));float la=an+(f-1.5)*.36*(f<4.?1.:0.)+(f>=4.?(f==4.?.75:-.75):0.)+(e-.5)*.30;la=mix(la,1.5708,.22);float a=blade(p,b,la,sz*mix(.55,.92,e),sz*.036);if(a>r.x)r=vec2(a,.3+.7*e);}}return r;}
vec3 mistc(vec2 p){float r=length((p-vec2(800.,300.))/vec2(760.,560.));vec3 c=mix(vec3(.965,.965,.900),vec3(.735,.830,.715),smoothstep(.12,1.35,r));return c+vec3(.03,.025,0.)*exp(-r*r*5.);}
void main(){vec2 p=vec2(gl_FragCoord.x,H*S-gl_FragCoord.y)/S;vec3 c=mistc(p);const float HOR=560.;
 // the floor is only a green that comes up through the mist
 float dy=p.y-HOR;if(dy>0.){float n=fb(vec2((p.x-735.)/(dy+120.)*3.2,140./(dy+40.)*6.));vec3 g=mix(vec3(.520,.655,.430),vec3(.730,.800,.560),n);c=mix(c,g,smoothstep(20.,380.,dy)*.80);}
 for(int i=0;i<8;i++){float f=float(i),k=f/7.;float sp=mix(34.,250.,pow(k,1.6)),wd=mix(3.2,25.,pow(k,1.7));float foot=HOR+mix(40.,560.,pow(k,1.7));float gap=mix(0.,540.,smoothstep(.10,.92,k));
  vec3 fog=mistc(p);float vis=mix(.16,.97,pow(k,1.05));
  float cx=floor(p.x/sp+f*.37);for(int j=-1;j<=1;j++){float id=cx+float(j);float rx=h(vec2(id,f*3.1+1.));float x0=(id-f*.37+.5+(rx-.5)*.75)*sp;if(abs(x0-735.)<gap*mix(.86,1.1,rx)||h(vec2(id,f+20.))<.12)continue;
   float up=(foot-p.y)/900.;float x=x0+(h(vec2(id,f+7.))-.5)*mix(26.,120.,k)*up+sign(x0-735.)*-mix(8.,54.,k)*up*up*h(vec2(id,f+8.));float w=wd*mix(.76,1.18,h(vec2(id,f+9.)))*(1.-.22*up);
   float seg=mix(64.,158.,k)*mix(.85,1.2,h(vec2(id,f+4.))),v=(foot-p.y)/seg+h(vec2(id,f+5.)),fr=fract(v),nd=min(fr,1.-fr)*seg;w*=1.+.10*exp(-nd*nd/(w*w*.05+.6));
   float u=(p.x-x)/w,a=smoothstep(w+.8,w-.8,abs(p.x-x))*smoothstep(foot+6.,foot-mix(60.,190.,k),p.y);if(a<=0.)continue;
   float tone=h(vec2(id,f+6.));vec3 b=mix(vec3(.235,.400,.215),vec3(.520,.600,.300),tone);float side=sign(735.-x0);float cyl=sqrt(max(1.-u*u,0.));b*=.44+.66*cyl+.34*smoothstep(-.4,.9,u*side)*cyl;b+=vec3(.22,.24,.14)*exp(-pow((u*side-.46)/.16,2.))*.75;
   b*=.93+.14*fb(vec2(p.x*.5,p.y*.02+id));b=mix(b,b*.50,exp(-nd*nd/(w*.04+.55)));b+=vec3(.42,.44,.36)*exp(-pow((fr*seg-w*.30)/(w*.13+.6),2.))*.45;b*=mix(.72,1.,smoothstep(0.,90.*k+10.,foot-p.y));
   c=mix(c,mix(fog,b,vis),a);}
  if(i>1){float sz=mix(26.,98.,pow(k,1.4));
   {vec2 lf=leafy(p,sz*1.35,f*3.,gap,k);float a=lf.x;vec3 b=mix(vec3(.255,.420,.205),vec3(.600,.705,.335),lf.y)*mix(1.,.86,k);c=mix(c,mix(fog,b,vis*.90),a*mix(.75,.94,k));}}
  // mist between one row and the next
  float m=fb(vec2(p.x*.0024+f*3.7,p.y*.006+f))*mix(.42,.05,k)+smoothstep(foot-150.,foot+10.,p.y)*mix(.40,.0,k);c=mix(c,fog,clamp(m,0.,.7));}
 vec2 r=mat2(.86,.51,-.51,.86)*(p-vec2(960.,-120.));float ray=smoothstep(.42,.80,fb(vec2(r.x*.0085,r.y*.0006+3.)))*smoothstep(860.,60.,p.y)*exp(-pow(r.x/520.,2.));c=mix(c,vec3(1.,.990,.925),ray*.42);
 vec2 q=(p-vec2(735.,385.))/vec2(430.,250.);c=mix(c,mistc(p),exp(-dot(q,q)*1.3)*.42);
 o=vec4(finishL(c),1.);}
