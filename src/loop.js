import {
  WebGLRenderer,
  Scene,
  OrthographicCamera,
  Group,
  Vector3,
  ShaderMaterial,
  MathUtils,
  BufferGeometry,
  BufferAttribute,
  Mesh,
} from 'three';
export async function createScene(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const scene = new Scene(),
    camera = new OrthographicCamera(-3.94, 3.94, 3.94, -3.94, 0.1, 40);
  camera.position.z = 12;
  const group = new Group();
  scene.add(group);
  const { sin, cos, PI } = Math,
    V = Vector3;
  function spine(t) {
    return new V(sin(t) + 2 * sin(2 * t), cos(t) - 2 * cos(2 * t), -1.13 * sin(3 * t));
  }
  const N = 256,
    points = Array.from({ length: N }, (_, i) => spine((i * 2 * PI) / N));
  const spread = { value: 0 };
  const material = new ShaderMaterial({
    uniforms: { spread },
    vertexShader: `
 attribute vec3 offset;
 attribute vec3 finish;
 varying vec3 norm, paint;
 uniform float spread;
 void main(){
 norm=normalMatrix*normal; paint=finish;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position+offset*spread,1.);
 }`,
    fragmentShader: `
 varying vec3 norm, paint;
 float strip(float d,float w){return exp(-d*d/w);}
 void main(){
 vec3 n=normalize(norm);
 vec3 r=reflect(vec3(0.,0.,-1.),n);
 float y=r.y+.36*r.x-.14*r.z;
 float l=.075+.38*smoothstep(-.18,.91,y)+.17*n.y;
 l+=.9*strip(y-.65,.043)+.51*strip(y+.73,.013)+.25*strip(y+.43,.002);
 l+=.94*strip(r.x+.65*r.y+.86,.01)+.55*strip(r.x-.69,.001);
 l*=.38+.62*smoothstep(-.6,.4,-r.x+.5*r.z);
 float rim=pow(1.-abs(n.z),3.);
 vec3 metal=vec3(.94,.96,1.)*l+vec3(.27,.23,.2)*rim;
 float warm=strip(r.x+r.y*.7-.94,.085)+.48*strip(y+.96,.065);
 metal+=vec3(1.,.305,.08)*warm;
 vec3 copper=vec3(1.,.265,.035)*(.83+l*.48)+vec3(.2,.34,.16)*l*l;
 vec3 color=mix(metal,copper,paint.x)*paint.y*paint.z;
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
 gl_FragColor=vec4(color+(grain-.5)*.042,1.);
 }`,
  });
  // Sweep a filleted rectangular section around a trefoil, keeping the laminations parallel.

  const vertices = N * 11 * 20;
  const pos = new Float32Array(vertices * 3),
    norm = new Float32Array(vertices * 3),
    finish = new Float32Array(vertices * 3),
    offset = new Float32Array(vertices * 3),
    idx = new Uint16Array(vertices * 6);
  let cursor = 0,
    deadline = performance.now() + 5;

  for (let layer = -5; layer <= 5; layer++) {
    const h = layer * 0.118,
      base = cursor / 3,
      sides = 20;
    for (let i = 0; i < N; i++) {
      if (typeof document !== 'undefined' && performance.now() > deadline) {
        await new Promise((resolve) => requestAnimationFrame(resolve));

        deadline = performance.now() + 5;
      }
      const p = points[i],
        t = (i * PI * 2) / N;
      const dir = spine(t + 0.001)
        .sub(spine(t - 0.001))
        .normalize();
      const a = new V(-dir.y, dir.x, 0).normalize(),
        b = dir.clone().cross(a);
      const twist = 0.48 * sin(3 * t + 0.4) + 0.35;
      a.applyAxisAngle(dir, twist);
      b.applyAxisAngle(dir, twist);
      for (let k = 0; k < sides; k++) {
        const corner = Math.floor(k / 5),
          angle = ((corner + (k % 5) / 4) * PI) / 2;
        const x = corner === 0 || corner === 3 ? 1 : -1,
          z = corner < 2 ? 1 : -1;
        const pt = p
          .clone()
          .addScaledVector(a, x * 0.515 + 0.029 * cos(angle))
          .addScaledVector(b, h + z * 0.021 + 0.029 * sin(angle));
        const n = a.clone().multiplyScalar(cos(angle)).addScaledVector(b, sin(angle));
        pt.toArray(pos, cursor);
        n.toArray(norm, cursor);
        b.clone().multiplyScalar(h).toArray(offset, cursor);
        let ao = 1;
        for (let j = 0; j < N; j += 3) {
          const q = points[j],
            d = q.distanceTo(pt);
          if (d < 3.4 && q.z > pt.z + 0.6 && Math.min(Math.abs(j - i), N - Math.abs(j - i)) > 17)
            ao = Math.min(ao, 0.29 + 0.71 * MathUtils.smoothstep(d, 1.1, 3.4));
        }
        finish.set(
          [layer === 1 || layer === 0 ? 1 : 0, ao, layer * z === 5 ? 1 : 1 - 0.72 * Math.abs(sin(angle))],
          cursor
        );
        const v = base + i * sides,
          w = base + ((i + 1) % N) * sides,
          next = (k + 1) % sides;
        idx.set([v + k, v + next, w + k, v + next, w + next, w + k], cursor * 2);
        cursor += 3;
      }
    }
  }
  const geo = new BufferGeometry();
  for (const [name, data] of Object.entries({ position: pos, normal: norm, offset, finish }))
    geo.setAttribute(name, new BufferAttribute(data, 3));
  geo.setIndex(new BufferAttribute(idx, 1));
  group.add(new Mesh(geo, material));

  return {
    draw({ side, scroll, x, y, time, live }) {
      if (canvas.width !== side) renderer.setSize(side, side, false);
      spread.value = scroll * scroll * 2.8;
      group.rotation.set(
        0.17 + y + (live ? 0.09 * sin(time * 0.00062) : 0) + scroll * 0.75,
        -0.24 + x + (live ? 0.14 * sin(time * 0.00042) : 0),
        -0.32 + scroll * 0.42
      );
      group.position.y = 0.21 + (live ? 0.055 * sin(time * 0.001) : 0);
      renderer.render(scene, camera);
    },
    dispose() {
      geo.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}

// Use the same scene on the main thread on browsers without OffscreenCanvas.
if (typeof document === 'undefined') {
  let scene;
  self.onmessage = async ({ data }) => {
    try {
      if (data.canvas) {
        data.canvas.addEventListener('webglcontextlost', () => self.postMessage('lost'));
        scene = await createScene(data.canvas);
      }
      scene.draw(data);
      self.postMessage('painted');
    } catch {
      self.postMessage('lost');
    }
  };
}
