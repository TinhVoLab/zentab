const float HOR=402.;const vec2 M=vec2(1128.,318.);
vec3 sky(vec2 p){float y=clamp(p.y/HOR,0.,1.);float d=length((p-M)*vec2(1.,1.25));vec3 c=mix(vec3(.800,.835,.860),vec3(.975,.860,.770),smoothstep(0.,.95,y));c=mix(c,vec3(1.,.80,.64),exp(-d/330.)*.62);
 float cl=smoothstep(.48,.82,fb(vec2(p.x*.0021+6.,p.y*.0145+2.)))*smoothstep(.04,.3,y)*smoothstep(1.,.7,y);c=mix(c,vec3(1.,.935,.885),cl*.75);
 c=mix(c,vec3(1.,.915,.775),exp(-d/62.)*.80+exp(-d/170.)*.20);c=mix(c,vec3(1.,.985,.935),smoothstep(26.,24.,length(p-M)));return c;}
vec3 far(vec2 p){vec3 c=sky(p);float g=exp(-pow((p.x-M.x)/430.,2.));for(int i=0;i<4;i++){float f=float(i),e=fb(vec2(p.x*mix(.0021,.0042,f/3.)+f*9.7+1.,f*2.));float ht=mix(8.,-44.,f/3.)+mix(235.,170.,f/3.)*pow(max(e-.2,0.),1.25);float y=HOR-p.y,a=smoothstep(-1.,1.,ht-y);
  vec3 hz=mix(vec3(.955,.865,.800),vec3(1.,.84,.70),g),k=mix(hz,vec3(.505,.565,.575),mix(.17,.60,f/3.));k=mix(k,hz,smoothstep(ht+30.,ht-70.,y)*.72);c=mix(c,k,a);}return c;}
