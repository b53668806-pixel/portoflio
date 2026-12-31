import * as T from "three";
import { webgl } from "./motion";
let renderer;
export function distort(link) {
  const root = link.querySelector(".picture"),
    img = root.querySelector("img");
  if (!img?.naturalWidth || !webgl) return;
  try {
    renderer ??= new T.WebGLRenderer({ alpha: true });
  } catch {
    return;
  }
  const canvas = renderer.domElement;
  canvas.stop?.();
  renderer.setSize(1280, 800, false);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const map = new T.Texture(img);
  map.needsUpdate = true;
  const mouse = new T.Vector2(0.5, 0.5),
    target = mouse.clone();
  const mat = new T.ShaderMaterial({
    uniforms: {
      map: { value: map },
      mouse: { value: mouse },
      power: { value: 0 },
    },
    vertexShader:
      "varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
    fragmentShader: `varying vec2 v;uniform sampler2D map;uniform vec2 mouse;uniform float power;
 void main(){vec2 d=v-mouse;float r=length(d*vec2(1.6,1.));vec2 uv=v-d*exp(-r*r*17.)*power;gl_FragColor=texture2D(map,uv);}`,
  });
  const geo = new T.PlaneGeometry(2, 2);
  scene.add(new T.Mesh(geo, mat));
  root.append(canvas);
  let id;
  function draw() {
    if (!root.isConnected) return stop();
    mouse.lerp(target, 0.14);
    mat.uniforms.power.value +=
      (Math.min(0.42, 0.08 + mouse.distanceTo(target) * 2) -
        mat.uniforms.power.value) *
      0.18;
    renderer.render(scene, camera);
    id = requestAnimationFrame(draw);
  }
  function move(e) {
    const r = root.getBoundingClientRect();
    target.set(
      (e.clientX - r.left) / r.width,
      1 - (e.clientY - r.top) / r.height,
    );
  }
  function stop() {
    link.removeEventListener("pointerleave", stop);
    canvas.stop = null;
    cancelAnimationFrame(id);
    canvas.remove();
    geo.dispose();
    mat.dispose();
    map.dispose();
    link.removeEventListener("pointermove", move);
    link.removeEventListener("click", stop);
  }
  canvas.stop = stop;
  link.addEventListener("pointermove", move);
  link.addEventListener("pointerleave", stop, { once: true });
  link.addEventListener("click", stop);
  draw();
}
