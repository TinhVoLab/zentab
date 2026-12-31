#version 300 es
precision highp float;out vec4 o;uniform float S;
const float W=1440.,H=900.;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
vec3 stars(vec2 p,float den){vec2 g=floor(p/5.);float s=h(g+3.);vec2 q=(fract(p/5.)-.5)*5.+vec2(h(g+1.),h(g+9.))*3.-1.5;return vec3(.82,.9,1.)*step(den,s)*exp(-dot(q,q)*2.6)*(pow(h(g),3.)*.8+.12);}
float wave(vec2 w){return fb(w*vec2(1.1,3.2))+.5*fb(w*vec2(2.7,8.5)+4.);}
vec2 ripple(vec2 w,float z,float dy){float e=.02,a=wave(w);return vec2((wave(w+vec2(e,0))-a)/e*.9,(wave(w+vec2(0,e*z*.3))-a)/(e*z*.3)*3.2)*smoothstep(4.,90.,dy);}
vec3 finishL(vec3 c){return min(c,1.)+(h(gl_FragCoord.xy*.37)-.5)/190.;}
vec3 finish(vec3 c,float corner){vec2 p=vec2(gl_FragCoord.x,H*S-gl_FragCoord.y)/S,k=(p-vec2(720.,430.))/vec2(980.,640.);c*=mix(1.,corner,smoothstep(.35,1.25,dot(k,k)));c=c/(1.+max(c-.85,0.)*.7);return c+(h(gl_FragCoord.xy*.37)-.5)/170.;}
