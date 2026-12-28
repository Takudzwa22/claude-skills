/* A glass vessel with liquid in it, ray traced per pixel. shape 0: sphere, 1: tumbler. */
const FS = `#version 300 es
precision highp float; out vec4 o; uniform vec2 R; uniform float T,F,G; uniform vec2 A; uniform vec3 C0,C1,C2; uniform int S; uniform float W;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*n(p); p=p*2.03+3.1; a*=.5; } return s; }
vec2 sph(vec3 r,vec3 d,float R0){ float b=dot(r,d),c=dot(r,r)-R0*R0,q=b*b-c; if(q<0.)return vec2(1e3,-1e3); q=sqrt(q); return vec2(-b-q,-b+q); }
vec2 cyl(vec3 r,vec3 d,float R0,float y0,float y1){ float a=dot(d.xz,d.xz),b=dot(r.xz,d.xz),c=dot(r.xz,r.xz)-R0*R0,q=b*b-a*c; if(q<0.)return vec2(1e3,-1e3); q=sqrt(q); vec2 t=vec2(-b-q,-b+q)/a;
  float u=(y0-r.y)/d.y,v=(y1-r.y)/d.y; return vec2(max(t.x,min(u,v)),min(t.y,max(u,v))); }
vec2 hit(vec3 r,vec3 d,float k){ return S==0?sph(r,d,k):cyl(r,d,.70*k,-.98+(1.-k)*1.6,1.); }
vec3 nor(vec3 p){ if(S==0)return normalize(p); return normalize(vec3(p.x,0.,p.z)); }
float env(vec3 d){ return smoothstep(.55,.9,d.x*-.75+d.y*.6+d.z*.2)*.9+smoothstep(.84,.98,d.x*.86+d.y*.12+d.z*.4)*.7+.10*smoothstep(-.2,1.,d.y)+smoothstep(.80,.97,-d.y*.7+d.x*.5+d.z*.35)*.35; }
float H(vec2 q){ return F+A.x*q.x+A.y*q.y+.012*G*sin(q.x*7.+T*2.3)+.010*G*sin(q.y*9.-T*2.9+q.x*3.)+.012*sin(q.x*3.+T*1.1); }
void main(){
  vec2 u=(gl_FragCoord.xy*2.-R)/min(R.x,R.y)*1.09; float tl=S==0?.20:.30; 
  vec3 ro=vec3(0.,sin(tl)*6.,cos(tl)*6.), f=normalize(-ro), rt=vec3(1,0,0), up=cross(rt,f); vec3 rd=normalize(f*5.7+(rt*u.x+up*u.y));
  vec2 a=hit(ro,rd,1.); vec3 c=vec3(0.),Lq=vec3(0.); float al=0.;
  float px=2.2/min(R.x,R.y);
  if(a.x<a.y){
    vec3 p=ro+rd*a.x,N=nor(p); if(S==1&&abs(p.y-1.)<.004)N=vec3(0,1,0);
    float fr=pow(1.-clamp(-dot(rd,N),0.,1.),3.); vec3 d=normalize(mix(rd,refract(rd,N,.93),S==0?.75:.35));
    vec2 b=hit(p-d*.0,d,.945); 
    if(S==1&&N.y>.9)fr*=.12; float edge=S==0?smoothstep(0.,.05,1.-length(cross(rd,-ro))):1.;
    c=vec3(.05,.018,.012)*(.4+.6*fr); al=.20+.5*fr;
    if(b.x<b.y){
      b.x=max(b.x,0.); vec3 q0=p+d*b.x,q1=p+d*b.y; float s0=q0.y-H(q0.xz),s1=q1.y-H(q1.xz);
      if(s0<0.||s1<0.){
        float ts=b.x; bool top=false; if(s0*s1<0.){ float lo=b.x,hi=b.y; for(int i=0;i<9;i++){ float m=.5*(lo+hi); vec3 q=p+d*m; if((q.y-H(q.xz))*s0>0.)lo=m; else hi=m; } ts=.5*(lo+hi); top=s0>0.; }
        float t0=top?ts:b.x,t1=(s0<0.&&s1>=0.)?ts:b.y; vec3 q=p+d*t0; float len=max(t1-t0,0.);
        float dep=clamp((H(q.xz)-q.y)/1.5,0.,1.);
        vec2 sw=vec2(atan(q.x,q.z+1.4)*2.4,q.y*1.6); float m=fb(sw*1.4+vec2(T*.10,-T*.22)+fb(sw*2.+T*.12)*1.7);
        float core=exp(-dot(q.xy,q.xy)*(S==0?1.1:.7));
        vec3 L=mix(C0,C1,smoothstep(.18,.72,m*.72+.42*core+.12*(1.-dep))); L=mix(L,C2,smoothstep(.55,1.05,m*.75+.55*core-.12*dep));
        L*=.55+.6*min(len,1.4)/1.4; float bub=0.; for(int i=0;i<7;i++){ float k=float(i); vec2 bp=vec2(sin(k*2.4+T*.3)*.42,mix(-.85,F,fract(T*(.07+.013*k)+k*.37))); float br=.012+.008*fract(k*.71); float bd=length(q.xy-bp); bub+=smoothstep(br,br*.4,bd)*.5; }
        L+=C2*bub*.6;
        vec3 sn=normalize(vec3(-A.x-.12*G*cos(q.x*7.+T*2.3),1.,-A.y-.12*G*cos(q.z*9.-T*2.9)));
        if(top){ L=mix(L*1.1,C2,.34)+env(reflect(d,sn))*.45*C2; }
        float men=smoothstep(.035,.0,abs(q0.y-H(q0.xz))); if(!top)L+=C2*men*.55;
        c=L; Lq=L*W; al=mix(.97,.80,float(S)*.6);
      }
    }
    float e1=env(reflect(rd,N)); c+=vec3(1.,.84,.72)*e1*(.24+.76*fr)*(S==0?1.:(N.y>.9?.05:.6)); al=max(al,e1*(N.y>.9&&S==1?.04:.5));
    c+=mix(vec3(1.,.36,.12),vec3(1.,.85,.7),clamp(N.y*.5+.5,0.,1.))*fr*.62; al=clamp(al+fr*.45,0.,1.);
    if(S==0)al*=smoothstep(0.,px*1.6,1.-sqrt(max(dot(ro,ro)-pow(dot(ro,rd),2.),0.)));
    if(S==1){ float rim=smoothstep(.045,.0,abs(p.y-.985)); c+=vec3(1.,.8,.66)*rim*.35; al=clamp(al+rim*.3,0.,1.); }
  }
  c=c/(1.+max(c.r-.92,0.)*.6);
  Lq=min(Lq,vec3(1.)); vec3 q9=max(c-Lq,0.); c=Lq+vec3(q9.b,q9.g+.2*max(q9.r-q9.g,0.),q9.r)*mix(1.,.8,W);
  o=vec4(c*al,al);
}`;
export function createLiquid(canvas, { shape = 0, colors, energy = 1, warm = 0 }) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return null;
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }'], [gl.FRAGMENT_SHADER, FS]]) {
    const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh)); gl.attachShader(p, sh);
  }
  gl.linkProgram(p); gl.useProgram(p); const U = n => gl.getUniformLocation(p, n), u = Object.fromEntries('R T F G A S W C0 C1 C2'.split(' ').map(n => [n, U(n)]));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const l = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  colors.forEach((c, i) => gl.uniform3fv(u['C' + i], c)); gl.uniform1i(u.S, shape); gl.uniform1f(u.W, warm);
  let fill = 0, to = 0, g = 0, ax = 0, vx = 0, az = 0, vz = 0, lx = 0;
  addEventListener('pointermove', e => { const b = canvas.getBoundingClientRect(); if (e.clientX > b.left - 40 && e.clientX < b.right + 40 && e.clientY > b.top - 40 && e.clientY < b.bottom + 40) { vx += (e.clientX - lx) * .009; g = Math.min(2, g + .06); } lx = e.clientX; }, { passive: true });
  return {
    set(v) { to = Math.max(0, Math.min(1, v)); }, snap() { fill = to; }, empty() { fill = 0; g = 2; }, kick(k = 1) { vx += .9 * k; vz += .5 * k; g = 2.4; },
    frame(t, dt) {
      const w = Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 2)), h = Math.round(canvas.clientHeight * Math.min(devicePixelRatio || 1, 2)); if (!w || !h) return;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      dt = Math.min(dt, .033); fill += (to - fill) * Math.min(1, dt * 2.2); g += (energy * .5 - g) * dt * 1.1;
      vx += (-46 * ax - 1.9 * vx) * dt; ax += vx * dt; vz += (-38 * az - 1.8 * vz) * dt; az += vz * dt; ax = Math.max(-.5, Math.min(.5, ax)); az = Math.max(-.4, Math.min(.4, az));
      gl.uniform2f(u.R, w, h); gl.uniform1f(u.T, t); gl.uniform1f(u.G, g); gl.uniform2f(u.A, ax, az);
      gl.uniform1f(u.F, shape ? -1.06 + fill * 1.8 : -1.04 + fill * 1.98); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
}