// paddies cut into the slopes: flat water, steep green banks
const float ST=.10;
float base(vec2 q){float s=.30*pow(abs(q.x+.5)*.34,1.7)*smoothstep(2.,8.,q.y)+.030*max(q.y-7.,0.);s+=1.75*(ns(q*vec2(.23,.19)+vec2(3.3,7.1))-.45)+.55*(ns(q*.52+vec2(2.,5.))-.5)+.13*(ns(q*1.4)-.5);return s;}
float T(vec2 q,out float f,out float id){float b=base(q)/ST;id=floor(b);f=b-id;return ST*(id+smoothstep(.86,1.,f));}
const vec2 HUT=vec2(3.10,8.3);
float box(vec3 p,vec3 b){vec3 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.);}
vec2 hut(vec3 p,float g){vec3 q=(p-vec3(HUT.x,g,HUT.y))/.78;q.xz=mat2(.86,-.51,.51,.86)*q.xz;float b=box(q-vec3(0.,.115,0.),vec3(.15,.12,.105));vec3 r=q-vec3(0.,.235,0.);float rf=max(max(dot(vec2(abs(r.z),r.y),normalize(vec2(1.,1.05)))-.128,-r.y),abs(r.x)-.20+r.y*.35);return b<rf?vec2(b*.7,1.):vec2(rf*.6,2.);}
float tree(vec3 p,vec2 at,float g,float s){vec3 q=(p-vec3(at.x,g,at.y))/s;float d=1e3;for(int i=0;i<6;i++){float f=float(i);vec3 c=vec3(h(vec2(f,s))-.5,.52+.42*h(vec2(f,s+2.)),h(vec2(f,s+4.))-.5)*vec3(.44,1.,.44);d=min(d,length(q-c)-.17-.05*h(vec2(f,8.)));}d+=.055*(ns(q.xy*17.)+ns(q.zy*17.)-1.);d=min(d,max(length(q.xz)-.022,q.y-.6));return d*s;}
void main(){vec2 p=vec2(gl_FragCoord.x,H*S-gl_FragCoord.y)/S;vec3 c=far(p);float g=exp(-pow((p.x-M.x)/430.,2.));
 vec3 ro=vec3(0.,2.30,0.),rd=normalize(vec3((p.x-720.)/1000.,(HOR-p.y)/1000.,1.));vec3 L=normalize(vec3((M.x-720.)/1000.,.30,1.));
 float f,id,t=1.2,ff;float gh=T(HUT,ff,ff);vec2 t1=HUT+vec2(.36,.20),t2=HUT+vec2(-.36,.36);float g1=T(t1,ff,ff),g2=T(t2,ff,ff);float hit=0.;vec3 q;
 for(int i=0;i<1300;i++){q=ro+rd*t;float d=(q.y-T(q.xz,f,id))*.20;float k=1.;if(length(q.xz-HUT)<1.){vec2 u=hut(q,gh);if(u.x<d){d=u.x;k=1.+u.y;}float a=min(tree(q,t1,g1,.62),tree(q,t2,g2,.46));if(a*.6<d){d=a*.6;k=4.;}}
  if(d<.0004*t){hit=k;break;}t+=clamp(d,.0004*t,.12);if(t>24.)break;}
 if(hit>0.){vec3 s;vec3 mist=mix(vec3(.965,.880,.815),vec3(1.,.850,.715),g);
  if(hit<1.5){vec2 e=vec2(.004*t,0.);float a,b;vec3 n=normalize(vec3(T(q.xz-e.xy,a,b)-T(q.xz+e.xy,a,b),2.*e.x,T(q.xz-e.yx,a,b)-T(q.xz+e.yx,a,b)));float w;T(q.xz,f,id);
   vec2 cell=vec2(id,floor(q.x*.55+id*.37+.35*sin(q.z*1.3)));float r=.5+1.25*(fb(vec2(q.x*.42+id*5.3,q.z*.36+id*1.7))-.5);vec2 rp=vec2(q.x*7.,q.z*22.);float wv=(fb(rp)-.5);
   vec2 m=vec2(p.x+wv*26.,HOR-(p.y-HOR)*.62-20.+wv*30.);vec3 wat=far(clamp(m,vec2(0.),vec2(W,HOR)))*vec3(.94,.95,.97);wat+=vec3(1.,.80,.52)*exp(-pow((p.x-M.x+wv*60.)/(60.+(p.y-HOR)*.22),2.))*.30;
   float rice=smoothstep(.44,.66,r)*.86+.05;float row=.5+.5*sin(q.x*150.+sin(q.z*9.)*2.);vec3 gr=mix(vec3(.560,.700,.420),vec3(.740,.780,.460),fb(q.xz*.8+id))*(.86+.18*fb(q.xz*9.)+.05*row*smoothstep(9.,3.,t));
   s=mix(wat,gr,rice*(.82+.18*fb(q.xz*3.)));
   float bank=smoothstep(.85,.89,f);vec3 bk=mix(vec3(.330,.480,.285),vec3(.540,.620,.340),fb(q.xz*vec2(14.,14.)+q.y*30.))*(.70+.62*clamp(dot(n,L)+.35,0.,1.));s=mix(s,bk,bank);
   s=mix(s,vec3(.78,.77,.50),smoothstep(.78,.845,f)*(1.-bank)*.62);s*=mix(1.,.80,smoothstep(.10,.0,f)*(1.-bank));s+=vec3(1.,.74,.45)*g*.07;
  }else{vec2 e=vec2(.002,0.);vec3 b;if(hit<3.5){b=hit<2.5?vec3(.430,.345,.270):vec3(.640,.545,.400);s=b*(.80+.25*g);s*=.84+.30*fb(hit>2.5?vec2(q.x*60.,q.y*9.):vec2(q.x*70.,q.y*8.));}else s=mix(vec3(.300,.395,.260),vec3(.520,.560,.310),fb(q.xy*13.))*(.85+.25*smoothstep(gh,gh+.6,q.y));}
  float fg=1.-exp(-pow(t*.074,2.3));fg+=smoothstep(.52,.86,fb(vec2(p.x*.0032+3.,p.y*.0085+t*.05)))*smoothstep(3.,9.,t)*.55;fg=clamp(fg,0.,.97);c=mix(s,mist,fg);}
 float v=smoothstep(.40,.85,fb(vec2(p.x*.0026+8.,p.y*.010)))*exp(-pow((p.y-HOR-40.)/70.,2.));v=max(v*.62,exp(-pow((p.y-HOR-8.)/26.,2.))*.62);c=mix(c,mix(vec3(.985,.915,.860),vec3(1.,.88,.76),g),v);
 o=vec4(finishL(c),1.);}
