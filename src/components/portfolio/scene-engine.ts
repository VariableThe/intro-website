import * as T from "three";
import { getShot, readPosition } from "./camera-path";

const pink = 0xff529e, cyan = 0x40dded, red = 0xff354f;
const depth = 0.38;

function makeLogo(front: T.Material, bevel: T.Material, trace: T.Material) {
  // Rebuild the public favicon silhouette: the tall slash, circular counter, and fine triangular trace.
  const logo = new T.Group();
  const xy = (x: number, y: number) => new T.Vector2((x - 50) * 0.061, (49 - y) * 0.061);
  const shape = new T.Shape([xy(47,18), xy(52,19), xy(30,78), xy(24,77)]);
  const center = xy(52.5, 58);
  const ring = new T.Shape();
  ring.absarc(center.x, center.y, 0.76, 0, Math.PI * 2, false);
  const hole = new T.Path();
  hole.absarc(center.x, center.y, 0.42, 0, Math.PI * 2, true);
  ring.holes.push(hole);
  for (const s of [shape, ring]) {
    const mesh = new T.Mesh(new T.ExtrudeGeometry(s, {depth, bevelEnabled:true, bevelThickness:0.045, bevelSize:0.049, bevelSegments:3, curveSegments:40}), [front, bevel]);
    mesh.position.z = -depth / 2;
    logo.add(mesh);
  }
  const outline = [xy(50,18), xy(77,78), xy(28,78)];
  for (let i=0; i<2; i++) {
    const a = new T.Vector3(outline[i].x, outline[i].y, 0.01);
    const b = new T.Vector3(outline[i+1].x, outline[i+1].y, 0.01);
    const bar = new T.Mesh(new T.CylinderGeometry(0.022,0.022,a.distanceTo(b),8), trace);
    bar.position.copy(a).add(b).multiplyScalar(0.5);
    bar.quaternion.setFromUnitVectors(new T.Vector3(0,1,0), b.sub(a).normalize());
    logo.add(bar);
  }
  return logo;
}

