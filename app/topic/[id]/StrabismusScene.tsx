"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

// A distinct kingdom for pediatric ophthalmology & strabismus: twin watchtowers
// joined by a bridge, each crowned by a giant eye. Both eyes follow a floating
// lantern (the fixation target); every few seconds the right eye drifts out of
// alignment and then snaps back to refixate, like an intermittent exotropia.
export default function StrabismusScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0xdff3c9);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xdff3c9, 38, 80);

    const camera = new THREE.PerspectiveCamera(45, 2, 0.1, 200);

    function resize() {
      const w = canvas!.parentElement?.clientWidth ?? 600;
      const h = Math.round(w * 0.56);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener("resize", resize);

    function cyl(rt: number, rb: number, h: number, seg: number, color: number, x: number, y: number, z: number) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), new THREE.MeshLambertMaterial({ color }));
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      scene.add(m);
      return m;
    }
    function box(w: number, h: number, d: number, color: number, x: number, y: number, z: number, ry = 0) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color }));
      m.position.set(x, y, z);
      m.rotation.y = ry;
      m.castShadow = true;
      m.receiveShadow = true;
      scene.add(m);
      return m;
    }

    const stone = 0xf3efe2;
    const stoneDark = 0xc9c1a8;
    const lime = 0x84cc16;
    const roof = 0x3f7d20;

    // Ground — grassy island
    const ground = new THREE.Mesh(new THREE.CylinderGeometry(14, 12, 1.2, 40), new THREE.MeshLambertMaterial({ color: 0x6fae3a }));
    ground.position.set(0, -0.6, 0);
    ground.receiveShadow = true;
    scene.add(ground);

    // Paved courtyard with a lime inlay ring
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 0.25, 40), new THREE.MeshLambertMaterial({ color: 0xe8e2cc }));
    floor.position.set(0, 0.12, 0);
    floor.receiveShadow = true;
    scene.add(floor);
    const inlay = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.25, 12, 48), new THREE.MeshLambertMaterial({ color: lime }));
    inlay.rotation.x = Math.PI / 2;
    inlay.position.y = 0.26;
    scene.add(inlay);

    // Twin towers (the two eyes of the kingdom), joined by a bridge
    const towerX = 3.2;
    const towerH = 6;
    const eyeY = towerH + 1.6;
    [-towerX, towerX].forEach((x) => {
      cyl(1.35, 1.7, towerH, 24, stone, x, towerH / 2, 0);
      cyl(1.6, 1.6, 0.4, 24, stoneDark, x, towerH + 0.2, 0); // parapet
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        box(0.32, 0.45, 0.32, stoneDark, x + Math.cos(a) * 1.5, towerH + 0.6, Math.sin(a) * 1.5); // crenellations
      }
      // arrow-slit windows
      for (let k = 0; k < 3; k++) box(0.22, 0.75, 0.1, 0x35511f, x, 1.6 + k * 1.5, 1.62);
      // door
      box(0.9, 1.4, 0.12, 0x6b4a2b, x, 0.75, 1.68);
    });
    // Bridge between the towers
    box(towerX * 2 - 2.6, 0.45, 1.3, stoneDark, 0, 4.2, 0);
    box(towerX * 2 - 2.6, 0.35, 0.12, stone, 0, 4.6, 0.6);
    box(towerX * 2 - 2.6, 0.35, 0.12, stone, 0, 4.6, -0.6);

    // Giant eyes atop the towers — sclera sphere with a lime iris and a dark pupil
    function makeEye(x: number) {
      const pivot = new THREE.Object3D();
      pivot.position.set(x, eyeY, 0);
      scene.add(pivot);
      const sclera = new THREE.Mesh(new THREE.SphereGeometry(1.15, 32, 24), new THREE.MeshLambertMaterial({ color: 0xfbfbf6 }));
      sclera.castShadow = true;
      pivot.add(sclera);
      const iris = new THREE.Mesh(new THREE.CircleGeometry(0.55, 32), new THREE.MeshLambertMaterial({ color: 0x65a30d }));
      iris.position.z = 1.13;
      pivot.add(iris);
      const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.26, 24), new THREE.MeshBasicMaterial({ color: 0x0b1405 }));
      pupil.position.z = 1.14;
      pivot.add(pupil);
      const glint = new THREE.Mesh(new THREE.CircleGeometry(0.08, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      glint.position.set(0.14, 0.14, 1.15);
      pivot.add(glint);
      return pivot;
    }
    const leftEye = makeEye(-towerX);
    const rightEye = makeEye(towerX);

    // Floating lantern — the fixation target the eyes follow
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfff3a0 }));
    scene.add(lantern);
    const lanternLight = new THREE.PointLight(0xfff1a8, 1.2, 10);
    lantern.add(lanternLight);

    // Prism-bar pennants around the courtyard
    const ringR = 6;
    const flags: THREE.Mesh[] = [];
    const flagColors = [0x84cc16, 0xfacc15, 0x22c55e, 0xf97316];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const x = Math.cos(a) * ringR;
      const z = Math.sin(a) * ringR;
      cyl(0.08, 0.1, 3, 8, 0x6b4a2b, x, 1.5, z);
      const flag = new THREE.Mesh(
        new THREE.ConeGeometry(0.45, 1.1, 3),
        new THREE.MeshLambertMaterial({ color: flagColors[i % flagColors.length] })
      );
      flag.rotation.z = -Math.PI / 2;
      flag.position.set(x + 0.55, 2.6, z);
      scene.add(flag);
      flags.push(flag);
    }

    // Rounded shrubs and trees
    function tree(x: number, z: number) {
      cyl(0.12, 0.16, 0.8, 6, 0x6b4a2b, x, 0.4, z);
      const c = new THREE.Mesh(new THREE.SphereGeometry(0.8, 12, 10), new THREE.MeshLambertMaterial({ color: roof }));
      c.position.set(x, 1.4, z);
      c.castShadow = true;
      scene.add(c);
    }
    [[-10, -3], [10, 3], [-9, 5], [9, -5], [-4, -10], [5, 10], [-10, 4], [3, -10]].forEach(([x, z]) => tree(x, z));

    // Drifting clouds
    const clouds: THREE.Group[] = [];
    for (let i = 0; i < 4; i++) {
      const g = new THREE.Group();
      for (let j = 0; j < 3; j++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(1.2 + Math.random() * 0.6, 12, 10), new THREE.MeshLambertMaterial({ color: 0xffffff }));
        puff.position.set(j * 1.4, Math.random() * 0.4, Math.random() * 0.6);
        g.add(puff);
      }
      g.position.set(-24 + i * 14, 15 + Math.random() * 4, -14 + Math.random() * 8);
      scene.add(g);
      clouds.push(g);
    }

    // Lighting — bright afternoon
    scene.add(new THREE.AmbientLight(0xeaf7d9, 0.9));
    const sun = new THREE.DirectionalLight(0xfffbe8, 1.3);
    sun.position.set(14, 24, 12);
    sun.castShadow = true;
    scene.add(sun);
    const fill = new THREE.DirectionalLight(0xb9e38a, 0.4);
    fill.position.set(-12, 6, -10);
    scene.add(fill);

    // Orbit
    let isDragging = false, lastX = 0, lastY = 0;
    let theta = 0.35, phi = 0.62, radius = 25;
    let autoRotate = true;
    const target = new THREE.Vector3(0, 4, 0);

    function updateCamera() {
      camera.position.set(
        target.x + radius * Math.sin(phi) * Math.sin(theta),
        target.y + radius * Math.cos(phi),
        target.z + radius * Math.sin(phi) * Math.cos(theta)
      );
      camera.lookAt(target);
    }
    updateCamera();

    const onDown = (e: MouseEvent) => { isDragging = true; autoRotate = false; lastX = e.clientX; lastY = e.clientY; };
    const onUp = () => { isDragging = false; };
    const onMove = (e: MouseEvent) => {
      if (!isDragging) return;
      theta -= (e.clientX - lastX) * 0.01;
      phi = Math.max(0.1, Math.min(Math.PI * 0.48, phi + (e.clientY - lastY) * 0.01));
      lastX = e.clientX; lastY = e.clientY;
      updateCamera();
    };
    const onWheel = (e: WheelEvent) => {
      radius = Math.max(10, Math.min(44, radius + e.deltaY * 0.05));
      updateCamera();
      e.preventDefault();
    };
    canvas.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("mousemove", onMove);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    const tmp = new THREE.Vector3();
    let t = 0;
    let animId: number;
    function animate() {
      animId = requestAnimationFrame(animate);
      t += 0.016;
      if (autoRotate) { theta += 0.003; updateCamera(); }

      // Lantern wanders in front of the towers
      lantern.position.set(Math.sin(t * 0.6) * 5, eyeY + 0.5 + Math.sin(t * 0.9) * 1.6, 7 + Math.cos(t * 0.45) * 2);

      // Both eyes fixate the lantern
      leftEye.lookAt(lantern.position);
      rightEye.lookAt(lantern.position);

      // Intermittent exotropia: in each 7 s cycle the right eye drifts outward
      // (temporally, away from the left tower) for a while, then refixates fast.
      const cycle = t % 7;
      let drift = 0;
      if (cycle > 3.5 && cycle < 5.6) drift = Math.min(1, (cycle - 3.5) / 1.2) * 0.55; // slow drift out
      else if (cycle >= 5.6 && cycle < 5.8) drift = 0.55 * (1 - (cycle - 5.6) / 0.2); // quick refixation
      if (drift > 0) rightEye.rotateOnWorldAxis(tmp.set(0, 1, 0), drift);

      flags.forEach((f, i) => { f.rotation.y = Math.sin(t * 2 + i) * 0.25; });
      clouds.forEach((c) => { c.position.x += 0.01; if (c.position.x > 30) c.position.x = -30; });
      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("mousemove", onMove);
      canvas.removeEventListener("mousedown", onDown);
      canvas.removeEventListener("wheel", onWheel);
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: "100%", display: "block", borderRadius: "16px" }}
    />
  );
}
