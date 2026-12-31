// One lake, three hours. Lotuses and leaves are real meshes; sky, hills, mist and water are a shader.
const W=1440,H=900,S=window.SCALE||2,F=1000,HOR=528;
const P={
 som:{ key:0, sun:[1180,462], sunR:19, top:[.22,.31,.37], mid:[.35,.42,.46], low:[.90,.66,.51], glow:[1.0,.74,.50], hill:[.20,.29,.35], haze:[.50,.48,.48], water:[.09,.16,.20], mist:.75,
   L:[.35,.32,.95], lc:[1.25,.98,.74], amb:[.50,.57,.63], leaf:[.105,.215,.165], open:.66, sat:1. },
 chieu:{ key:1, sun:[330,492], sunR:23, top:[.13,.10,.21], mid:[.36,.20,.33], low:[.95,.50,.36], glow:[1.0,.52,.28], hill:[.19,.12,.22], haze:[.62,.34,.38], water:[.09,.06,.13], mist:.45,
   L:[-.80,.25,.75], lc:[1.30,.76,.50], amb:[.44,.36,.50], leaf:[.115,.150,.150], open:.84, sat:1. },
 ngoc:{ key:2, sun:[1118,176], sunR:25, top:[.050,.115,.118], mid:[.120,.245,.228], low:[.32,.49,.44], glow:[.80,.92,.80], hill:[.060,.140,.135], haze:[.30,.46,.415], water:[.030,.080,.076], mist:.62,
   L:[.35,.80,.45], lc:[.86,1.0,.90], amb:[.36,.48,.45], leaf:[.055,.165,.130], open:.96, sat:1. },
};
const mix=(a,b,t)=>a+(b-a)*t, rad=Math.PI/180;
let seed=7; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const glc=canvas(W*S,H*S), gl=glc.getContext('webgl2',{antialias:true,preserveDrawingBuffer:true,premultipliedAlpha:true});
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);return p}
const V=`#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec4 t;uniform float mir;out vec3 P,N;out vec4 T;
void main(){P=p;N=n;T=t;vec3 q=vec3(p.x,p.y*mir,p.z);float y=${HOR}.-${F}.*(q.y-1.)/q.z,x=${F}.*q.x/q.z/${W/2}.;gl_Position=vec4(x*q.z,(1.-y/${H/2}.)*q.z,(q.z*1.02-2.02),q.z);}`;
const M=`#version 300 es
precision highp float;in vec3 P,N;in vec4 T;out vec4 o;uniform vec3 L,lc,amb,leaf,haze;uniform float kind,mir,night,fog;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec3 v=normalize(P-vec3(0,1,0)),n=normalize(N),l=normalize(L);float face=dot(n,v);if(face>0.)n=-n;
 float d=dot(n,l),wrap=clamp((d+.45)/1.45,0.,1.),thru=clamp((-d+.25)/1.25,0.,1.),rim=pow(1.-abs(dot(n,v)),3.);vec3 c;
 vec3 a=amb*(.62+.45*n.y);
 if(kind<.5){ // petal: T = u, v, whorl, inside
  float u=T.x,w=T.y;vec3 pale=vec3(1.,.93,.90),pink=vec3(.96,.66,.75),deep=vec3(.86,.38,.54);
  float tip=smoothstep(.38,1.05,w+.10*u*u);c=mix(pale,pink,tip*.80);c=mix(c,deep,smoothstep(.80,1.03,w)*.45);
  c=mix(c,vec3(.98,.95,.76),smoothstep(.28,0.,w)*.55);
  float ve=abs(fract(u*6.5+.5)-.5)*2.;c*=1.-.075*smoothstep(.55,1.,ve)*smoothstep(0.,.3,w)*smoothstep(1.,.75,w);
  c*=.985+.03*ns(vec2(u*26.,w*5.));
  float ao=mix(.50,1.,smoothstep(0.,.62,w))*mix(.80,1.,T.z);
  vec3 tr=lc*vec3(1.02,.84,.84)*thru*.62*mix(.55,1.,w);
  c=c*(a*ao*1.22+lc*mix(vec3(1.),vec3(.95,1.02,1.08),.6)*wrap*.62*ao)+c*tr*ao+rim*lc*.13;
  c+=vec3(1.,.93,.88)*smoothstep(.90,1.,abs(u))*.07*lc;
 }else if(kind<1.5){ // leaf: T = local x, local z, r, id
  float r=T.z,an=atan(T.y,T.x),k=an*21./6.2832;float g=ns(T.xy*3.+T.w*9.)*.6+ns(T.xy*9.+T.w)*.4;
  c=leaf*(.78+.5*g);c=mix(c,leaf*vec3(1.45,1.25,.85),smoothstep(.55,1.,r)*.35*g);
  float side=face<0.?1.:0.;c=mix(c,leaf*vec3(1.35,1.3,1.15)+.03,side*0.);
  float wd=.10+.10*r,ve=smoothstep(wd,0.,abs(fract(k+.5)-.5)*r*1.6);float fk=smoothstep(.5,.62,r)*smoothstep(.05,0.,abs(abs(fract(k+.5)-.5)-(r-.5)*.62)*r);
  c+=leaf*ve*.34*smoothstep(1.,.80,r);c=mix(c,leaf*1.7+.02,smoothstep(.08,.02,r));c*=mix(.80,1.12,smoothstep(-.9,.9,T.x*l.x+T.y*l.z));
  vec3 hv=normalize(l-v);float sp=pow(max(dot(n,hv),0.),22.);float sheen=pow(1.-abs(dot(n,v)),2.);
  c=c*(a*1.15+lc*wrap*.78)+c*lc*vec3(.95,1.15,.45)*thru*.85+lc*sp*.13+haze*sheen*.24*max(n.y+.3,0.);
  c+=lc*leaf*smoothstep(.975,.998,r)*.45;
 }else if(kind<2.5){ // stem
  c=mix(leaf*2.1,vec3(.46,.44,.30),.30)*(a*1.1+lc*wrap*.9)+rim*lc*.16;c*=mix(.62,1.,smoothstep(0.,.5,T.y));
 }else if(kind<3.5){c=T.xyz*(a+lc*wrap*.8+lc*.22);
 }else{c=vec3(0.);}
 if(kind<3.5)c=mix(c,haze*.9,fog);
 float al=kind>3.5?.5:1.;o=vec4(c*al,al);}`;