export function startScene(container: HTMLDivElement) {
  const renderer = new T.WebGLRenderer({ alpha:true, antialias:true, powerPreference:"low-power" });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.39;
  const scene = new T.Scene();
  scene.fog = new T.FogExp2(0x150d20, 0.051);
  const camera = new T.PerspectiveCamera(45, 1, 0.18, 110);
  const key = new T.DirectionalLight(0xffc9e3, 3.1);
  key.position.set(4,7,3);
  const rim = new T.DirectionalLight(0x81f2ff, 2.8);
  rim.position.set(-5,1,-3);
  scene.add(key,rim,new T.HemisphereLight(0xd8ddff,0x633257,2.5));
  const material = (color: number) => new T.MeshStandardMaterial({color, metalness:0.38, roughness:0.32});
  const wire = (color: number, opacity = 0.44) => new T.LineBasicMaterial({color, transparent:true, opacity});
  const logo = makeLogo(material(pink),material(red),material(cyan));
  scene.add(logo);

  const stations = [pink, cyan, red, pink, cyan].map((color, i) => {
    const group = new T.Group();
    group.position.set(i % 2 ? -3.6 : 3.6,0,-12 * (i+1));
    const geom = i === 0 ? new T.IcosahedronGeometry(1.9, 0) : i === 1 ? new T.TorusGeometry(1.36,0.30,14,50)
      : i === 2 ? new T.OctahedronGeometry(2.0,0) : i === 3 ? new T.TorusKnotGeometry(1.1,0.30,64,10)
      : new T.DodecahedronGeometry(1.7,0);
    const sculpture = new T.Mesh(geom, material(color));
    sculpture.add(new T.LineSegments(new T.EdgesGeometry(geom, 15), wire(0xffe8ff,0.38)));
    group.add(sculpture);
    for (let j = 0; j < 2; j++) {
      const orbit = new T.LineLoop(new T.BufferGeometry().setFromPoints(Array.from({length:64},(_,k) => {
        const a = k*Math.PI/32;
        return new T.Vector3((2.5+j*.5)*Math.cos(a),(2.5+j*.5)*Math.sin(a),0);
      })),wire(color,0.52 - j*0.19));
      orbit.rotation.set(0.62+j*0.42,0.35+j*0.3,0.1);
      group.add(orbit);
    }
    scene.add(group);
    return { group, sculpture };
  });

  const seed = (i: number) => {const n = Math.sin(i*127.1 + 19.67)*43758.5453; return n-Math.floor(n);};
  const points = new Float32Array(390*3);
  for(let i=0;i<390;i++) points.set([(seed(i*3)-.5)*34,(seed(i*3+1)-.52)*14,6-seed(i*3+2)*83],i*3);
  const stars = new T.BufferGeometry().setAttribute("position",new T.BufferAttribute(points,3));
  scene.add(new T.Points(stars,new T.PointsMaterial({color:0xe5afd9,size:0.035,opacity:0.63,transparent:true})));

  const track = new T.BufferGeometry();
  const route: T.Vector3[] = [];
  for (let j=0; j<130; j++) route.push(new T.Vector3(Math.sin(j*.17)*2.9,-3.2 + .26*Math.cos(j*.13),5-j*.55));
  track.setFromPoints(route);
  scene.add(new T.Line(track,wire(0xd66bbf,0.39)));

  const root = container.closest("main")!;
  const markers = [...root.querySelectorAll<HTMLElement>("[data-portfolio-chapter]")];
  const mq = matchMedia("(max-width: 780px)");
  let y = window.scrollY, offsets: number[] = [];
  let request = 0, previous = 0, elapsed = 0, lost = false, initialized = false;
  const aim = new T.Vector3(), next = new T.Vector3(), target = new T.Vector3();
  const updateScroll = () => { y = window.scrollY; };
  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.fov = mq.matches ? 49 : 43;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mq.matches ? 1.25 : 1.65));
    renderer.setSize(w,h);
    offsets = markers.map(s => s.getBoundingClientRect().top + window.scrollY);
    for (let i=0; i<stations.length; i++) {
      const s = stations[i].group;
      s.position.x = mq.matches ? (i % 2 ? -.72 : .72) : (i % 2 ? -3.6 : 3.6);
      s.position.y = mq.matches ? 1.1 : 0.02;
      s.scale.setScalar(mq.matches ? 0.75 : 1);
    }
  }
  function render(now: number) {
    if (lost || document.hidden) {request = 0; previous = 0; return;}
    const dt = previous ? Math.min(.065,(now-previous)/1000) : 1/60;
    elapsed += dt; previous = now;
    const chapter = readPosition(y, offsets);
    const [x,cy,z,tx,ty,tz] = getShot(chapter,mq.matches);
    const factor = initialized ? 1-Math.exp(-dt*7) : 1;
    camera.position.lerp(next.set(x,cy,z),factor);
    aim.lerp(target.set(tx,ty,tz),factor);
    camera.lookAt(aim);
    logo.rotation.x = -.12 + Math.sin(elapsed*.65)*.085;
    logo.rotation.y = elapsed*.58 + Math.min(chapter,1)*.68;
    logo.rotation.z = Math.sin(elapsed*.42)*.055;
    for (const {sculpture} of stations) sculpture.rotation.set(elapsed*.21, elapsed*.29, elapsed*.12);
    renderer.render(scene,camera);
    if (!initialized) { initialized = true; container.dataset.sceneState = "ready"; }
    request = requestAnimationFrame(render);
  }

  function visibility() {
    if (document.hidden && request) {cancelAnimationFrame(request);request=0;previous=0;}
    else if (!document.hidden && !lost && !request) request = requestAnimationFrame(render);
  }
  function onLost(e: Event) {e.preventDefault();lost=true;visibility();container.dataset.sceneState = "fallback";}
  function onRestored() {lost=false;initialized=false;resize();visibility();}
  const canvas = renderer.domElement;
  canvas.addEventListener("webglcontextlost",onLost);
  canvas.addEventListener("webglcontextrestored",onRestored);
  container.append(canvas);
  const observer = new ResizeObserver(resize);
  observer.observe(root);
  window.addEventListener("resize",resize,{passive:true});
  window.addEventListener("scroll",updateScroll,{passive:true});
  document.addEventListener("visibilitychange",visibility);
  resize();
  visibility();
  return () => {
    cancelAnimationFrame(request);
    observer.disconnect();
    window.removeEventListener("resize",resize);
    window.removeEventListener("scroll",updateScroll);
    document.removeEventListener("visibilitychange",visibility);
    canvas.removeEventListener("webglcontextlost",onLost);
    canvas.removeEventListener("webglcontextrestored",onRestored);
    const materials = new Set<T.Material>();
    scene.traverse(node => {
      if (node instanceof T.Mesh || node instanceof T.Line || node instanceof T.Points) {
        node.geometry.dispose();
        for (const mat of Array.isArray(node.material) ? node.material : [node.material]) materials.add(mat);
      }
    });
    materials.forEach(mat => mat.dispose());
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  };
}
