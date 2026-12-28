/* The figure: a rigged anatomical body in obsidian. Muscles ignite by group. */
import * as THREE from './three.js';

const inflate = async b64 => {
  const bin = atob(b64), u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
};

function studio(renderer) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x050202);
  const panel = (w, h, c, k, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: 2 }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  panel(1.6, 7, 0xff5a1c, 16, -5, .6, -1.6);
  panel(1.6, 7, 0xff2410, 15, 5, .4, -1.8);
  panel(3.4, 1.6, 0xffdcc0, 5, .8, 5.4, 2.4);
  panel(.5, 4.2, 0xffc79a, 5, -4.2, 1, 3.4);
  panel(5, 1, 0xb01505, 3, 0, -5, 1.4);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .025).texture;
  p.dispose(); return t;
}

export async function createFigure(canvas, { still = false } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 1, .1, 30);
  scene.environment = studio(r); scene.environmentIntensity = 1;
  const light = (c, i, x, y, z) => { const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); scene.add(l); };
  light(0xffb58a, 1.1, 1.2, 2.6, 2.6); light(0xff3a14, 3.4, -3, 1.2, -2.2); light(0xff6a2a, 3, 3, 1.6, -2);

  const D = window.FIGURE, buf = await inflate(D.glb);
  const gltf = await new Promise((ok, no) => new THREE.GLTFLoader().parse(buf, '', ok, no));
  D.glb = null;
  const heat = new Float32Array(512), goal = new Float32Array(512);
  const act = new THREE.DataTexture(heat, 512, 1, THREE.RedFormat, THREE.FloatType);
  act.minFilter = act.magFilter = THREE.NearestFilter; act.needsUpdate = true;
  const U = { uAct: { value: act }, uT: { value: 0 }, uBulk: { value: 1 }, uX: { value: 0 } };
  let li = 0, xTo = 0; const mats = [];
  gltf.scene.traverse(o => {
    if (!o.isMesh) return;
    o.frustumCulled = false;
    const soft = li === 0 || li === 3, bone = li === 1;
    const m = new THREE.MeshPhysicalMaterial({
      color: bone ? 0x3a2018 : li === 2 ? 0x351510 : 0x1c0d0a, metalness: bone ? .25 : .42, roughness: bone ? .42 : .34,
      clearcoat: soft ? .9 : .4, clearcoatRoughness: .22
    });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = 'attribute float _mass; uniform float uBulk; varying vec2 vC; varying vec3 vL;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vC=uv; vL=position; transformed+=normal*_mass*.00142*uBulk;');
      s.fragmentShader = 'uniform sampler2D uAct; uniform float uT; uniform float uX; const float BONE='+(bone?'1.':'0.')+'; varying vec2 vC; varying vec3 vL;\n' + s.fragmentShader
        .replace('#include <color_fragment>', '#include <color_fragment>\n float shade=clamp((vC.y*8.-.5)/7.,0.,1.); diffuseColor.rgb*=mix(.12,1.25,pow(shade,1.5));')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          float a=texture2D(uAct,vec2(vC.x,.5)).r;
          float nv=clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.);
          float ym=vL.y*.858+.784, fib=.985+.015*sin(vL.y*420.+vL.x*160.);
          if(vC.x>.2499&&vC.x<.2539){ float q=ym-.45*vL.x*vL.x; float g=min(min(abs(q-1.172),abs(q-1.106)),abs(q-1.036)); fib*=mix(.12,1.,smoothstep(.0,.017,g)); }
          float pulse=.92+.08*sin(uT*2.1+vL.y*5.);
          float form=pow(shade,1.25)*pow(nv,1.35)*fib;
          float k=a*form;
          vec3 ember=mix(vec3(.42,.012,.003),vec3(.95,.13,.016),smoothstep(.02,.30,k));
          ember=mix(ember,vec3(1.,.30,.055),smoothstep(.30,.80,k));
          totalEmissiveRadiance+=ember*a*pulse*(.16+1.22*form);`)
        .replace('#include <opaque_fragment>', 'outgoingLight*=mix(.4,1.,shade);\n#include <opaque_fragment>')
        .replace('#include <colorspace_fragment>', '#include <colorspace_fragment>\n vec3 cool=vec3(gl_FragColor.b,gl_FragColor.g+.2*max(gl_FragColor.r-gl_FragColor.g,0.),gl_FragColor.r); float lm=max(gl_FragColor.r,gl_FragColor.g); float gv=a*pow(shade,1.1)*pow(nv,2.2)*pulse; vec3 gold=mix(vec3(.20,.05,.004),vec3(.96,.47,.06),smoothstep(.04,.46,gv)); gold=mix(gold,vec3(1.,.76,.30),smoothstep(.42,.86,gv)); gold+=vec3(1.,.86,.62)*pow(max(lm-.80,0.)*5.,2.)*.16; gold=min(gold,vec3(1.)); gl_FragColor.rgb=mix(cool,gold,smoothstep(.03,.30,a*form)); float tt=(1.68-(vL.y*.858+.784))/1.78, xr=smoothstep(tt,tt+.05,uX*1.08); float band=exp(-pow((tt+.02-uX*1.08)*46.,2.))*step(.002,uX)*step(uX,.998); float fz=pow(1.-nv,1.7); vec3 holo=mix(vec3(.10,.42,1.),vec3(.62,.86,1.),fz)*(.10+1.25*fz)+gold*a*.55; vec3 bn=mix(vec3(.34,.15,.03),vec3(1.,.84,.52),smoothstep(.1,.95,nv*(.45+.55*shade))); gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(holo,bn,BONE),xr)+vec3(.55,.82,1.)*band*.9; gl_FragColor.a=mix(1.,mix(clamp(.045+.62*fz+a*.16,0.,1.),1.,BONE),xr); gl_FragColor.rgb*=gl_FragColor.a;');
    };
    m.userData.soft = !bone; mats.push(m); o.renderOrder = bone ? 0 : 1; o.material = m; li++;
  });
  const root = new THREE.Group(); root.add(gltf.scene); root.scale.set(1.1, 1, 1.08); scene.add(root);
  const bar = new THREE.Mesh(new THREE.CapsuleGeometry(.014, 1.25, 6, 20).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x10182a, metalness: .9, roughness: .25, emissive: 0x186eff, emissiveIntensity: .35 }));
  bar.visible = false; root.add(bar); bar.position.set(0, 2.3, 0);
  const bones = {}, rest = {};
  gltf.scene.traverse(o => { if (o.isBone || /^(root|pelvis|spine|neck|head|clav|scap|upper|fore|rad|hand|thigh|shin|foot|toes)/.test(o.name)) { bones[o.name] = o; } });
  for (const [k, q] of Object.entries(D.stand.rotations)) bones[k]?.quaternion.set(...q);
  const e = new THREE.Quaternion(), ax = new THREE.Vector3();
  const nudge = (n, x, y, z, a) => bones[n] && bones[n].quaternion.premultiply(e.setFromAxisAngle(ax.set(x, y, z), a));
  nudge('upper_arm_r', 0, 0, 1, -.17); nudge('upper_arm_l', 0, 0, 1, .17);
  nudge('forearm_r', 1, 0, 0, -.16); nudge('forearm_l', 1, 0, 0, -.16);
  bones.root?.position.fromArray(D.stand.rootTranslation);
  for (const k in bones) rest[k] = [bones[k].position.clone(), bones[k].quaternion.clone()];

  const mix = new THREE.AnimationMixer(gltf.scene), clips = Object.fromEntries(gltf.animations.map(a => [a.name, a]));
  let action = null, blend = 0, playing = null, until = 0;
  const VIEWS = {
    hero: { y: 1.235, d: 2.14, x: 0, yaw: .36 },
    body: { y: .84, d: 4.15, x: 0, yaw: .3 },
    squat: { y: .82, d: 4.9, x: 0, yaw: .85 }, chin_up: { y: 1.5, d: 4.7, x: 0, yaw: 2.65 }, push_up: { y: .5, d: 6.2, x: 0, yaw: .78 }, crunch: { y: .45, d: 5.4, x: 0, yaw: .95 }
  };
  let bk = 0, base = 'hero', V = { ...VIEWS.hero }, spin = 0, vel = 0, drag = null, w = 0, h = 0, back = 0, px = 0, idle = 0;
  const size = () => {
    const p = canvas.parentElement; if (!p) return;
    const W = canvas.clientWidth, H = canvas.clientHeight; if (!W || !H || (W === w && H === h)) return;
    w = W; h = H; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
  };
  canvas.addEventListener('pointerdown', ev => { drag = ev.clientX; canvas.setPointerCapture(ev.pointerId); });
  canvas.addEventListener('pointermove', ev => { if (drag !== null) { vel = (ev.clientX - drag) * .009; spin += vel; drag = ev.clientX; idle = 0; } });
  const up = () => drag = null; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  addEventListener('pointermove', ev => px = ev.clientX / innerWidth - .5, { passive: true });

  const qa = new THREE.Quaternion(), wp = new THREE.Vector3(); let cx = 0, cz = 0;
  function frame(t, dt) {
    size(); if (!w) return;
    let dirty = false;
    for (let i = 0; i < 512; i++) { const d = goal[i] - heat[i]; if (Math.abs(d) > .002) { heat[i] += d * Math.min(1, dt * 4.5); dirty = true; } }
    if (dirty) act.needsUpdate = true;
    U.uT.value = t; if (U.uX.value !== xTo) { const d = xTo - U.uX.value, st = dt / 1.5; U.uX.value = Math.abs(d) <= st ? xTo : U.uX.value + Math.sign(d) * st; const on = U.uX.value > 0; for (const m of mats) if (m.userData.soft && m.transparent !== on) { m.transparent = on; m.premultipliedAlpha = true; m.needsUpdate = true; } for (const m of mats) if (m.userData.soft) m.depthWrite = U.uX.value < .02; }
    if (playing && until && t > until) stop();
    const target = playing ? 1 : 0; blend += (target - blend) * Math.min(1, dt * 5);
    const to = VIEWS[blend > .3 && playing ? playing : base], k = Math.min(1, dt * 3.2);
    for (const n of ['y', 'd', 'x', 'yaw']) V[n] += (to[n] - V[n]) * k;
    if (action && blend > .01) {
      mix.update(dt);
      if (blend < .995) for (const n in rest) { bones[n].quaternion.copy(qa.copy(rest[n][1]).slerp(bones[n].quaternion.clone(), blend)); bones[n].position.lerpVectors(rest[n][0], bones[n].position.clone(), blend); }
    } else {
      if (action) { action.stop(); action = null; bar.visible = false; }
      for (const n in rest) { bones[n].quaternion.copy(rest[n][1]); bones[n].position.copy(rest[n][0]); }
      const b = Math.sin(t * 1.25);
      nudge('spine_04', 1, 0, 0, -.012 * b); nudge('spine_05', 1, 0, 0, -.01 * b);
      nudge('clavicle_r', 0, 0, 1, -.012 * b); nudge('clavicle_l', 0, 0, 1, .012 * b);
      nudge('head', 0, 1, 0, px * .5); nudge('neck_01', 0, 1, 0, px * .22);
    }
    if (drag === null) { vel *= .94; spin += vel; idle += dt; if (idle > 4) spin += (Math.round(spin / (Math.PI * 2)) * Math.PI * 2 - spin) * dt * .7; }
    bk += ((playing ? 0 : back) - bk) * k; root.rotation.y = V.yaw + spin + bk + Math.sin(t * .28) * .2;
    if (blend > .01) { root.position.set(0, 0, 0); root.updateMatrixWorld(true); const a = [9, -9, 9, -9]; for (const n of ['head', 'hand_r', 'hand_l', 'foot_r', 'foot_l', 'pelvis']) { bones[n].getWorldPosition(wp); a[0] = Math.min(a[0], wp.x); a[1] = Math.max(a[1], wp.x); a[2] = Math.min(a[2], wp.z); a[3] = Math.max(a[3], wp.z); } cx += (-(a[0] + a[1]) / 2 - cx) * Math.min(1, dt * 6); cz += (-(a[2] + a[3]) / 2 - cz) * Math.min(1, dt * 6); } else { cx *= .9; cz *= .9; }
    root.position.set(cx, 0, cz);
    const fit = Math.max(1, .62 / Math.max(.2, cam.aspect));
    cam.position.set(V.x, V.y + .06, V.d * fit); cam.lookAt(V.x, V.y, 0);
    r.render(scene, cam);
  }
  function stop() { playing = null; until = 0; }
  const api = {
    frame, stop, cold() { heat.fill(0); act.needsUpdate = true; }, xray(v) { xTo = v ? 1 : 0; }, spinBy(v) { vel += v; idle = 0; }, bulk(v) { U.uBulk.value = v; }, get playing() { return playing; },
    heat(map) { goal.fill(0); for (const g in map) for (const c of D.groups[g] || []) goal[c] = Math.max(goal[c], map[g]); if (still) heat.set(goal), act.needsUpdate = true; },
    play(name, secs = 0, now = 0) {
      const c = clips[name]; if (!c) return; if (action) action.stop();
      action = mix.clipAction(c); action.reset().play(); bar.visible = name === 'chin_up'; mix.timeScale = .8; playing = name; until = secs ? now + secs : 0;
    },
    view(n) { base = n; w = 0; }, turn(b) { back = b ? Math.PI - .6 : 0; idle = 0; }, snap() { V = { ...VIEWS[base] }; }
  };
  return api;
}
