/* Liquid glass. Pass one paints a slow molten field; pass two bends it through every panel's edge. */
const MAX = 26;
const VS = `#version 300 es
in vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }`;
const FIELD = `#version 300 es
precision highp float; out vec4 o; uniform vec2 R,M; uniform float T,H; uniform vec4 S;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float a=.5,s=0.; mat2 m=mat2(1.6,1.2,-1.2,1.6); for(int i=0;i<4;i++){ s+=a*n(p); p=m*p; a*=.5; } return s; }
void main(){
  vec2 u=gl_FragCoord.xy/R; vec2 q=(u-.5)*vec2(R.x/R.y,1.);
  vec2 m=(M-.5)*vec2(R.x/R.y,1.); vec2 dm=q-m; q+=dm*exp(-dot(dm,dm)*7.)*.16;
  float t=T*.035;
  vec2 w=vec2(fb(q*1.35+vec2(t,-t*.7)),fb(q*1.35+vec2(5.2-t*.6,1.3+t)));
  vec2 w2=vec2(fb(q*1.2+w*2.1+vec2(1.7,9.2)+t*.8),fb(q*1.2+w*2.1+vec2(8.3,2.8)-t*.5));
  float f=fb(q*1.1+w2*2.3);
  float vein=pow(1.-abs(2.*fb(q*1.6+w2*1.7-t)-1.),7.);
  vec2 sp=(S.xy-.5)*vec2(R.x/R.y,1.); float sd=length(((u-.5)*vec2(R.x/R.y,1.))-sp);
  float sun=exp(-sd*sd*S.z);
  float e=smoothstep(.27,.78,f+.2*w.x)*(.58+1.05*sun)*H+vein*.34*(.35+sun)*H;
  e+=sun*S.w*(.55+.45*f);
  vec3 c=vec3(.024,.010,.008);
  c+=vec3(.30,.030,.012)*smoothstep(0.,.42,e);
  c+=vec3(.60,.10,.018)*smoothstep(.22,.78,e);
  c+=vec3(.42,.27,.09)*smoothstep(.62,1.25,e);
  c*=1.-.42*pow(length(u-.5)*1.25,2.2);
  o=vec4(c,1.);
}`;
const LENS = `#version 300 es
precision highp float; out vec4 o; uniform vec2 R,M; uniform float D,T; uniform sampler2D B; uniform int N; uniform vec4 Q[${MAX}]; uniform vec2 K[${MAX}]; uniform float A[${MAX}]; uniform vec4 P[4]; uniform float G;
float sd(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return min(max(q.x,q.y),0.)+length(max(q,0.))-r; }
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/D, s=R/D; vec2 uv=p/s; uv.y=1.-uv.y;
  vec2 rp=vec2(0.); float rl=0.; for(int i=0;i<4;i++){ if(P[i].w<=0.)continue; vec2 v=p-P[i].xy; float d=length(v)+.001,w=(d-P[i].z*760.)/46.,k=exp(-w*w)*P[i].w*exp(-P[i].z*2.3); rp+=v/d*k*30.; rl+=k; } uv+=rp*vec2(1.,-1.)/s;
  float best=1e4; int id=-1; float shade=0.;
  for(int i=0;i<N;i++){ vec2 c=Q[i].xy+Q[i].zw*.5; float d=sd(p-c,Q[i].zw*.5,K[i].x); if(d<best){best=d;id=i;} shade=max(shade,A[i]*exp(-max(sd(p-c-vec2(0.,10.),Q[i].zw*.5,K[i].x),0.)*.052)); }
  vec3 col;
  if(id<0||best>.8){ col=textureLod(B,uv,0.).rgb; col*=1.-.42*shade; }
  else {
    vec4 r=Q[id]; vec2 c=r.xy+r.zw*.5,b=r.zw*.5; float k=K[id].x, lum=K[id].y; vec2 e=vec2(.7,0.);
    vec2 g=normalize(vec2(sd(p-c+e.xy,b,k)-sd(p-c-e.xy,b,k),sd(p-c+e.yx,b,k)-sd(p-c-e.yx,b,k))+1e-5);
    float d=-best, bev=min(30.,min(b.x,b.y)*.8);
    float x=clamp(1.-d/bev,0.,1.), lens=x*x*x;
    vec2 off=-g*lens*64.; vec2 du=vec2(1.,-1.)/s;
    float lod=mix(3.6,1.1,x);
    vec3 a=vec3(textureLod(B,uv+off*1.10*du,lod).r,textureLod(B,uv+off*du,lod).g,textureLod(B,uv+off*.88*du,lod).b);
    vec2 L=normalize(M*s-p+vec2(.001)); float near=exp(-length(M*s-p)*.0042);
    float up=clamp(dot(g,normalize(vec2(-.45,-1.))),0.,1.), dn=clamp(dot(g,normalize(vec2(.5,1.))),0.,1.);
    float line=smoothstep(2.1,.3,abs(d-.9));
    float soft=pow(x,5.);
    vec3 body=mix(a*.47+vec3(.022,.010,.008),a*1.5,lens*.9);
    float v=clamp((p.y-r.y)/r.w,0.,1.); body+=vec3(.055,.030,.021)*pow(1.-v,2.6)*lum;
    body+=vec3(1.,.42,.16)*soft*.10*near;
    float spec=.07+1.05*pow(up,2.2)+.50*pow(dn,3.5)+1.25*near*pow(clamp(dot(g,L),0.,1.),2.);
    body+=mix(vec3(1.,.60,.38),vec3(1.,.93,.86),up)*line*spec*.46;
    body+=vec3(1.,.46,.2)*soft*(.10*up+.07*dn);
    col=mix(body,textureLod(B,uv,0.).rgb,max(smoothstep(-.5,.8,best),1.-A[id]));
  }
  col=col/(1.+max(max(col.r,col.g)-.82,0.)*.5);
  col+=(h(gl_FragCoord.xy)-.5)/255.;
  vec3 cool=vec3(col.b*1.1,col.g+.36*max(col.r-col.g,0.),min(col.r*1.22,1.));
  vec3 rich=vec3(min(col.r*1.12,1.),col.g*.8+col.r*.44,col.b*.55+col.r*.07);
  vec2 v0=vec2(p.x/s.x,1.-p.y/s.y); float wave=.035*sin(v0.x*7.+T*.7)+.022*sin(v0.x*17.-T*1.1)+(textureLod(B,uv,3.).r-.25)*.16;
  float lev=G*1.32-.12, f=smoothstep(.055,-.055,v0.y+wave-lev)*step(.004,G); 
  col=mix(cool,rich,f); col+=vec3(1.,.66,.24)*exp(-pow((v0.y+wave-lev)*30.,2.))*.17*step(.004,G)*(1.-smoothstep(.9,1.,G));
  col+=mix(vec3(.45,.75,1.),vec3(1.,.78,.4),f)*rl*.16;
  o=vec4(col,1.);
}`;

