/* The treasury: a hundred gold ingots in a twisting tower. Earned ones are gold, the rest are glass. */
import * as THREE from './three.js';
const N = 100, FL = 25;
function room(r) {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x4a3a22);
  const p = (w, h, c, k, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  p(3.4, 7, 0xffe6b4, 5, -4, 2, 3.2); p(6, 6, 0xffcf80, .9, 0, 0, 6); p(1.2, 7, 0x3d86ff, 13, 5, .5, -1.5); p(4, 2, 0xffffff, 6, 1.5, 5.5, 1.5); p(1, 5, 0xffb35a, 8, 3.6, 1, 4); p(5, 1.4, 0x1c4dff, 3, 0, -5, 2); p(1.2, 6, 0x5aa0ff, 7, -5, 0, -3);
  const g = new THREE.PMREMGenerator(r), t = g.fromScene(s, .04).texture; g.dispose(); return t;
}
export function createTower(canvas, { onLand } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.08;
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 60), root = new THREE.Group(); sc.add(root); sc.environment = room(r);
  const key = new THREE.DirectionalLight(0xffe2b0, 1.1); key.position.set(-2, 4, 4); sc.add(key); const rim = new THREE.DirectionalLight(0x3f8cff, 2.6); rim.position.set(3, 1, -3); sc.add(rim);
  /* an ingot: a bevelled trapezoid */
  const L = 1.0, H = .118, sh = new THREE.Shape(); sh.moveTo(-.135, 0); sh.lineTo(.135, 0); sh.lineTo(.098, H); sh.lineTo(-.098, H); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: L - .05, bevelEnabled: true, bevelThickness: .016, bevelSize: .013, bevelSegments: 2, steps: 1 }); geo.translate(0, 0, -(L - .05) / 2); geo.rotateY(Math.PI / 2); geo.computeVertexNormals();
  const gold = new THREE.InstancedMesh(geo, new THREE.MeshPhysicalMaterial({ color: 0xffc65a, metalness: 1, roughness: .27, clearcoat: .6, clearcoatRoughness: .2, emissive: 0x6a3a06, emissiveIntensity: .38 }), N);
  const gm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 } }, vertexShader: 'varying vec3 n,v; varying float y; void main(){ mat4 m=modelViewMatrix*instanceMatrix; vec4 p=m*vec4(position,1.); n=normalize(mat3(m)*normal); v=normalize(-p.xyz); y=(instanceMatrix*vec4(position,1.)).y; gl_Position=projectionMatrix*p; }', fragmentShader: 'varying vec3 n,v; varying float y; uniform float t; void main(){ float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.2); float s=.75+.25*sin(y*5.-t*1.7); gl_FragColor=vec4(mix(vec3(.05,.20,.75),vec3(.55,.80,1.),f)*(.10+.95*f)*s,1.); }' });
  const ghost = new THREE.InstancedMesh(geo, gm, N); root.add(gold, ghost); root.scale.set(1.42, 1, 1.42); gold.frustumCulled = ghost.frustumCulled = false;
  const dc = document.createElement('canvas'); dc.width = dc.height = 256; { const x = dc.getContext('2d'), g = x.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, 'rgba(255,180,80,.62)'); g.addColorStop(.34, 'rgba(70,130,255,.32)'); g.addColorStop(1, 'rgba(30,80,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }
  const disc = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 3.7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(dc), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); disc.position.y = -.02; root.add(disc);
  const o = new THREE.Object3D(), GAP = H + .034, TOP = FL * GAP;
  const seat = (i, len, dy, tilt, m) => { const f = Math.floor(i / 4), s = i % 4, k = 1 - .36 * (f / FL) ** 1.15, a = s * Math.PI / 2 + f * .115; const off = .40 * k; o.position.set(Math.sin(a) * off, f * GAP + dy, Math.cos(a) * off); o.rotation.set(tilt, a, tilt * .7); o.scale.set(k * len, 1, k * 1.02); o.updateMatrix(); m.setMatrixAt(i, o.matrix); };
  const born = new Float32Array(N).fill(-1); let have = 0, to = 0, frac = 0, clk = 0, next = 0, quick = true, w = 0, h = 0, spin = 0, vel = 0, dr = null, jolt = 0;
  canvas.style.touchAction = 'pan-y'; canvas.addEventListener('pointerdown', e => { dr = e.clientX; canvas.setPointerCapture(e.pointerId); }); canvas.addEventListener('pointermove', e => { if (dr !== null) { vel = (e.clientX - dr) * .01; spin += vel; dr = e.clientX; } }); const up = () => dr = null; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  const v3 = new THREE.Vector3();
  return {
    set(v) { const n = Math.max(0, Math.min(1, v)) * N; if (n < have) { have = Math.floor(n); born.fill(-1, have); } quick = n - to > 45 || to === 0; to = Math.floor(n + 1e-6); frac = n - to; },
    snap() { have = to; born.fill(-9, 0, to); }, empty() { have = 0; born.fill(-1); quick = true; }, kick(k = 1) { jolt = Math.min(.5, .16 * k); vel += .05 * k; },
    y(q) { v3.set(0, q * TOP, 0).project(cam); return (1 - v3.y) / 2 * h; },
    frame(t, dt) {
      const W = canvas.clientWidth, HH = canvas.clientHeight; if (!W || !HH) return;
      if (W !== w || HH !== h) { w = W; h = HH; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(W, HH, false); cam.aspect = W / HH; cam.updateProjectionMatrix(); }
      clk += dt; while (have < to && clk > next) { born[have++] = clk; next = Math.max(next, clk - .1) + (quick ? .02 : .17); }
      for (let i = 0; i < N; i++) {
        if (i < have) { const a = clk - born[i], T = .42; let dy = 0, tl = 0; if (born[i] >= 0 && a < 1) { if (a < T) { const q = a / T; dy = (1 - q * q) * (quick ? 1 : 2.4); tl = (1 - q) * .5; } else { const q = (a - T) / .5; dy = q < 1 ? Math.abs(Math.sin(q * 6.283)) * .05 * (1 - q) : 0; if (born[i] < 9e8 && a - dt < T) onLand?.(quick); } } seat(i, 1, dy, tl, gold); seat(i, 0, -50, 0, ghost); }
        else { const part = i === have && have === to && frac > .02; if (part) seat(i, frac, 0, 0, gold); else seat(i, 0, -50, 0, gold); seat(i, 1, 0, 0, ghost); }
      }
      gold.instanceMatrix.needsUpdate = ghost.instanceMatrix.needsUpdate = true; gm.uniforms.t.value = t;
      if (dr === null) { vel *= .95; spin += vel + dt * .22; } jolt *= .9; root.rotation.y = spin; root.position.y = Math.sin(t * 60) * jolt * .05;
      const d = Math.max(10.9, 7.0 / Math.max(.3, cam.aspect)); cam.position.set(0, TOP * .5 + 1.9, d); cam.lookAt(0, TOP * .455, 0); r.render(sc, cam);
    }
  };
}