const pm=prog(V,M);
function grid(nu,nv,f){ // f(u,v)->[x,y,z], tag(u,v)
 const p=[],t=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const r=f(i/nu,j/nv);p.push(r.slice(0,3));t.push(r.slice(3,7))}
 const at=(i,j)=>p[j*(nu+1)+i],n=[];const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const a=sub(at(Math.min(i+1,nu),j),at(Math.max(i-1,0),j)),b=sub(at(i,Math.min(j+1,nv)),at(i,Math.max(j-1,0)));const c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=Math.hypot(...c)||1;n.push(c.map(x=>x/l))}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=j*(nu+1)+i;ix.push(k,k+1,k+nu+1,k+1,k+nu+2,k+nu+1)}
 const d=new Float32Array(p.length*10);p.forEach((q,i)=>d.set([...q,...n[i],...t[i]],i*10));return{d,ix:new Uint32Array(ix)}}
function rot(p,ax,az){let[x,y,z]=p;let c=Math.cos(ax),s=Math.sin(ax);[y,z]=[y*c-z*s,y*s+z*c];c=Math.cos(az);s=Math.sin(az);[x,y]=[x*c-y*s,x*s+y*c];return[x,y,z]}
function petal(o,phi,th,Len,Wd,cup,bend,whorl){const N=24,sp=[[0,0]];for(let i=0;i<N;i++){const v=(i+.5)/N,a=th+bend*(.62-v)*1.0;sp.push([sp[i][0]+Math.sin(a)*Len/N,sp[i][1]+Math.cos(a)*Len/N])}
 const cp=Math.cos(phi),spn=Math.sin(phi),j=rnd()*.5-.25;
 return grid(18,N,(a,v)=>{const u=a*2-1,i=Math.round(v*N),an=th+bend*(.62-v);
  const w=Wd*1.52*Math.pow(v+.012,.55)*Math.pow(Math.max(1-v,0),.62)*(1+.12*v);
  const k=cup*w*(u*u)*1.0, side=u*w*(1-.12*cup*u*u), wob=.012*Len*Math.sin(v*7+u*3+j*9)*v;
  let r=sp[i][0]-Math.cos(an)*(k+wob)+.012,y=sp[i][1]+Math.sin(an)*(k+wob);
  const q=rot([r*cp-side*spn,y,r*spn+side*cp],o.tx,o.tz);return[q[0]+o.x,q[1]+o.y,q[2]+o.z,u,v,whorl,0]})}
