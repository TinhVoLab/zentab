// Gõ mõ (Góc thư giãn): a temple veranda at dawn. relax.js calls ZenWoodfish.start() / stop() / strike().
// The second way in, Chuỗi, carries the camera over the mõ to the edge of the veranda, where a string
// of 108 beads is drawn past one at a time, a verse to each.
// Nothing is built until the first start(). Every strike sends one ring out over the pond;
// twelve strikes open one lotus, 108 open all nine and the bell answers.
// The mõ, bell and burner are real 3D (ray-marched); lotuses, pagoda, lantern and chime are
// paintings standing at their own depth, so moving the pointer moves everything by its distance.
(function () {
  const stage = document.getElementById('woodfishStage');
  if (!stage) return;
  const $ = id => document.getElementById('woodfish' + id);
  const canvas = $('Canvas'), card = stage.closest('.relax-card');
  let gl = null, ready = false;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const mix = (a, b, q) => a + (b - a) * q;
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };

  // ---- Paintings ----
  const paper = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const wash = (g, x0, y0, x1, y1, stops) => { const l = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => l.addColorStop(o, c)); return l; };
  const CELL = 320, FRAMES = 16;
  // Same petals as lotus.js: [angle, length when open, width, tone], back to front
  const PETALS = [
    [0, 1, 36, 'back'], [-22, 1, 36, 'back'], [22, 1, 36, 'back'], [-44, 1, 35, 'back'], [44, 1, 35, 'back'],
    [-66, 1, 33, 'mid'], [66, 1, 33, 'mid'], [-33, .84, 38, 'mid'], [33, .84, 38, 'mid'], [-11, .8, 38, 'mid'], [11, .8, 38, 'mid'],
    ['pod'],
    [-80, .9, 29, 'front'], [80, .9, 29, 'front'], [-55, .64, 38, 'front'], [55, .64, 38, 'front'],
    [-27, .47, 41, 'front'], [27, .47, 41, 'front'], [0, .41, 44, 'front'],
  ];
  const TONES = { back: ['#f4c6d1', '#e795ad', '#cf6688'], mid: ['#fde4e6', '#f1aec0', '#de7d9b'], front: ['#fff6f0', '#f9d0d9', '#ea93ac'] };

  function paintLotuses() {
    const c = paper(CELL * 4, CELL * 4), g = c.getContext('2d');
    for (let f = 0; f < FRAMES; f++) {
      const b = ease(f / (FRAMES - 1));
      g.save();
      g.translate((f % 4) * CELL, (f >> 2) * CELL);
      g.beginPath(); g.rect(4, 4, CELL - 8, CELL - 8); g.clip();
      g.strokeStyle = wash(g, 0, 185, 0, 320, [[0, '#7fae7c'], [1, '#2c5a4c']]);
      g.lineWidth = 6; g.beginPath(); g.moveTo(160, 186); g.quadraticCurveTo(171, 250, 158, 320); g.stroke();
      for (const [a, open, w0, tone] of PETALS) {
        if (a === 'pod') {
          if (b < .3) continue;
          g.globalAlpha = clamp((b - .3) * 2.5);
          const r = g.createRadialGradient(160, 128, 0, 160, 128, 58);
          r.addColorStop(0, 'rgba(255,232,160,.95)'); r.addColorStop(1, 'rgba(255,214,120,0)');
          g.fillStyle = r; g.fillRect(90, 60, 140, 140);
          g.fillStyle = '#f3c64f';
          for (let i = -7; i <= 7; i++) { g.beginPath(); g.arc(160 + i * 5.4, 112 + Math.abs(i) * 2 + (i % 2 ? 4 : 0), 2.3, 0, 7); g.fill(); }
          g.globalAlpha = 1;
          continue;
        }
        const h = w0 * 1.27 / 2 * mix(1.12, 1, b), L = 124 * mix(tone === 'front' ? .66 : .78, open, b);
        g.save();
        g.translate(160, 190); g.rotate(a * mix(.055, 1, b) * Math.PI / 180);
        const p = new Path2D(`M0 0C${-h * .95} ${-L * .05} ${-h * 1.3} ${-L * .46} ${-h * .8} ${-L * .74}C${-h * .5} ${-L * .9} ${-h * .14} ${-L * .94} 0 ${-L}C${h * .14} ${-L * .94} ${h * .5} ${-L * .9} ${h * .8} ${-L * .74}C${h * 1.3} ${-L * .46} ${h * .95} ${-L * .05} 0 0Z`);
        const T = TONES[tone];
        g.fillStyle = wash(g, 0, 0, 0, -L, [[0, T[0]], [.55, T[1]], [1, T[2]]]);
        g.fill(p);
        g.clip(p);
        g.strokeStyle = 'rgba(176,62,100,.2)'; g.lineWidth = 1;
        for (let v = -3; v <= 3; v++) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(v * h * .5, -L * .5, v * h * .1, -L); g.stroke(); }
        g.strokeStyle = 'rgba(255,248,240,.6)'; g.lineWidth = 2; g.stroke(p);
        g.restore();
      }
      g.restore();
    }
    return c;
  }

  // One sheet: pagoda (left half), standing leaf, lantern, wind chime
  function paintArt() {
    const c = paper(2048, 1024), g = c.getContext('2d');
    // pagoda: seven storeys on a wooded islet
    g.save();
    const stone = wash(g, 330, 0, 700, 0, [[0, '#1d3f45'], [.6, '#2c4e50'], [1, '#c98f78']]);
    for (let i = 0; i < 7; i++) {
      const y = 800 - i * 86 + i * i * 1.6, w = 104 - i * 10.5, h = 80 - i * 3;
      g.fillStyle = stone; g.fillRect(512 - w * .72, y - h, w * 1.44, h);
      g.fillStyle = '#ffcf8a';
      g.beginPath(); g.moveTo(512 - 9, y); g.lineTo(512 - 9, y - h * .42); g.quadraticCurveTo(512, y - h * .64, 512 + 9, y - h * .42); g.lineTo(512 + 9, y); g.fill();
      const t = y - h;
      g.fillStyle = '#16343a';
      g.beginPath(); g.moveTo(512 - w * 1.32, t - 6);
      g.quadraticCurveTo(512 - w * .95, t + 13, 512, t + 12); g.quadraticCurveTo(512 + w * .95, t + 13, 512 + w * 1.32, t - 6);
      g.quadraticCurveTo(512 + w * .8, t - 6, 512 + w * .55, t - 25); g.lineTo(512 - w * .55, t - 25); g.quadraticCurveTo(512 - w * .8, t - 6, 512 - w * 1.32, t - 6); g.fill();
    }
    g.fillStyle = '#16343a'; g.beginPath(); g.moveTo(498, 262); g.lineTo(512, 130); g.lineTo(526, 262); g.fill();
    for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(512, 240 - i * 22, 15 - i * 3, 6, 0, 0, 7); g.fill(); }
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 150; i++) {
      const x = 90 + rnd() * 844, e = 1 - ((x - 512) / 440) ** 2, r = 18 + rnd() * 34;
      g.fillStyle = ['#173a3c', '#1d4644', '#12302f'][i % 3];
      g.beginPath(); g.ellipse(x, 965 - e * (40 + rnd() * 120) * (Math.abs(x - 512) < 90 ? .6 : 1), r * 1.25, r, 0, 0, 7); g.fill();
    }
    g.fillStyle = '#12302f'; g.beginPath(); g.ellipse(512, 1000, 470, 60, 0, 0, 7); g.fill();
    g.clearRect(0, 1004, 1024, 20);
    g.restore();
    // standing leaf, tilted towards us
    g.save(); g.translate(1024, 0);
    g.strokeStyle = wash(g, 0, 180, 0, 512, [[0, '#6b9c78'], [1, '#20473e']]); g.lineWidth = 8;
    g.beginPath(); g.moveTo(250, 170); g.quadraticCurveTo(290, 330, 262, 512); g.stroke();
    g.translate(250, 150); g.rotate(-.14);
    g.beginPath();
    for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2, r = 1 + .035 * Math.sin(a * 7) + .02 * Math.sin(a * 13); g.lineTo(Math.cos(a) * 214 * r, Math.sin(a) * 84 * r + 16 * Math.cos(a * 2)); }
    g.closePath();
    const lf = g.createRadialGradient(0, 0, 8, 0, 0, 215); lf.addColorStop(0, '#9cc48e'); lf.addColorStop(.35, '#4f8a6c'); lf.addColorStop(1, '#1f4f44');
    g.fillStyle = lf; g.fill(); g.strokeStyle = 'rgba(240,226,190,.75)'; g.lineWidth = 3; g.stroke(); g.clip();
    g.strokeStyle = 'rgba(214,232,190,.3)'; g.lineWidth = 2;
    for (let i = 0; i < 19; i++) { const a = i / 19 * Math.PI * 2; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a) * 110, Math.sin(a) * 44 - 6, Math.cos(a + .08) * 230, Math.sin(a + .08) * 100); g.stroke(); }
    g.restore();
    // silk lantern
    g.save(); g.translate(1536 + 256, 0);
    g.strokeStyle = '#2a1510'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 96); g.stroke();
    const silk = g.createRadialGradient(0, 220, 10, 0, 220, 150); silk.addColorStop(0, '#fff0c2'); silk.addColorStop(.45, '#f8a25a'); silk.addColorStop(1, '#a5341f');
    const body = new Path2D('M-46 100C-150 140 -160 285 -46 340H46C160 285 150 140 46 100Z');
    g.fillStyle = silk; g.fill(body); g.save(); g.clip(body);
    g.strokeStyle = 'rgba(90,20,10,.5)'; g.lineWidth = 2.5;
    for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * 10, 98); g.bezierCurveTo(i * 36, 150, i * 38, 280, i * 10, 342); g.stroke(); }
    g.restore();
    g.fillStyle = '#3a1a10'; g.fillRect(-50, 90, 100, 15); g.fillRect(-50, 336, 100, 14);
    g.fillStyle = '#d8a04c'; g.fillRect(-50, 103, 100, 3); g.fillRect(-50, 335, 100, 3); g.beginPath(); g.arc(0, 364, 10, 0, 7); g.fill();
    g.strokeStyle = '#b63a26'; g.lineWidth = 2; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(i * .8, 372); g.lineTo(i * 2.1, 480 - Math.abs(i) * 2); g.stroke(); }
    g.restore();
    // bronze wind chime with a bodhi leaf
    g.save(); g.translate(1024 + 256, 512);
    g.strokeStyle = '#2a1d14'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 120); g.moveTo(0, 230); g.lineTo(0, 340); g.stroke();
    g.fillStyle = wash(g, -70, 0, 70, 0, [[0, '#33291b'], [.35, '#7d6233'], [.72, '#5d4826'], [.93, '#f3c88a'], [1, '#a77a45']]);
    g.beginPath(); g.moveTo(-16, 118); g.bezierCurveTo(-58, 128, -44, 200, -72, 238); g.quadraticCurveTo(0, 262, 72, 238); g.bezierCurveTo(44, 200, 58, 128, 16, 118); g.fill();
    g.strokeStyle = 'rgba(30,20,10,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-50, 188); g.quadraticCurveTo(0, 202, 50, 188); g.stroke();
    g.fillStyle = '#c08c44'; g.beginPath(); g.moveTo(0, 335); g.bezierCurveTo(-66, 350, -52, 412, -10, 428); g.quadraticCurveTo(0, 440, 2, 482); g.quadraticCurveTo(4, 440, 12, 428); g.bezierCurveTo(52, 412, 66, 350, 0, 335); g.fill();
    g.strokeStyle = '#6b4a20'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 340); g.lineTo(0, 440); g.stroke();
    g.restore();
    return c;
  }

  // ---- Shader ----
  const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;
  const FRAG = `#version 300 es
precision highp float;
out vec4 O;
uniform vec2 R; uniform float T, F, uNight, uHit, uSmoke, uCol, uBeam, uGlowBell, uSince, uDust, uView;
const int BEADS = 34;
uniform vec4 uBead[BEADS];   // in front of the camera, far to near: x, y, z, radius
uniform vec4 uTone[BEADS];   // seed, how much it glows, kind (0 wood, 1 pale, 2 the guru bead), turn
uniform vec4 uTassel;        // x, y, z, sway; z = 0 when out of sight
uniform vec3 uString;        // the curve: lowest y, rise, nearest z
uniform vec3 uCam; uniform float uShift;
uniform vec3 uGrip, uHead;
uniform vec4 uItem[16];   // x, z, signed size, bloom (negative: a leaf)
uniform float uSway[16];
uniform float uRing[6];   // age of each ring, negative when unused
uniform vec2 uSwing;
uniform vec3 cTop, cMid, cHor, cSun, cHill, cDeep, cHaze;
uniform sampler2D uLotus, uArt;

const vec3 S = normalize(vec3(.175, .076, 1.));   // where the sun stands
const vec3 L = normalize(vec3(.30, .50, 1.));    // where its light seems to come from
const float WATER = -.6, EDGE = 5.6;
const vec3 MO = vec3(0., .57, 4.), BU = vec3(-1.36, 0., 4.55), BE = vec3(1.36, 0., 4.5);

float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
float h2(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float no(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<4;i++){ s += a*no(p); p = p*2.03+17.1; a *= .5; } return s; }
vec3 over(vec3 c, vec4 s){ return c*(1.-s.a) + s.rgb; }   // premultiplied
vec3 lin(vec3 c){ return c*c; }

vec3 gHz;   // haze in this pixel's direction: jade mist, peach near the sun
vec3 sky(vec3 d){
  float h = max(d.y, 0.);
  vec3 c = mix(gHz*1.04, cMid, smoothstep(0., .15, h));
  c = mix(c, cTop, smoothstep(.09, .36, h));
  float s = max(dot(d, S), 0.);
  c += cSun*(pow(s, 7.)*.16 + pow(s, 70.)*.34 + pow(s, 900.)*.55);
  return c;
}
float karst(float x, float w, float seed){
  float i0 = floor(x/w), m = 0.;
  for(float k=-1.;k<=1.;k++){ float i = i0+k, r = h1(i+seed), c = (i+.5+(h1(i*1.7+seed)-.5)*.7)*w;
    float u = abs(x-c)/(w*(.45+.4*r)); m = max(m, (.3+.7*h1(i*3.1+seed))*pow(max(0., 1.-pow(u,2.3)), .62)); }
  return m;
}
vec4 art(vec2 uv, vec2 o, vec2 s, float px){
  if(uv.x<0.||uv.y<0.||uv.x>1.||uv.y>1.) return vec4(0);
  vec4 c = textureLod(uArt, o + uv*s, max(0., log2(px))); c.rgb = lin(c.rgb/max(c.a,.001))*c.a; return c;
}
vec3 far(vec3 o, vec3 d){
  vec3 c = sky(d);
  if(d.z < .05) return c;
  vec2 q = d.xy/d.z;
  float cl = fbm(vec2(q.x*2.6 + T*.006, q.y*24. + q.x*2.));
  c = mix(c, mix(gHz, cSun*.9, .35), smoothstep(.5, .85, cl)*.38*smoothstep(.02,.1,q.y)*smoothstep(.34,.16,q.y));
  float disc = length((q - S.xy/S.z));
  c = mix(c, cSun*(uNight>.5?1.5:2.3), smoothstep(.0300, .0285, disc)*(1.-.12*uNight*fbm(q*70.)));
  for(int i=0;i<4;i++){
    float fi = float(i), D = i==0?260.:i==1?150.:i==2?92.:58.;
    float gone = o.z-uCam.z, D1 = max(D-gone, D*.12);        // seen from the water, the hills are that much nearer
    float x = o.x + q.x*D1, y = o.y + q.y*D1;
    float open = mix(.32, 1., smoothstep(.04, .42, abs((x-uCam.x)/D-.175)));
    float H = D*(.022 + (.118 - fi*.018)*karst(x, D*.17, 11.+fi*7.3))*open;
    H += D*.008*(fbm(vec2(x/D*42., fi*9.))-.5);
    float e = D/(R.y*F)*(2.6-fi*.5);
    float a = smoothstep(-e, e, H-y);
    if(a > 0.){
      float near = .22+fi*.2;
      vec3 m = mix(gHz*.8, cHill, near);
      m *= .85+.3*fbm(vec2(x, y*.6)*30./D);
      m += cSun*.12*exp(-length(q-S.xy/S.z)*7.);
      float mist = exp(-max(y+1.,0.)/(D*.026))*(.72+.5*fbm(vec2(x*8./D+T*.012, fi)));
      m = mix(m, gHz, clamp(mist,0.,.95));
      c = mix(c, m, a);
    }
    if(i==2){
      float Z = 66., w = 14.; vec2 p = o.xy + q*max(Z-gone, 8.); float cx = -22.5*min(1., uCol/3.);
      vec4 s = art(vec2((p.x-cx)/w+.5, 1.-(p.y+.9)/w), vec2(0), vec2(.5,1.), 1024.*Z/(w*F*R.y));
      float lit = s.r - s.b;                       // the painted windows and the lit side
      s.rgb = mix(s.rgb*(1.-.55*uNight) + s.a*max(lit,0.)*uNight*vec3(.7,.36,.1), gHz*s.a, .28+.6*exp(-max(p.y+.6,0.)*.75));
      c = over(c, s);
    }
  }
  return c;
}
// lotuses and leaves, far to near
vec3 garden(vec3 c, vec3 o, vec3 d, float dim){
  if(d.z < .02 || o.y+d.y/d.z*8. > 2.6) return c;
  for(int i=0;i<16;i++){
    vec4 it = uItem[i]; float t = (it.y-o.z)/d.z; if(t<=0.) continue; float away = max(it.y-uCam.z*step(o.z,uCam.z+.01),1.);
    vec3 p = o + d*t; float s = abs(it.z), up = (p.y-WATER)/s;
    if(i==5 || i==11){  // mist drifting between them
      float m = fbm(vec2(p.x*.22 - T*.035*(i==5?1.:-1.3), p.y*.9 + it.y))*exp(-max(p.y-WATER,0.)*1.5);
      c = mix(c, gHz*1.02, clamp(m*(i==5?.95:.6),0.,.8)*dim);
    }
    if(up<0.||up>1.) continue;
    float u = (p.x - it.x - uSway[i]*up*up*s)/s*sign(it.z) + .5; if(u<0.||u>1.) continue;
    vec4 k;
    if(it.w < 0.) k = art(vec2(u, 1.-up), vec2(.5,0.), vec2(.25,.5), 512.*away/(s*F*R.y)*(1.+uView*2.2));
    else {
      float f = it.w*15., a = floor(f), b = min(a+1., 15.);
      float lod = max(0., log2(320.*away/(s*F*R.y)*(1.+uView*2.)));
      vec2 v = clamp(vec2(u, 1.-up), .02, .98);
      vec4 A = textureLod(uLotus, (vec2(mod(a,4.), floor(a/4.))+v)/4., lod), B = textureLod(uLotus, (vec2(mod(b,4.), floor(b/4.))+v)/4., lod);
      k = mix(A, B, f-a); k.rgb = lin(k.rgb/max(k.a,.001))*k.a;
      k.rgb *= mix(vec3(1.), vec3(.5,.55,.85), uNight);
      k.rgb = k.rgb*.74 + k.a*cSun*.07*it.w;
      vec2 g = vec2(u-.5, up-.52);
      c += (uNight*vec3(1.,.5,.5)*.32 + vec3(1.,.55,.45)*.1)*it.w*exp(-dot(g,g)*16.)*smoothstep(.5,.2,abs(u-.5))*dim*smoothstep(0.,.2,up)*smoothstep(1.,.8,up);
    }
    if(it.w < 0.) k.rgb *= mix(1., .3, uNight);
    k.rgb = mix(k.rgb, gHz*k.a, 1.-exp(-max(it.y-7.,0.)*.024));
    k.rgb = mix(k.rgb, gHz*.7*k.a, .35*exp(-up*7.));
    c = over(c, k*vec4(vec3(1.),1.)*1.);
  }
  return c;
}
vec3 pond(vec3 o, vec3 d){
  float t = (WATER-o.y)/d.y; vec3 p = o + d*t;
  float fade = exp(-t*.028);
  vec2 w = vec2(no(vec2(p.x*1.1+T*.12, p.z*2.6-T*.22)), no(vec2(p.x*1.4-T*.1, p.z*2.9+T*.18)+31.))-.5;
  vec2 n = w*vec2(mix(.10,.045,uView),.07)*fade; float crest = 0.;
  vec2 c0 = p.xz-vec2(0.,4.); float r = length(c0);
  for(int i=0;i<6;i++){ float a = uRing[i]; if(a<0.) continue;
    float q = r - 1.2 - a*3.6, e = exp(-q*q*1.3)*exp(-a*.32)*(1.-exp(-a*4.));
    n += c0/r*sin(q*7.)*e*.15; crest += (.5+.5*cos(q*7.))*e; }
  vec3 N = normalize(vec3(n.x, 1., n.y)), rd = reflect(d, N); rd.y = abs(rd.y)+.002; rd = normalize(rd);
  vec3 rf = far(p, rd); rf = garden(rf, p, rd, .4);
  float fr = .22+.78*pow(1.-max(dot(-d,N),0.), 2.6);
  vec3 c = mix(cDeep, rf*.93, fr);
  c += (cSun+cHor*.4)*crest*.24*fade;
  // lily pads, one to a cell
  vec2 g = p.xz/1.55, id = floor(g); float hh = h2(id+3.7);
  float want = smoothstep(1.2, 5., abs(p.x - .1*p.z))*.75 + .12;
  if(hh < want*exp(-max(p.z-14.,0.)*.03)){
    float rad = .2+.24*h2(id+9.1); vec2 q = fract(g)-.5 - (vec2(h2(id+1.3),h2(id+5.9))-.5)*(1.-2.*rad)*.9;
    float a = atan(q.y,q.x), l = length(q)/rad, ax = t/(R.y*F)/rad*3.;
    float th = h1(hh*91.)*6.28, dn = abs(mod(a-th+3.14159,6.28318)-3.14159);
    float m = smoothstep(1.+ax,1.-ax,l)*smoothstep(.10,.16,dn+(1.-smoothstep(0.,.2,l))*.0);
    vec3 pc = mix(vec3(.035,.13,.085), vec3(.10,.24,.13), h1(hh*37.))*(.55+.6*l);
    pc *= .85+.25*smoothstep(.8,1.,cos(a*13.)); pc *= mix(1.,.25,uNight);
    pc = mix(pc, rf, .22+.3*smoothstep(.86,.98,l)) + cSun*.06*smoothstep(.88,.97,l) + cSun*crest*.1;
    c = mix(c, pc, m*.95);
  }
  return mix(c, gHz, (1.-exp(-t*.0075))*.85);
}

// ---- Things on the floor ----
float smin(float a, float b, float k){ float h = max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a, float b, float k){ return -smin(-a,-b,k); }
float ell(vec3 p, vec3 r){ float a = length(p/r), b = length(p/(r*r)); return a*(a-1.)/b; }
float cap(vec3 p, vec3 a, vec3 b, float r){ vec3 q=p-a, s=b-a; return length(q-s*clamp(dot(q,s)/dot(s,s),0.,1.))-r; }
float disk(vec3 p, float r, float h, float e){ vec2 d = vec2(length(p.xz)-r+e, abs(p.y)-h+e); return min(max(d.x,d.y),0.)+length(max(d,0.))-e; }
vec3 moLocal(vec3 p){ p -= MO; p.y += .42; p.y /= 1.-.09*uHit; p.xz *= 1.+.0*uHit; p.xz /= 1.+.035*uHit; p.y -= .42; return p; }
float slitY(float x){ return -.115 + .42*x*x; }
float moSDF(vec3 p){
  float e = ell(p, vec3(.6,.47,.5));
  e = smax(e, -p.y-.42, .08);
  float hollow = e+.085;
  float s = max(abs(p.y-slitY(p.x)) - (.024+.03*smoothstep(.2,.5,abs(p.x))), p.z-.02);
  vec3 q = vec3(abs(p.x)-.525, p.y-.0, p.z+.03); s = smin(s, length(q)-.082, .04);
  float d = smax(e, -min(hollow, s), .03);
  vec3 h = p-vec3(0.,.485,0.); h.y *= .9;
  float ring = length(vec2(length(h.xy)-.125, h.z))-.046;
  d = smin(d, ring, .07);
  d = smin(d, length(p-vec3(0.,.665,0.))-.052, .03);
  vec3 ey = vec3(abs(p.x)-.285, p.y-.135, p.z+.385);
  d = smin(d, ell(ey, vec3(.088,.082,.06)), .035);
  return d;
}
vec2 un(vec2 a, vec2 b){ return a.x<b.x?a:b; }
vec2 map(vec3 p){
  vec2 r = vec2(1e3, 0.);
  if(abs(p.x) < 1.05) {
    r = un(r, vec2(moSDF(moLocal(p))*.82, 1.));
    vec3 q = p-vec3(0.,.09,4.); float a = atan(q.x,q.z);
    float pl = .010*sin(a*36.)*smoothstep(.25,.6,length(q.xz));
    r = un(r, vec2((disk(q, .7, .1, .095)-pl)*.8, 2.));
  } else {
    r.x = abs(p.x)-.8;
  }
  vec3 b = p-BU;
  if(dot(b.xz,b.xz) < .4){
    float s = ell(b-vec3(0.,.3,0.), vec3(.29,.22,.29));
    s = smax(s, b.y-.41, .02); s = smax(s, -(s+.03), .01); s = max(s, -ell(b-vec3(0.,.36,0.), vec3(.235,.2,.235)));
    s = smin(s, length(vec2(length(b.xz)-.245, b.y-.42))-.024, .02);
    s = min(s, disk(b-vec3(0.,.34,0.), .23, .02, .01));
    float a = atan(b.x,b.z), k = 2.0944; a = mod(a+k*.5,k)-k*.5; float l = length(b.xz); vec3 f = vec3(sin(a)*l, b.y, cos(a)*l);
    s = smin(s, cap(f, vec3(0.,.17,.15), vec3(0.,.03,.21), .034), .05);
    vec3 hd = vec3(abs(b.x)-.29, b.y-.43, b.z); s = smin(s, length(vec2(length(hd.xy)-.065, hd.z))-.018, .03);
    r = un(r, vec2(s*.85, 5.));
  }
  else r.x = min(r.x, length(b.xz)-.45);
  vec3 e = p-BE;
  if(dot(e.xz,e.xz) < .4){
    float s = ell(e-vec3(0.,.42,0.), vec3(.27,.30,.27));
    s = smax(s, e.y-.42, .012); s = max(s, -ell(e-vec3(0.,.44,0.), vec3(.245,.28,.245)));
    s = smin(s, length(vec2(length(e.xz)-.262, e.y-.415))-.015, .015);
    r = un(r, vec2(s*.85, 6.));
    float pl = .006*sin(atan(e.x,e.z)*24.);
    r = un(r, vec2((disk(e-vec3(0.,.07,0.), .33, .075, .07)-pl)*.85, 7.));
  } else r.x = min(r.x, length(e.xz)-.45);
  r = un(r, vec2(cap(p, uGrip, uHead, .021), 3.));
  vec3 dir = normalize(uHead-uGrip);
  r = un(r, vec2(cap(p, uHead-dir*.045, uHead+dir*.035, .078), 4.));
  return r;
}
vec3 nor(vec3 p, float e){ vec2 k = vec2(1,-1)*e; return normalize(k.xyy*map(p+k.xyy).x+k.yyx*map(p+k.yyx).x+k.yxy*map(p+k.yxy).x+k.xxx*map(p+k.xxx).x); }
bool box(vec3 o, vec3 d, out float a, out float b){
  vec3 i = 1./d, t0 = (vec3(-1.85,0.,3.)-o)*i, t1 = (vec3(1.85,1.75,5.)-o)*i, m = min(t0,t1), M = max(t0,t1);
  a = max(max(m.x,m.y),max(m.z,0.)); b = min(M.x,min(M.y,M.z)); return b > a;
}
float shadow(vec3 o){
  float a, b; if(!box(o, L, a, b)) return 1.;
  float t = a+.02, s = 1.;
  for(int i=0;i<22;i++){ float h = map(o+L*t).x; s = min(s, 7.*h/t+.0); t += clamp(h,.035,.25); if(s<.01||t>b) break; }
  return smoothstep(0.,1.,s);
}
float pillarShade(vec3 p){
  float s = 1.; vec2 l = normalize(L.xz);
  for(float k=-1.;k<=1.;k+=2.){ vec2 c = vec2(k*uCol,5.3)-p.xz; float al = dot(c,l), dd = abs(c.x*l.y-c.y*l.x); if(al>0.) s *= smoothstep(.1,.34+al*.05,dd); }
  return s;
}
float line(float d, float w){ return smoothstep(w, w*.35, abs(d)); }
// gold-filled carving: scales on the flanks, ringed eyes, a lotus on the brow
float carve(vec3 p){
  float a = atan(p.x,-p.z), g = 0.;
  float flank = smoothstep(.80,.92,abs(a))*smoothstep(.0,.05,p.y-slitY(p.x)-.10)*smoothstep(.40,.34,p.y);
  vec2 u = vec2(a*3.6, p.y*11.); float row = floor(u.y); u.x += .5*mod(row,2.); vec2 f = vec2(fract(u.x)-.5, fract(u.y));
  g = max(g, flank*max(line(length(f-vec2(0.,1.))-.62,.12), .0));
  g = max(g, line(p.y-slitY(p.x)-.085, .010)*smoothstep(.0,-.1,p.z));
  g = max(g, line(p.y-slitY(p.x)+.075, .008)*smoothstep(.0,-.1,p.z));
  vec2 e = vec2(abs(p.x)-.285, p.y-.135); float el = length(e*vec2(.95,1.));
  if(p.z<0.){ g = max(g, line(el-.105,.010)); g = max(g, line(el-.05,.008));
    vec2 b = p.xy-vec2(0.,.135); float ba = atan(b.x,b.y), br = length(b);
    float pet = .045+.05*pow(abs(cos(ba*4.)),.7);
    g = max(g, line(br-pet,.010)); g = max(g, smoothstep(.022,.014,br));
    vec2 br2 = vec2(abs(p.x)-.285, p.y-.215); g = max(g, line(br2.y-.045+1.9*br2.x*br2.x,.011)*smoothstep(.15,.1,abs(br2.x))); }
  g = max(g, line(length(p.xz)-.225,.010)*step(.2,p.y));
  return g;
}
vec3 env(vec3 d){ vec3 up = sky(d*vec3(1,1,sign(d.z)+.0001)); vec3 room = vec3(.055,.034,.026)*(1.+d.y); vec3 c = mix(room, up, smoothstep(-.15,.35,d.z));
  return d.y<0. ? mix(c, vec3(.05,.022,.012)+cSun*.05*max(d.z,0.), smoothstep(0.,-.12,d.y)) : c; }
vec3 shade(vec3 p, vec3 d, float id){
  vec3 n = nor(p, .0016), al = vec3(.3), F0 = vec3(.04); float gl = 40., rfl = .5, gold = 0., glow = 0.;
  if(id<1.5){
    vec3 q = moLocal(p); float c = carve(q), e = .004;
    vec3 gr = vec3(carve(q+vec3(e,0,0))-c, carve(q+vec3(0,e,0))-c, carve(q+vec3(0,0,e))-c);
    n = normalize(n + (gr-n*dot(gr,n))*.55);
    float gn = fbm(vec2(length(q.xz+vec2(.2,.6))*26.+fbm(q.xy*3.)*3., q.y*3.));
    al = mix(vec3(.17,.017,.011), vec3(.30,.042,.018), gn);
    float worn = smoothstep(.30,.0,length(q.xy-vec2(.27,.34)));   // where the mallet always lands
    al = mix(al, vec3(.34,.12,.045), worn*.55);
    float inside = smoothstep(-.03,-.08,ell(q,vec3(.6,.47,.5)));
    gold = c*(.72+.4*no(q.xy*40.))*(1.-inside);
    al = mix(al, vec3(.85,.50,.15), gold); F0 = mix(vec3(.045), vec3(.8,.5,.2), gold*.8); al *= 1.-.93*inside; rfl = mix(.75,0.,inside); gl = 70.;
  } else if(id<2.5){ vec3 q=p-vec3(0,.09,4.); float a = atan(q.x,q.z);
    al = mix(vec3(.50,.20,.035), vec3(.36,.12,.02), .5+.5*sin(a*36.)); float s = q.y; al = mix(al, vec3(.36,.05,.03), smoothstep(.022,.014,abs(s))); rfl=.08; gl=9.;
  } else if(id<3.5){ al = vec3(.30,.13,.05); rfl=.35; }
  else if(id<4.5){ al = mix(vec3(.60,.12,.06),vec3(.72,.18,.08),no(p.xy*60.)); rfl=.1; gl=12.; }
  else if(id<5.5){ al = mix(vec3(.12,.09,.05),vec3(.10,.16,.13),smoothstep(.45,.7,fbm(p.xy*9.))); F0=vec3(.42,.30,.16); rfl=1.; if(length((p-BU).xz)<.21&&p.y>.3) {al=vec3(.35,.32,.3);F0=vec3(.02);} }
  else if(id<6.5){ al = vec3(.22,.13,.04); F0=vec3(.75,.50,.22); rfl=1.; gl=90.; vec3 e=p-BE; al*=.6+.4*smoothstep(.0,.012,abs(e.y-.33)); glow = uGlowBell; if(e.y>.2&&length(e.xz)<.235) rfl=.3; }
  else { al = vec3(.30,.05,.05); rfl=.08; gl=9.; }
  float ao = clamp(map(p+n*.09).x/.09*.75+.25,0.,1.)*clamp(map(p+n*.28).x/.28*.6+.4,0.,1.);
  float sh = shadow(p+n*.02);
  float key = max(dot(n,L),0.);
  vec3 lp = vec3(-uCol+.75,2.3,3.4)-p; float la = dot(lp,lp); lp = normalize(lp);
  vec3 lamp = vec3(1.,.52,.22)*mix(1.5,2.3,uNight)/(.6+la*.42);
  vec3 c = al*(cSun*key*sh*1.5 + mix(cMid,cTop,.4)*(.40+.35*n.y+.2*n.x)*ao*mix(1.,1.5,uNight) + vec3(.34,.22,.17)*mix(.8,.32,uNight)*max(dot(n,normalize(vec3(.35,.5,-1.))),0.)*ao*1.6 + lamp*max(dot(n,lp)*.8+.2,0.)*ao);
  vec3 rr = reflect(d,n); float fr = pow(1.-max(dot(n,-d),0.),5.);
  c += env(rr)*(F0+(1.-F0)*fr)*rfl*ao;
  c += cSun*pow(max(dot(rr,S),0.),gl)*rfl*sh*1.2 + lamp*pow(max(dot(rr,lp),0.),gl)*rfl*.9*mix(vec3(1.),F0*2.,gold);
  c += vec3(1.,.6,.25)*glow*.35*F0;
  // the gold wakes from where the mallet landed, then goes quiet
  if(gold>0.){ float reach = smoothstep(0.,.3,uSince*3.2-length(p-vec3(.3,1.,3.8))); c += vec3(1.,.56,.17)*gold*reach*exp(-uSince*2.1)*1.5; }
  return c;
}
float gA, gT;   // how much of the pixel things() covered, and how far away
// col is replaced where something is hit; edges are blended by how nearly the ray missed
vec3 things(vec3 c, vec3 o, vec3 d, int steps, float tmax){
  gA = 0.; float a, b; if(!box(o,d,a,b)) return c; b = min(b, tmax);
  float t = a, px = 1./(R.y*F), best = 9., bt = 0., bi = 0.;
  for(int i=0;i<90;i++){ if(i>=steps||t>b) break;
    vec2 h = map(o+d*t); float k = h.x/(px*t);
    if(k<best){ best=k; bt=t; bi=h.y; }
    if(k<.35) break; t += h.x; }
  if(best<1.3 && bi>.5){ float al = 1.-smoothstep(.35,1.3,best); gA = al; gT = bt; c = mix(c, shade(o+d*bt,d,bi), al); }
  return c;
}
vec3 posts(vec3 c, vec3 o, vec3 d){
  if(d.z<.02) return c;
  for(float k=-1.;k<=1.;k+=2.){
    vec2 q = vec2(k*uCol,5.3)-o.xz, l = normalize(d.xz); float dd = -(q.x*l.y-q.y*l.x), t = dot(q,l)/length(d.xz);
    t = (5.3-o.z-.22*sqrt(max(0.,1.-pow(dd/.28,2.))))/d.z; float y = o.y+d.y*t, foot = 1.-step(.2,y), rad = mix(.185+.012*sin(clamp(y/3.,0.,1.)*3.14), .27+.03*smoothstep(.2,.02,y), foot), px = t/(R.y*F);
    float a = smoothstep(rad+px,rad-px,abs(dd))*step(0.,y); if(a<=0.) continue;
    float nx = clamp(dd/rad,-1.,1.); vec3 n = vec3(nx,0.,-sqrt(1.-nx*nx));
    float gr = fbm(vec2(nx*4.+k*7., y*.9)*vec2(4.,1.));
    vec3 al = mix(mix(vec3(.075,.020,.013), vec3(.145,.038,.020), gr), vec3(.17,.17,.16)*(.7+.6*gr), foot);
    vec3 lp = vec3(-uCol+.75,2.3,4.9)-vec3(k*uCol+nx*rad,y,5.3-.2); float la=dot(lp,lp);
    vec3 lamp = vec3(1.,.5,.2)*mix(1.1,1.8,uNight)/(.35+la*.7);
    vec3 m = al*(cMid*.35 + vec3(.2,.14,.12)*(1.-.7*uNight)*(.5-.5*n.z) + lamp*max(dot(n,normalize(lp))*.7+.3,0.));
    m += cSun*pow(smoothstep(.55,1.,nx*sign(.8-k*uCol)),2.)*.55*mix(vec3(.9,.42,.25),vec3(.8),foot*.5);
    m += cHor*pow(abs(nx),7.)*.16;
    c = mix(c, m, a);
  }
  return c;
}
vec3 ground(vec3 o, vec3 d){
  float t = -o.y/d.y; vec3 p = o+d*t; float px = t/(R.y*F);
  float w = .46, id = floor(p.x/w), f = abs(fract(p.x/w)-.5)*w;
  float gz = px*t*.4;
  float gr = fbm(vec2(p.x*34.+no(vec2(p.z*1.1,id))*5., p.z*.9+id*7.3));
  float ring = fbm(vec2(p.x*7.+id*3., p.z*.7));
  vec3 al = mix(vec3(.045,.022,.014), vec3(.145,.070,.038), gr*.75+ring*.35)*(.75+.5*h1(id));
  float gap = smoothstep(w*.5-.010-px, w*.5-.002, f); al *= 1.-.85*gap;
  float sh = shadow(p+vec3(0.,.012,0.))*pillarShade(p);
  float ao = smoothstep(.0,.34,length((p-vec3(0,0,4.)).xz)-.60)*.7+.3; ao *= smoothstep(-.02,.2,length((p-BU).xz)-.18)*.5+.5; ao *= smoothstep(-.02,.2,length((p-BE).xz)-.28)*.6+.4;
  vec3 lp = vec3(-uCol+.75,2.2,4.7)-p; float la=dot(lp,lp);
  vec3 c = al*(cSun*sh*1.75*(.65+.35*smoothstep(2.6,5.6,p.z)) + mix(cMid,cHor,.3)*.42*ao*smoothstep(1.5,5.6,p.z) + vec3(1.,.5,.2)*mix(1.4,3.,uNight)/(.8+la*.7)*ao);
  vec3 n = normalize(vec3((gr-.5)*.035,1.,(ring-.5)*.02)), r = reflect(d,n);
  vec3 rf = far(p,r)*.8; rf = posts(rf,p,r); rf = things(rf, p+vec3(0.,.004,0.), r, 34, 9.);
  float fr = .05+.95*pow(1.-max(dot(n,-d),0.),3.6);
  c = mix(c, rf, fr*.62*(1.-gap)*mix(.65,1.1,gr));
  c += cSun*.35*smoothstep(EDGE-.05,EDGE,p.z)*pillarShade(p);
  return c;
}
vec3 roof(vec3 c, vec3 o, vec3 d){
  float t = (5.15-o.z)/d.z; vec2 p = o.xy+d.xy*t; float px = t/(R.y*F)*1.2;
  float y = p.y-uBeam, x = p.x, s = -y;                       // below the beam: positive
  float cell = .36, u = abs(mod(x,cell)-cell*.5);              // a row of bodhi leaves
  float leaf = -y-.15*(1.-pow(u/(cell*.5),.62)); s = min(s, leaf);
  float b = abs(uCol-abs(x));                                       // carved bracket at each post
  float br = -y-.78*pow(max(0.,1.-b/1.15),1.7)-.035*sin(b*13.);
  if(b<1.15){ float hole = .085-length(vec2(b-.42,y+.10)); br = max(br, hole); hole = .045-length(vec2(b-.66,y+.03)); br = max(br,hole); s = min(s, br); }
  float a = smoothstep(px,-px,s); if(a<=0.) return c;
  float gr = fbm(vec2(x*2.,y*24.));
  vec3 m = vec3(.060,.020,.012)*(.6+.8*gr);
  vec2 lp = p-vec2(-uCol+.75,uBeam-.6); m += vec3(.55,.2,.06)*mix(.32,.6,uNight)*exp(-dot(lp,lp)*.8)*(.5+gr);
  m += cSun*.30*smoothstep(-.03,0.,s)*mix(1.,.5,uNight);
  m = mix(m, vec3(.45,.23,.07)*mix(1.,.4,uNight), line(y-.10,.012)*.7);
  m *= smoothstep(.75,.0,y);
  return mix(c, m, a);
}
vec3 hang(vec3 c, vec3 o, vec3 d){
  if(o.z > 4.5) return c;
  float t = (4.9-o.z)/d.z; vec2 p = o.xy+d.xy*t; float top = uBeam+.12, px = 512.*t/(R.y*F);
  float dy = top-p.y; if(dy<-.4) return c;
  vec2 a = vec2(-uCol+.78, top); float w = 1.15;
  vec4 k = art(vec2((p.x-a.x-uSwing.x*dy)/w+.5, dy/w), vec2(.75,0.), vec2(.25,.5), px/w);
  k.rgb *= mix(1.15,1.9,uNight); c = over(c,k);
  vec2 g = p-a-vec2(uSwing.x*.5,-.5); c += vec3(1.,.42,.14)*mix(.10,.30,uNight)*exp(-dot(g,g)*3.2)*(1.+.06*sin(T*7.)*sin(T*3.1));
  a.x = uCol-.72; w = 1.0;
  k = art(vec2((p.x-a.x-uSwing.y*dy*(1.+dy))/w+.5, dy/w), vec2(.5,.5), vec2(.25,.5), px/w);
  k.rgb *= mix(vec3(1.),vec3(.4,.45,.6),uNight); return over(c,k);
}
vec3 incense(vec3 c, vec3 o, vec3 d){
  float t = (BU.z-o.z)/d.z; if(t < .3) return c; vec2 p = o.xy+d.xy*t-BU.xy; float px = t/(R.y*F);
  if(abs(p.x)>.8||p.y<.33) return c;
  for(float i=-1.;i<=1.;i++){
    float lean = i*.06, X = i*.045+lean*(p.y-.34), tip = .86+.03*i;
    float a = smoothstep(px+.006,.006-px*.5,abs(p.x-X))*step(p.y,tip); c = mix(c, vec3(.32,.09,.05), a);
    vec2 e = p-vec2(i*.045+lean*(tip-.34),tip); c += vec3(1.,.28,.06)*(1.6*exp(-dot(e,e)*9000.)+.25*exp(-dot(e,e)*600.))*(.8+.2*sin(T*2.+i));
    float y = p.y-tip; if(y>0.){
      float k = y*.55, sp = y*1.9-T*.42;
      float wx = k*k*.55*(sin(sp*2.1+i*1.4)+.6*sin(sp*3.7+i))+k*.18*(no(vec2(sp*1.3,i*9.))-.5)*2. + .10*uSmoke*sin(y*9.-T*8.)*smoothstep(0.,.4,y) + .05*y;
      float wd = .008+.028*y+.018*y*y, q = (p.x-e.x*0.-(i*.045+lean*(tip-.34))-wx)/wd;
      float den = exp(-q*q)*.42*exp(-y*.95)*smoothstep(0.,.05,y)*(.55+.6*no(vec2(q*1.5+i*4.,sp*3.)))*smoothstep(.8,.5,abs(p.x));
      c = mix(c, mix(cHaze,vec3(.9),.35)*mix(1.,.8,uNight), clamp(den,0.,.6));
    } }
  return c;
}
// a pinch of gold dust, lifted by the strike
float dust(vec3 o, vec3 d){
  if(uSince>2.2 || uDust<.5) return 0.;
  vec2 p = o.xy+d.xy*((3.75-o.z)/d.z)-vec2(.3,.98); if(length(p-vec2(0.,.3))>.8) return 0.;
  float s = 0., go = 1.-exp(-uSince*2.6);
  for(float i=0.;i<11.;i++){ float a = h1(i+uDust), b = h1(i*3.7+uDust), an = mix(.35,2.8,a);
    vec2 q = p - vec2(cos(an),sin(an))*(.16+.34*b)*go - vec2(.03*sin(uSince*3.+i*2.), .10*uSince);
    s += exp(-dot(q,q)*mix(14000.,38000.,b))*(1.-smoothstep(.5,1.2+b,uSince)); }
  return s*smoothstep(0.,.06,uSince);
}
// The string of beads: spheres in front of the camera, drawn far to near
vec3 beads(vec3 c, vec2 uv){
  vec3 d = vec3(uv.x, uv.y-.1, F); float px = 1./(R.y*F);
  vec2 g = d.xy*uTassel.z/F-uTassel.xy;
  if(uTassel.z > .1 && abs(g.x) < .2 && g.y < 0. && g.y > -.62){
    float y = -g.y-.10, x = g.x - uTassel.w*max(y,0.)*(1.+y);
    float cord = smoothstep(.007,.004,abs(x))*step(-.05,y)*step(y,.05);
    c = mix(c, vec3(.34,.03,.02), cord);
    float knot = length(vec2(x,y-.06)*vec2(1.,.85))-.026; vec2 kn = vec2(x,.06-y)/.03;
    float w = .022+.03*smoothstep(.09,.17,y)+.012*y, th = no(vec2(x/w*9.+3., y*3.)), low = .262+.016*no(vec2(x*260.,2.));
    float fr = smoothstep(w,w-.006,abs(x))*step(.08,y)*smoothstep(low,low-.012,y);
    vec3 red = vec3(.42,.035,.022)*(.45+.8*th)*(1.15-.5*abs(x)/w) + cSun*.13*smoothstep(.55,1.,x/w)*(.4+th);
    red *= mix(1.,.5,uNight); red = mix(red, vec3(.75,.42,.12), line(y-.105,.007)); c = mix(c, red, fr);
    c = mix(c, vec3(.70,.40,.12)*(.35+.75*max(0.,kn.y*.6+.4)), smoothstep(.002,-.002,knot));
  }
  // the thread; also tells which pixels can hold a bead at all
  float u = d.x, q = F*F-.4*uString.z*u*u; if(q < 0.) return c;
  float x = 2.*uString.z*u/(F+sqrt(q)), z = uString.z+.1*x*x, y = uString.x+uString.y*x*x;
  float slope = 2.*uString.y*x, off = (d.y*z/F-y)/sqrt(1.+slope*slope);
  if(abs(off) > .20) return c;
  float tw = .7+.3*sin((x+off*2.)*420.);
  c = mix(c, vec3(.40,.04,.025)*tw*mix(1.,.5,uNight)+cSun*.05, smoothstep(.0085+px*z,.0085-px*z,abs(off)));
  float dd = dot(d,d);
  for(int i=0;i<BEADS;i++){
    vec4 b = uBead[i]; if(b.w <= 0.) continue;
    float t = dot(b.xyz,d)/dd; vec3 m = d*t-b.xyz; float l = length(m), e = px*b.z;
    float a = smoothstep(b.w+e, b.w-e, l); if(a <= 0.) continue;
    vec4 k = uTone[i]; vec3 v = normalize(d), n = normalize(m - v*sqrt(max(b.w*b.w-l*l,0.)));
    vec3 ax = normalize(vec3(1., 2.*uString.y*b.x, 0.2*b.x)), up = normalize(cross(ax,vec3(0,0,1))), sd = cross(ax,up);
    float cs = cos(k.w), sn = sin(k.w); vec3 w = vec3(dot(n,ax), dot(n,up)*cs+dot(n,sd)*sn, dot(n,sd)*cs-dot(n,up)*sn);
    float h = abs(w.x), gr = fbm(vec2(length(w.yz+vec2(.5,.2+k.x))*9.+fbm(w.xy*2.+k.x*9.)*2.6, w.x*1.6+k.x*31.));
    vec3 al = mix(vec3(.085,.026,.014), vec3(.30,.105,.042), gr*1.15)*(.8+.45*k.x), F0 = vec3(.045); float gl = 60.;
    if(k.z > .5) al = mix(vec3(.40,.21,.085), vec3(.62,.38,.17), gr);
    if(k.z > 1.5){ al = mix(vec3(.05,.20,.13), vec3(.22,.46,.31), smoothstep(.25,.75,fbm(w.xy*2.3+w.z+4.))); gl = 130.; F0 = vec3(.06); }
    al *= 1.-.9*smoothstep(.955,.985,h);
    float ao = 1.-.62*smoothstep(.55,1.,h);
    vec3 r = reflect(v,n); float fr = pow(1.-max(dot(n,-v),0.),4.);
    vec3 win = normalize(vec3(-.45,.75,-.65));
    vec3 s = al*(cSun*max(dot(n,L),0.)*1.7 + mix(cMid,cTop,.3)*(.55+.45*n.y) + vec3(.62,.42,.31)*mix(1.,.42,uNight)*pow(max(dot(n,win)*.6+.4,0.),1.6)*1.5)*ao;
    s += env(r)*(F0+(1.-F0)*fr)*.75*ao;
    s += (mix(vec3(1.,.86,.70),vec3(.55,.68,1.),uNight)*pow(max(dot(r,win),0.),gl)*.55 + cSun*pow(max(dot(r,S),0.),30.)*.6)*ao;
    if(k.z > 1.5) s += vec3(.10,.26,.16)*pow(max(dot(-n,L)*.5+.5,0.),2.)*.0 + cSun*vec3(.25,.5,.32)*pow(1.-max(dot(n,-v),0.),2.)*.5;
    s += vec3(1.,.50,.16)*k.y*(.10+.55*fr+.25*gr)*ao;      // warmed by the hand that has held it
    c = mix(c, s, a);
  }
  return c;
}
float motes(vec3 o, vec3 d, float z, float cell, float seed){
  vec2 p = o.xy+d.xy*(z/d.z); p += vec2(T*.03, -T*.018)*(1.+seed*.2); vec2 g = p/cell, i = floor(g); float h = h2(i+seed*13.);
  if(h>.42) return 0.;
  vec2 q = fract(g)-.5-.32*vec2(sin(T*.31+h*40.),cos(T*.23+h*70.)); float r = length(q*cell);
  return exp(-r*r*mix(5200.,3200.,uNight))*pow(.5+.5*sin(T*(.5+h)+h*90.),3.);
}
void main(){
  vec2 uv = (gl_FragCoord.xy-.5*R)/R.y;
  vec3 o = uCam, d = normalize(vec3(uv.x+uShift, uv.y-.1, F));
  gHz = mix(cHaze, cHor, pow(max(dot(d,S),0.),11.)*.9);
  float fl = d.y<0. ? -o.y/d.y : 1e4; bool onFloor = fl*d.z+o.z < EDGE;
  gA = gT = 0.;
  vec3 near = uView > .97 ? vec3(0.) : things(vec3(0.),o,d,90,20.); float cover = gA, depth = gT;
  vec3 c = vec3(0.);
  if(cover < .999){
  if(onFloor) c = ground(o,d);
  else {
    c = d.y<-.0004 ? pond(o,d) : far(o,d);
    c = garden(c,o,d,1.);
    // light combed by the haze
    vec2 q = d.xy/d.z-S.xy/S.z; float an = atan(q.y,q.x);
    float ray = smoothstep(.35,.95,no(vec2(an*7.,T*.05))*.6+no(vec2(an*17.,-T*.07))*.4);
    c += cSun*ray*.15*exp(-length(q)*3.2)*(1.-.6*uNight);
  }
  if(!onFloor || d.y>-.35) c = posts(c,o,d);
  c = roof(c,o,d);
  c = hang(c,o,d);
  }
  c = c*(1.-cover)+near;
  if(cover < .5 || depth > (BU.z-o.z)/d.z) c = incense(c,o,d);   // the burner's front wall hides the foot of the sticks
  vec3 mc = mix(cSun*.8, vec3(.75,1.,.35)*1.3, uNight);
  c += mc*(motes(o,d,3.2,.55,1.)+motes(o,d,6.5,.9,2.)+motes(o,d,9.,1.1,3.));
  c += vec3(1.,.62,.22)*dust(o,d)*1.1;
  if(uView > .3) c = beads(c, uv);
  // a little sun spills over everything in front of it
  vec2 q = d.xy/d.z-S.xy/S.z; c += cSun*.055*exp(-dot(q,q)*9.);
  c *= 1.-.42*smoothstep(.35,1.05,length(uv*vec2(R.y/max(R.x,R.y)*1.35,1.12)));
  c *= 1.04; c = (c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
  c = pow(clamp(c,0.,1.), vec3(1./2.2));
  c += (h2(gl_FragCoord.xy+fract(T)*61.)-.5)*.018;
  O = vec4(c,1.);
}`;

  let locs = {};
  const U = n => locs[n] ??= gl.getUniformLocation(prog, n);
  const u1 = (n, v) => gl.uniform1f(U(n), v), u3 = (n, v) => gl.uniform3f(U(n), v[0], v[1], v[2]);
  let prog = null;
  function build() {
    gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) return false;
    locs = {};
    prog = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    }
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(prog)); return false; }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    [paintLotuses(), paintArt()].forEach((img, i) => {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(U(i ? 'uArt' : 'uLotus'), i);
    });
    return true;
  }

  // ---- Light ----
  const rgb = (h, k = 1) => [1, 3, 5].map(i => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2 * k);
  const LIGHT = {
    dawn: { cTop: rgb('#0f3a46'), cMid: rgb('#4a817d'), cHor: rgb('#f0b08c'), cSun: rgb('#ffb07c', 1.2), cHill: rgb('#143f47'), cDeep: rgb('#0a2b31'), cHaze: rgb('#86a79d', .85) },
    night: { cTop: rgb('#070f24'), cMid: rgb('#1b3355'), cHor: rgb('#4a6890'), cSun: rgb('#c4d6f5', .62), cHill: rgb('#0f2038'), cDeep: rgb('#060f1d'), cHaze: rgb('#3d587a', .85) },
  };
  let night = 0, nightTo = 0;

  // ---- What stands in the pond: [x, z, size, order of opening or -1 for a leaf] ----
  const POND = [
    [9.6, 25, 2.1, 8], [-8.6, 23, 2.1, 7], [5, 20, -2, 6], [-11, 18, 2.6, -1], [-3.3, 16, 1.9, 5], [9.4, 15, 2.6, -1],
    [-6.6, 13.4, 2, 3], [6.1, 12.8, -2, 4], [-7.6, 12, 2.5, -1], [3.1, 11.4, 1.75, 2], [7.0, 10.6, -2.5, -1], [-3.9, 10.2, 1.8, 0],
    [-2.7, 9.6, -1.5, -1], [4.1, 9.4, -1.85, 1], [-5.4, 9, 2.3, -1], [5.3, 8.8, 2.1, -1],
  ];
  const bloom = new Float32Array(9), sway = new Float32Array(16), swayV = new Float32Array(16);

  // ---- Sound ----
  let ac, out, soundOn = true;
  function wake() {
    if (ac) { out.gain.setTargetAtTime(1, ac.currentTime, .005); if (ac.state === 'suspended') ac.resume(); return; }
    ac = new (window.AudioContext || window.webkitAudioContext)();
    out = ac.createGain();
    const comp = ac.createDynamicsCompressor(), hall = ac.createConvolver(), wet = ac.createGain();
    const n = ac.sampleRate * 2.6, ir = ac.createBuffer(2, n, ac.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const b = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++) { const t = i / n; lp += ((Math.random() * 2 - 1) - lp) * mix(.5, .08, t); b[i] = lp * (1 - t) ** 3.2; } }
    hall.buffer = ir; wet.gain.value = .5;
    out.connect(comp); out.connect(hall); hall.connect(wet); wet.connect(comp); comp.connect(ac.destination);
  }
  function partial(f0, f1, vol, len, attack = .001) {
    const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + .05);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .02);
  }
  function knock() {
    if (!soundOn) return; wake();
    const v = 1 + (Math.random() - .5) * .025, k = .85 + Math.random() * .15;
    partial(372 * v, 318 * v, .75 * k, .34); partial(655 * v, 590 * v, .3 * k, .15); partial(1130 * v, 1040 * v, .1 * k, .06); partial(165 * v, 150 * v, .3 * k, .2);
    const t = ac.currentTime, n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * .03, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 4;
    const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = .8; g.gain.value = .5 * k;
    n.buffer = b; n.connect(f); f.connect(g); g.connect(out); n.start(t);
  }
  // Wood on wood, the size of a fingertip
  function click() {
    if (!soundOn) return; wake();
    const v = 1 + (Math.random() - .5) * .07;
    partial(1480 * v, 1330 * v, .11, .045); partial(860 * v, 800 * v, .15, .07); partial(2900 * v, 2700 * v, .03, .02);
  }
  function toll() {
    if (!soundOn) return; wake();
    for (const [r, v, l] of [[1, .34, 7], [1.006, .2, 6.5], [2.71, .15, 4.4], [2.73, .09, 4], [5.15, .06, 2.2], [8.1, .025, 1]]) partial(262 * r, 262 * r, v, l, .006);
  }

  // ---- Striking ----
  const WORDS = window.ZenI18n?.lang === 'en' ? ['peace', 'settle', 'let go', 'light', 'breathe', 'still', 'kindness', 'clear', 'enough'] : ['an', 'lắng', 'buông', 'nhẹ', 'thở', 'tĩnh', 'thương', 'sáng', 'đủ'];
  const LINES = [t('Đóa sen đầu tiên đã nở'), t('Hai đóa sen'), t('Ba đóa sen'), t('Bốn đóa sen'), t('Nửa hồ đã thức'), t('Sáu đóa sen'), t('Bảy đóa sen'), t('Còn một đóa nữa thôi')];
  let store = {}; const today = new Date().toDateString();
  try { store = JSON.parse(localStorage.getItem('zt-woodfish')) || {}; } catch (e) {}
  let count = store.day === today && store.n > 0 ? store.n : 0;
  let told = store.day === today && store.beads > 0 ? store.beads : 0;   // beads told today, counted apart from strikes
  let prefs = {};
  try { prefs = JSON.parse(localStorage.getItem('zt-woodfish-prefs')) || {}; } catch (e) {}
  let onBeads = false, view = 0;
  const total = () => onBeads ? told : count;
  const inRound = () => total() ? (total() - 1) % 108 + 1 : 0;
  function keep() { try { localStorage.setItem('zt-woodfish', JSON.stringify({ day: today, n: count, beads: told })); localStorage.setItem('zt-woodfish-prefs', JSON.stringify(prefs)); } catch (e) {} }
  let now = performance.now() / 1000, struck = -99, active = now, lift = 0, hover = false, hit = 0, hitV = 0, smoke = 0, bellGlow = 0, lineTimer;
  const rings = new Float32Array(6).fill(-99); let ringAt = 0;
  const swing = [0, 0, 0, 0];

  function say(text, hold) { const l = $('Line'); l.textContent = text; clearTimeout(lineTimer); if (hold) lineTimer = setTimeout(() => { l.textContent = ''; }, hold); }
  function ripple() { rings[ringAt++ % 6] = performance.now() / 1000; }
  // Fast strikes keep the lantern and chime swaying without throwing them over the beam
  function nudge(i, v) { swing[i + 1] = clamp(swing[i + 1] + v, -.4, .4); }
  function milestone(full, some) {
    const c = inRound(), line = LINES[c / 12 - 1];
    if (c === 108) { say(t('Cả hồ sen đã nở. Tròn một trăm lẻ tám.'), 9000); setTimeout(() => { if (raf) ring(); }, 700); $('Live').textContent = full; }
    else if (c % 12 === 0) { say(line, 5000); $('Live').textContent = t(some, { n: total() }) + ' ' + line; }
  }
  function strike() {
    now = active = performance.now() / 1000; struck = now;
    knock(); ripple();
    count++; $('Count').textContent = count;
    hitV = Math.min(hitV + 26, 30); smoke = 1; nudge(0, .10); nudge(2, -.16);
    milestone(t('Tròn 108 tiếng mõ, cả hồ sen đã nở'), '{n} tiếng mõ.');
    const p = project([.1, 1.25, 4]), w = document.createElement('span');
    w.textContent = WORDS[(count - 1) % WORDS.length]; w.style.left = p[0] + [-.17, .13, -.02][count % 3] * H + (Math.random() - .5) * 20 + 'px'; w.style.top = p[1] - 30 + 'px'; w.style.setProperty('--dx', (Math.random() * 60 - 10) + 'px');
    w.addEventListener('animationend', () => w.remove()); $('Words').append(w);
    while ($('Words').childElementCount > 3) $('Words').firstChild.remove();
    keep();
  }
  function ring() { active = performance.now() / 1000; toll(); ripple(); bellGlow = 1; nudge(0, .06); nudge(2, .1); }

  // ---- Beads ----
  // `pos` is where the string is, `goal` where it is going; a bead counts when it lands on the last one
  let pos = told, goal = told, landed = -99, drag = null, tassel = 0, tasselV = 0;
  const VERSES = { adida: t('Nam Mô A Di Đà Phật'), quanam: t('Nam Mô Quán Thế Âm Bồ Tát'), thichca: t('Nam Mô Bổn Sư Thích Ca Mâu Ni Phật'), none: '' };
  const verse = () => prefs.verse === 'own' ? (prefs.own || '') : VERSES[prefs.verse] ?? VERSES.adida;
  function land() {
    told = goal; pos = goal; landed = now = active = performance.now() / 1000;
    click(); ripple(); tasselV += .5;
    $('Count').textContent = told;
    const v = $('Verse');
    if (v.textContent) v.animate(calm ? [{ opacity: .5 }, { opacity: 1 }] : [{ opacity: .15, filter: 'blur(5px)' }, { opacity: 1, filter: 'blur(0)', offset: .14 }, { opacity: 1, filter: 'blur(0)', offset: .5 }, { opacity: .55, filter: 'blur(0)' }], { duration: calm ? 300 : 5200, easing: 'ease-out', fill: 'forwards' });
    milestone(t('Tròn 108 hạt, cả hồ sen đã nở'), '{n} hạt.');
    keep();
  }
  function tell() { active = performance.now() / 1000; if (goal > told) land(); goal = told + 1; }
  function moveString(dt) {
    if (!drag && goal > told) { pos = Math.min(goal, pos + dt * Math.max(1.1, (goal - pos) * 8)); if (pos >= goal) land(); }
    else if (!drag) pos += (told - pos) * (1 - Math.exp(-dt * 9));
    tasselV += (-14 * tassel - 1.6 * tasselV) * dt; tassel += tasselV * dt;
  }
  // One pull, one bead: however long the pull, there is time for one verse
  stage.addEventListener('pointerdown', e => {
    if (!onBeads || e.button || drag) return;
    if (goal > told) land();
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 };
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = drag.x - e.clientX, dy = e.clientY - drag.y;
    drag.far = Math.max(drag.far, Math.hypot(dx, dy));
    if (!drag.done) { pos = told + clamp((dx + dy) / (H * .17)); if (pos >= told + 1) { drag.done = true; goal = told + 1; land(); } }
  });
  const release = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const { far, done } = drag; drag = null;
    if (!done && (far < 6 || pos - told > .3) && e.type === 'pointerup') goal = told + 1;
    hold();
  };
  stage.addEventListener('pointerup', release); stage.addEventListener('pointercancel', release);
  let wheel = 0, wheelAt = 0;
  stage.addEventListener('wheel', e => {
    if (!onBeads) return;
    e.preventDefault();
    const at = performance.now();
    if (at - wheelAt < 420) return;
    wheel = Math.max(0, wheel + e.deltaY);
    if (wheel > 50) { wheel = 0; wheelAt = at; tell(); }
  }, { passive: false });

  const act = () => onBeads ? tell() : strike();
  function setBeads(on) {
    if (on !== onBeads) $('Words').textContent = '';
    onBeads = on; drag = null; pos = goal = told; setAuto(false);
    active = performance.now() / 1000; dirty = true; hover = false;
    stage.classList.toggle('is-beads', on);
    document.querySelectorAll('#woodfishModes button').forEach(b => { const me = (b.dataset.mode === 'beads') === on; b.classList.toggle('active', me); b.setAttribute('aria-checked', me); });
    $('Auto').hidden = on; $('Bell').hidden = on; $('VersePick').hidden = !on;
    mo.setAttribute('aria-label', on ? t('Lần một hạt') : t('Gõ mõ'));
    $('Note').textContent = on ? t('Kéo hạt, lăn chuột hoặc nhấn phím cách: mỗi hạt một câu niệm.') : t('Bấm vào mõ hoặc nhấn phím cách. Mười hai tiếng mõ, một đóa sen nở.');
    $('Count').textContent = total(); say('');
    showVerse();
  }
  function showVerse() {
    $('Verse').getAnimations().forEach(a => a.cancel());
    $('Verse').textContent = onBeads ? verse() : '';
    $('Own').hidden = !onBeads || prefs.verse !== 'own';
  }

  let auto = 0;
  function setAuto(on) { clearInterval(auto); auto = on ? setInterval(strike, 1500) : 0; $('Auto').setAttribute('aria-pressed', !!on); if (on) strike(); }
  const mo = $('Hit');
  mo.addEventListener('pointerdown', e => { if (e.button || onBeads) return; strike(); });
  mo.addEventListener('click', e => { if (e.detail === 0) act(); });          // Enter, or a screen reader
  mo.addEventListener('pointerenter', () => { hover = !onBeads; }); mo.addEventListener('pointerleave', () => { hover = false; });
  $('Bell').addEventListener('click', ring);
  $('Auto').addEventListener('click', () => setAuto(!auto));
  const setNight = on => { nightTo = on ? 1 : 0; stage.classList.toggle('is-night', !!on); $('Night').setAttribute('aria-pressed', !!on); active = performance.now() / 1000; };
  $('Night').addEventListener('click', () => setNight(!nightTo));
  $('Sound').addEventListener('click', e => { soundOn = !soundOn; e.currentTarget.setAttribute('aria-pressed', soundOn); if (ac) out.gain.setTargetAtTime(soundOn ? 1 : 0, ac.currentTime, .05); });
  // Focus given by the page, not reached by Tab, shows no ring
  function hold() { mo.dataset.held = ''; mo.focus({ preventScroll: true }); }
  mo.addEventListener('blur', () => { delete mo.dataset.held; });
  // After a click on a control the space bar goes back to the mõ
  for (const b of [$('Auto'), $('Night'), $('Sound'), $('Bell')]) b.addEventListener('click', e => { if (e.detail) hold(); });
  document.querySelectorAll('#woodfishModes button').forEach(b => b.addEventListener('click', e => { prefs.beads = b.dataset.mode === 'beads'; keep(); setBeads(prefs.beads); if (e.detail) hold(); }));
  $('VersePick').value = prefs.verse in VERSES || prefs.verse === 'own' ? prefs.verse : 'adida';
  $('Own').value = prefs.own || '';
  $('VersePick').addEventListener('change', e => { prefs.verse = e.target.value; keep(); showVerse(); if (prefs.verse === 'own') $('Own').focus(); else hold(); });
  $('Own').addEventListener('input', e => { prefs.own = e.target.value.trim(); keep(); showVerse(); });
  $('Own').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); hold(); } });
  mo.addEventListener('keyup', e => { if (e.key === ' ') e.preventDefault(); });   // relax.js struck on keydown

  // ---- Camera ----
  let W = 1, H = 1, focal = 1.25, post = 3, beam = 2.8, scale = 1, dirty = true, full = false, want = [0, 0], look = [0, 0], cam = [0, 1.35, 0], shift = 0;
  function project([x, y, z]) { const k = focal / (z - cam[2]); return [W / 2 + ((x - cam[0]) * k - shift) * H, H / 2 - ((y - cam[1]) * k + .1) * H]; }
  function place(el, p, r) { const [x, y] = project(p), d = 2 * r * focal / p[2] * H; el.style.cssText = `left:${x}px;top:${y}px;width:${d}px;height:${d}px`; }
  function resize() {
    dirty = false; full = card.classList.contains('is-immersive');
    W = stage.clientWidth || 1; H = stage.clientHeight || 1; const as = W / H;
    focal = 1.25 * clamp(as / 1.15, .6, 1);
    post = clamp((as * .5 - .085) * 5.3 / focal, 1.35, 3.9);
    beam = 1.35 + .345 * 5.15 / focal;
    const dpr = Math.min(devicePixelRatio || 1, 2) * scale;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    if (ready) gl.viewport(0, 0, canvas.width, canvas.height);
    if (onBeads) mo.style.cssText = `left:50%;top:${full ? 59 : 66}%;width:${H * .2}px;height:${H * .2}px`;
    else { cam = [0, 1.35, 0]; shift = 0; place(mo, [0, .58, 4], .62); place($('Bell'), [1.36, .27, 4.5], .34); }
  }
  // Resized inside the next frame, so the canvas is never shown empty
  new ResizeObserver(() => { dirty = true; }).observe(stage);
  stage.addEventListener('pointermove', e => {
    active = performance.now() / 1000;
    if (e.pointerType === 'touch') return;
    const r = stage.getBoundingClientRect();
    want = [(e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1];
  });
  card.addEventListener('pointermove', () => { active = performance.now() / 1000; });
  card.addEventListener('focusin', () => { active = performance.now() / 1000; });
  stage.addEventListener('pointerleave', () => { want = [0, 0]; active = performance.now() / 1000; });

  const unit = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
  const LEN = 1.2, HELD = [1.35, .72, 3.25], LAID = [1.42, .03, 3.42];
  const dHit = unit([-1.05, .32, .53]), dUp = unit([-.85, .74, .5]), dLaid = unit([-.80, .115, .10]);

  let tasselAt = [0, 0, 0, 0], raf = 0, last = 0, slow = 0, seen = 0, climbs = 0;
  function frame(ms) {
    raf = requestAnimationFrame(frame);
    if (document.hidden) return;
    now = ms / 1000;
    const idle = now - active > 3;
    if (idle && now - last < 1 / 32) return;                 // nothing but water moving: half the frames will do
    const raw = now - last, dt = Math.min(raw, .05); last = now;
    // Too heavy for this GPU? Draw fewer pixels, down to 60%; a busy moment that passes gives them back.
    if (!idle && raw < .3 && ++seen > 20) {
      slow = mix(slow || raw, raw, .08);
      if (slow > .0185 && scale > .6) { scale = Math.max(.6, scale * .85); slow = 0; seen = 0; dirty = true; }
      else if (seen > 260 && slow < .0174 && scale < 1 && climbs < 3) { climbs++; scale = Math.min(1, scale / .85); slow = 0; seen = 0; dirty = true; }
    }
    if (dirty) resize();
    card.classList.toggle('is-quiet', now - active > 6);

    const f = 1 - Math.exp(-dt * 3.2);
    for (let i = 0; i < 2; i++) look[i] += ((calm ? 0 : want[i]) - look[i]) * f;
    const breath = calm ? 0 : Math.sin(now * .35);
    cam = [look[0] * .42 + breath * .02, 1.35 - look[1] * .13 + breath * .012, 0];
    // over the mõ and out to the edge of the veranda
    view = calm ? +onBeads : clamp(view + (onBeads ? dt : -dt) / 2.1);
    const V = view * view * view * (view * (view * 6 - 15) + 10);
    cam[1] += Math.sin(V * Math.PI) * .5; cam[2] = V * 4.4;
    shift = -cam[0] * focal / 4 * .8 * (1 - V);
    moveString(dt);
    night += (nightTo - night) * (1 - Math.exp(-dt * 1.6));

    hitV += (-420 * hit - 24 * hitV) * dt; hit += hitV * dt;
    smoke *= Math.exp(-dt * .8); bellGlow *= Math.exp(-dt * .7);
    for (let i = 0; i < 4; i += 2) { swing[i + 1] += (-(i ? 9 : 5.5) * swing[i] - .5 * swing[i + 1]) * dt; swing[i] += swing[i + 1] * dt; }
    const idleSwing = calm ? 0 : .02;

    // mallet: rises to meet the hand, lands within a few hundredths of a second, floats back
    const since = now - struck, up = !onBeads && (hover || since < 5 || auto) ? 1 : 0;
    lift = since < .3 ? Math.max(lift, .999) : lift + (up - lift) * (1 - Math.exp(-dt * 4));
    const down = since < .045 ? ease(since / .045) : Math.exp(-(since - .045) * 7);
    const held = unit(dUp.map((v, i) => mix(v, dHit[i], down))), L = ease(lift);
    const dir = unit(held.map((v, i) => mix(dLaid[i], v, L)));
    const grip = HELD.map((v, i) => mix(LAID[i], v, L));
    grip[1] += L * breath * .012;
    const head = grip.map((v, i) => v + dir[i] * LEN);

    if (!ready) return;
    const c = inRound(), k = clamp(W / H / 1.55, .42, 1.15), items = new Float32Array(64);
    for (let i = 0; i < 9; i++) bloom[i] += (clamp((c - 12 * i) / 12) - bloom[i]) * (1 - Math.exp(-dt * 1.5));
    POND.forEach(([x, z, s, o], i) => {
      x *= k;
      for (const r0 of rings) { const q = Math.hypot(x, z - 4) - 1.2 - (now - r0) * 3.6; if (Math.abs(q) < .35) swayV[i] += dt * 1.6 * Math.sign(x) * Math.exp(-(now - r0) * .3); }
      swayV[i] += (-7 * sway[i] - 1.1 * swayV[i]) * dt; sway[i] += swayV[i] * dt;
      items.set([x, z, s, o < 0 ? -1 : .04 + .96 * bloom[o]], i * 4);
    });
    const wind = calm ? 0 : .022;

    // the string hangs across the view, lowest and nearest in the middle; it comes up into place as the camera arrives
    const near = 1.6, rise = .35, low = -(full ? .15 : .215) * near / focal * 1.25 - (1 - ease((V - .55) / .45)) * 1.1 + breath * .006 - look[1] * .012;
    const gap = .055, step = .146, string = [];
    const along = d => { let x = 0; const h = d / 12; for (let i = 0; i < 12; i++) x += h / Math.sqrt(1 + (2 * rise * x) ** 2 + (.2 * x) ** 2); return x; };
    tasselAt = [0, 0, 0, 0];
    if (V > .3) for (let i = Math.floor(pos) - 16; i <= Math.floor(pos) + 17; i++) {
      const q = i - pos, x = along(q * step + gap * ease(q)) - look[0] * .02;
      const guru = i % 108 === 0, y = low + rise * x * x, z = near + .1 * x * x;
      const warm = i <= pos + .02 ? .22 * Math.exp(-(pos - i) * .16) + (i === told ? .8 * Math.exp(-(now - landed) * 1.5) : 0) : 0;
      string.push([[x, y, z, guru ? .092 : .068], [Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, warm, guru ? 2 : i % 12 === 0 ? 1 : 0, i * 2.4 - pos * 1.1]]);
      if (guru && Math.abs(q) < 12) tasselAt = [x, y, z, tassel + (calm ? 0 : .03 * Math.sin(now * .9))];
    }
    string.sort((a, b) => b[0][2] - a[0][2]);
    while (string.length < 34) string.push([[0, 0, 1, 0], [0, 0, 0, 0]]);
    gl.uniform4fv(U('uBead'), string.flatMap(b => b[0])); gl.uniform4fv(U('uTone'), string.flatMap(b => b[1]));
    gl.uniform4f(U('uTassel'), ...tasselAt); gl.uniform3f(U('uString'), low, rise, near); u1('uView', V);

    gl.uniform2f(U('R'), canvas.width, canvas.height);
    u1('T', calm ? 40 : now % 3600 + 40); u1('F', focal); u1('uNight', night); u1('uHit', hit); u1('uSmoke', calm ? 0 : smoke); u1('uCol', post); u1('uBeam', beam); u1('uGlowBell', bellGlow); u1('uSince', Math.max(0, now - struck)); u1('uDust', calm ? 0 : 1 + count % 97);
    u3('uCam', cam); u1('uShift', shift); u3('uGrip', grip); u3('uHead', head);
    gl.uniform4fv(U('uItem'), items);
    gl.uniform1fv(U('uSway'), sway.map((s, i) => s + wind * Math.sin(now * .7 + i * 1.9)));
    gl.uniform1fv(U('uRing'), rings.map(r => now - r < 14 ? Math.max(0, now - r) : -1));
    gl.uniform2f(U('uSwing'), swing[0] + idleSwing * Math.sin(now * .8), swing[2] + idleSwing * 1.5 * Math.sin(now * 1.1 + 1));
    for (const n in LIGHT.dawn) u3(n, LIGHT.dawn[n].map((v, i) => mix(v, LIGHT.night[n][i], night)));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); ready = false; });
  canvas.addEventListener('webglcontextrestored', () => { ready = build(); dirty = true; });
  document.addEventListener('visibilitychange', () => { if (document.hidden) setAuto(false); });

  function start() {
    if (raf) return;
    if (!gl) {
      ready = build();
      view = prefs.beads ? 1 : 0; setBeads(!!prefs.beads);
      if (!ready) say(t('Máy này không vẽ được cảnh, nhưng mõ vẫn gõ được'));
      else if (total()) say(t('Hôm nay, tiếp tục từ đây'), 5000);
    }
    dirty = true; slow = seen = climbs = 0; last = active = performance.now() / 1000;
    raf = requestAnimationFrame(frame);
    setTimeout(() => { if (raf) hold(); }, 50);
  }
  function stop() {
    setAuto(false); drag = null;
    cancelAnimationFrame(raf); raf = 0; card.classList.remove('is-quiet');
    if (ac) out.gain.setTargetAtTime(0, ac.currentTime, .25);   // the last toll fades with the scene
  }
  window.ZenWoodfish = { start, stop, strike: act };
})();