/* The corner a card settles on. While it arrives its corner is still rounder, so it cannot be read from the page. */
const CARD = 26;

export function createGlass(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const prog = f => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, f]]) {
      const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh)); gl.attachShader(p, sh);
    }
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); const u = {};
    return { p, u: n => u[n] ??= gl.getUniformLocation(p, n) };
  };
  const A = prog(FIELD), Z = prog(LENS);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const W = 512, HH = 320, tex = gl.createTexture(), fbo = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 6, gl.RGBA8, W, HH);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.MIRRORED_REPEAT);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  const F = new Float32Array(MAX), RP = new Float32Array(16); let rips = [], tide = 0, tideTo = 0, born = 0; let els = [], n = 0, scale = 1.5, slow = 0; const Q = new Float32Array(MAX * 4), K = new Float32Array(MAX * 2);
  const m = [.6, .4], mt = [.6, .4], S = [.3, .7, 5, .2], St = [.3, .7, 5, .2]; let H = 1, Ht = 1;
  addEventListener('pointermove', e => { mt[0] = e.clientX / innerWidth; mt[1] = e.clientY / innerHeight; }, { passive: true });
  return {
    track() { els = [...document.querySelectorAll('.g')].filter(e => e.offsetParent !== null || getComputedStyle(e).position === 'fixed').map(e => [e, e.__t0 ? CARD : parseFloat(getComputedStyle(e).borderTopLeftRadius) || 0, e.dataset.lum ? +e.dataset.lum : 1]); },
    mood(x, y, tight, core, heat = 1) { St[0] = x; St[1] = y; St[2] = tight; St[3] = core; Ht = heat; },
    tide(v) { tideTo = v; }, ripple(x, y, k = 1) { rips.unshift([x, y, 0, k]); rips.length = Math.min(4, rips.length); }, birth(ms) { born = performance.now() + ms; },
    settle() { for (let i = 0; i < 4; i++) S[i] = St[i]; H = Ht; },
    frame(t, dt) {
      if (dt > .03) slow += dt; else slow = Math.max(0, slow - dt); if (slow > 3 && scale > .75) { scale -= .25; slow = 0; }
      const D = Math.min(devicePixelRatio || 1, scale), w = Math.round(innerWidth * D), h = Math.round(innerHeight * D);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      const k = Math.min(1, dt * 1.8); for (let i = 0; i < 4; i++) S[i] += (St[i] - S[i]) * k; H += (Ht - H) * k;
      for (let i = 0; i < 2; i++) m[i] += (mt[i] - m[i]) * Math.min(1, dt * 7);
      n = 0; const nowT = performance.now(), young = nowT < born; tide += (tideTo - tide) * Math.min(1, dt * 1.6); rips = rips.filter(r => (r[2] += dt) < 2.4); RP.fill(0); rips.forEach((r, i) => RP.set(r, i * 4));
      for (const [e, r, l] of /focusing|victor|dark/.test(document.body.className) ? [] : els) {
        if (n >= MAX) break; const b = e.getBoundingClientRect();
        if (b.width < 2 || b.bottom < -20 || b.top > innerHeight + 20) continue;
        Q.set([b.left, b.top, b.width, b.height], n * 4); F[n] = e.__t0 ? Math.max(0, Math.min(1, (nowT - e.__t0) / 380)) : 1; K[n * 2] = Math.min(young && e.__t0 ? parseFloat(getComputedStyle(e).borderTopLeftRadius) || r : r, b.height / 2, b.width / 2); K[n * 2 + 1] = l; n++;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, W, HH); gl.useProgram(A.p);
      gl.uniform2f(A.u('R'), W, HH); gl.uniform2f(A.u('M'), m[0], 1 - m[1]); gl.uniform1f(A.u('T'), t); gl.uniform1f(A.u('H'), H); gl.uniform4fv(A.u('S'), S);
      gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindTexture(gl.TEXTURE_2D, tex); gl.generateMipmap(gl.TEXTURE_2D);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.useProgram(Z.p);
      gl.uniform2f(Z.u('R'), w, h); gl.uniform2f(Z.u('M'), m[0], m[1]); gl.uniform1f(Z.u('D'), D); gl.uniform1f(Z.u('T'), t);
      gl.uniform1i(Z.u('N'), n); gl.uniform4fv(Z.u('Q'), Q); gl.uniform2fv(Z.u('K'), K); gl.uniform1fv(Z.u('A'), F); gl.uniform4fv(Z.u('P'), RP); gl.uniform1f(Z.u('G'), tide); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
}