function flower(x,y,z,R,b,tx=-.30,tz=0){const o={x,y,z,tx,tz},m=[];const sets=[[8,80,1.0,.30,.55,.95,1],[8,60,1.0,.32,.62,.95,.9],[8,40,.92,.32,.75,.85,.78],[6,22,.80,.30,.85,.7,.62]];
 sets.forEach(([n,th,len,w,cup,bend,wh],s)=>{for(let i=0;i<n;i++){const f=(i+(s%2)*.5+.13)/n*Math.PI*2,t=mix(-3-s*1.2,th+(rnd()*9-4.5),Math.pow(b,1+s*.22))*rad;m.push([0,petal(o,f,t,R*len*(1+rnd()*.07-.03),R*w*mix(.95,1,b),mix(1.05,cup,b),mix(1.42,bend,b),wh)])}});
 if(b>.4){const g=(p)=>{const q=rot(p,tx,tz);return[q[0]+x,q[1]+y,q[2]+z]};const r=R*.17,h=R*.30;
  m.push([3,grid(24,8,(a,v)=>{const f=a*6.2832,rr=v<.75?mix(.45,1,v/.75)*r:r*(1-(v-.75)*4),yy=v<.75?h*v/.75:h;return[...g([Math.cos(f)*rr,yy,Math.sin(f)*rr]),.86,.80,.38,0]})]);
  for(let i=0;i<70;i++){const f=rnd()*6.28,rr=r*(1.15+rnd()*.75),hh=h*(.80+rnd()*.5);m.push([3,grid(4,3,(a,v)=>{const k=.010*R*(v>.6?2.0:.7),e=a*6.28;return[...g([Math.cos(f)*mix(r*.6,rr,v)+Math.cos(e)*k,hh*v,Math.sin(f)*mix(r*.6,rr,v)+Math.sin(e)*k]),.99,.80,.40,0]})])}}
 return m}
function stem(x0,z0,x1,y1,z1,r){const b=(rnd()-.5)*.16;return[[2,grid(10,24,(a,v)=>{const f=a*6.2832,k=Math.sin(v*Math.PI)*b;return[mix(x0,x1,v)+k+Math.cos(f)*r,mix(-.02,y1,v),mix(z0,z1,v)+Math.sin(f)*r,0,v,0,0]})]]}
function leaf(x,y,z,R,o={}){const{cup=.22,wave=.07,tx=0,tz=0,id=rnd()}=o,q=rnd()*6,k=3+Math.floor(rnd()*3);
 return[[1,grid(120,26,(a,v)=>{const f=a*6.2832,ed=1+.022*Math.sin(f*7+q)+.012*Math.sin(f*2+q*2),r=v*R*ed;
  const yy=R*(cup*v*v-.06*Math.exp(-v*v*60)+wave*v*v*v*Math.sin(f*k+q)+wave*.35*v*v*Math.sin(f*9+q));
  const p=rot([Math.cos(f)*r,yy,Math.sin(f)*r],tx,tz);return[p[0]+x,p[1]+y,p[2]+z,Math.cos(f)*v,Math.sin(f)*v,v,id]})]]}
// place by screen: px across, and the screen line its foot stands on
const foot=(px,py)=>{const z=F/(py-HOR);return[(px-W/2)*z/F,z]};
function scene(p){const o=[],add=(z,blur,m,fog=0,pad=false)=>o.push({z,blur,m,fog,pad});
 const pad=(px,py,R,blur=0)=>{const[x,z]=foot(px,py);add(z,blur,leaf(x,.012,z,R,{cup:.035,wave:.013}),Math.min(.62,Math.max(0,(z-4)*.035)),true)};
 const up=(px,py,h,R,tx,tz,blur=0,lean=0)=>{const[x,z]=foot(px,py);add(z,blur,[...stem(x,z,x+lean,h,z,.0115),...leaf(x+lean,h,z,R,{cup:.26,wave:.085,tx,tz})],Math.min(.6,Math.max(0,(z-4)*.05)))};
 const fl=(px,py,h,R,b,tx=-.3,tz=0,blur=0,lean=0)=>{const[x,z]=foot(px,py);add(z,blur,[...stem(x,z,x+lean,h+.01,z,.0115),...flower(x+lean,h,z,R,b,tx,tz)],Math.min(.6,Math.max(0,(z-4.6)*.05)))};
 // far, small, dissolving
 [[250,546,.62],[318,550,.55],[402,545,.6],[560,549,.5],[905,547,.6],[985,551,.6],[1290,546,.7],[1350,552,.6],[120,551,.7],[690,545,.5]].forEach(a=>pad(...a));
 [[190,568,.55],[270,575,.42],[1210,566,.52],[1330,574,.5],[1010,572,.40],[60,580,.5]].forEach(a=>pad(...a));
 up(1268,566,.86,.40,-.35,.12);up(1322,570,.62,.36,-.3,-.2);fl(1238,568,1.02,.17,.5);up(150,569,.80,.38,-.35,-.15);fl(196,571,.98,.15,.12);
 // middle water
 [[352,628,.40],[1240,640,.44],[968,646,.33],[1385,632,.40],[92,640,.42],[222,668,.34]].forEach(a=>pad(...a));
 // the hero and its company
 up(1318,700,.70,.44,-.42,-.20,0,.05);
 fl(1112,734,.52,.47,p.open,-.34,.05,0,-.03);
 fl(1226,716,.90,.25,.04,-.05,-.12,0,.04);
 up(985,690,.34,.25,-.40,.16,0,-.04);
 [[1216,786,.32],[1000,790,.25],[1350,766,.38]].forEach(a=>pad(...a));
 up(168,716,.72,.36,-.45,.22,.6,-.04);fl(262,704,.62,.22,.02,-.05,.12,.5,.02);pad(120,770,.36,.5);pad(330,762,.24,.4);
 // close to the eye, out of focus
 pad(1330,868,.46,2.4);pad(60,872,.44,2.6);pad(470,884,.20,2.2);
 if(p.key===1){const[x,z]=foot(905,768);seed=99;const m=petal({x:x,y:.02,z,tx:0,tz:0},.5,88*rad,.24,.075,.5,.8,1);add(z,0,[[0,m]],0,true)}
 return o.sort((a,b)=>b.z-a.z)}
function drawObj(p,ob,mir,shadow){gl.viewport(0,0,W*S,H*S);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.useProgram(pm);
 const U=(n,v)=>{const l=gl.getUniformLocation(pm,n);Array.isArray(v)?gl.uniform3fv(l,v):gl.uniform1f(l,v)};U('L',p.L);U('lc',p.lc);U('amb',p.amb);U('leaf',p.leaf);U('haze',p.haze);U('mir',mir);U('fog',ob.fog);
 for(const[k,g]of ob.m){U('kind',shadow?4:k);const b=gl.createBuffer(),e=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,g.d,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,g.ix,gl.STATIC_DRAW);
  [[0,3,0],[1,3,12],[2,4,24]].forEach(([i,n,of])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,of)});gl.drawElements(gl.TRIANGLES,g.ix.length,gl.UNSIGNED_INT,0);gl.deleteBuffer(b);gl.deleteBuffer(e)}}
const C=()=>window.WATER_SHADER;
window.render=function(name){const p=P[name];seed=7;const obs=scene(p),up=canvas(W*S,H*S),re=canvas(W*S,H*S),gu=up.getContext('2d'),gr=re.getContext('2d');
 for(const o of obs){gu.filter=o.blur?`blur(${o.blur*S}px)`:'none';
  if(o.pad){drawObj(p,o,1,true);gr.filter=`blur(${2.5*S}px)`;gr.drawImage(glc,0,3*S)}else{drawObj(p,o,-1);gr.filter=`blur(${(.5+o.blur)*S}px)`;gr.drawImage(glc,0,0)}
  drawObj(p,o,1);gu.drawImage(glc,0,0)}
 const q=prog(`#version 300 es
 void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0,1);}`,C());gl.useProgram(q);gl.disable(gl.DEPTH_TEST);[0,1,2].forEach(i=>gl.disableVertexAttribArray(i));
 [up,re].forEach((c,i)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.uniform1i(gl.getUniformLocation(q,i?'Re':'Up'),i)});
 const U=(n,v)=>{const l=gl.getUniformLocation(q,n);Array.isArray(v)?(v.length==2?gl.uniform2fv(l,v):gl.uniform3fv(l,v)):gl.uniform1f(l,v)};
 for(const k of['sun','sunR','top','mid','low','glow','hill','haze','water','mist','key'])U(k,p[k]);U('S',S);gl.drawArrays(gl.TRIANGLES,0,3);return glc.toDataURL('image/png')};
