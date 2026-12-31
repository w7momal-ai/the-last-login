import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type SceneMode =
  | 'title'
  | 'welcome'
  | 'challenge1'
  | 'challenge2'
  | 'challenge3'
  | 'victory'
  | 'gameover';

interface ThreeBackdropProps {
  mode: SceneMode;
}

const BG_HEX = 0x71707b;
const BG_GAMEOVER_HEX = 0x5c5864;

const _tmpColor = new THREE.Color();
const _targetColor = new THREE.Color();
const _dummy = new THREE.Object3D();

function createFloorGridTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#4c4c53';
    ctx.fillRect(0, 0, size, size);

    // Subtle matte tile variation
    ctx.fillStyle = 'rgba(255,255,255,0.018)';
    ctx.fillRect(0, 0, size / 2, size / 2);
    ctx.fillRect(size / 2, size / 2, size / 2, size / 2);

    ctx.strokeStyle = '#6c6c78';
    ctx.lineWidth = 3;
    for (let i = 0; i <= 2; i++) {
      const p = (i * size) / 2;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 10);
  return tex;
}

export function ThreeBackdrop({ mode }: ThreeBackdropProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef<SceneMode>(mode);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      // Fallback safely if WebGL is disabled
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(BG_HEX);
    scene.fog = new THREE.Fog(BG_HEX, 10, 28);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    camera.position.set(0, 2.2, 8.2);
    camera.lookAt(0, 0.9, 0);

    // Warm key + cool hemisphere lighting matching reference palette
    const hemi = new THREE.HemisphereLight(0xcddadc, 0x3b3a44, 1.05);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff4df, 1.25);
    key.position.set(3.5, 7, 5.5);
    if (!isSoftwareGl) {
      key.castShadow = true;
      key.shadow.bias = -0.0005;
      key.shadow.normalBias = 0.02;
      key.shadow.camera.left = -6;
      key.shadow.camera.right = 6;
      key.shadow.camera.top = 6;
      key.shadow.camera.bottom = -6;
    }
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x8cb1b4, 0.8);
    rim.position.set(-4, 3, -4);
    scene.add(rim);

    // 1. Perspective tiled floor (shown on welcome & challenge3)
    const floorTex = createFloorGridTexture();
    floorTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const floorGeo = new THREE.PlaneGeometry(18, 22);
    const floorMat = new THREE.MeshStandardMaterial({
      map: floorTex,
      roughness: 0.92,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.set(0, -1.65, -2.5);
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    // 2. Glowing arched portal (welcome screen background architecture)
    const portalGroup = new THREE.Group();
    portalGroup.position.set(0, -1.65, -5.8);

    const archOuterShape = new THREE.Shape();
    const pw = 1.6;
    const ph = 3.2;
    archOuterShape.moveTo(-pw, 0);
    archOuterShape.lineTo(-pw, ph * 0.6);
    archOuterShape.absarc(0, ph * 0.6, pw, Math.PI, 0, true);
    archOuterShape.lineTo(pw, 0);
    archOuterShape.lineTo(-pw, 0);

    const portalFillGeo = new THREE.ShapeGeometry(archOuterShape, 32);
    const portalFillMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.96,
    });
    const portalFill = new THREE.Mesh(portalFillGeo, portalFillMat);
    portalGroup.add(portalFill);

    const frameShape = new THREE.Shape();
    const fw = pw + 0.22;
    frameShape.moveTo(-fw, 0);
    frameShape.lineTo(-fw, ph * 0.6);
    frameShape.absarc(0, ph * 0.6, fw, Math.PI, 0, true);
    frameShape.lineTo(fw, 0);
    frameShape.lineTo(-fw, 0);
    const hole = new THREE.Path();
    hole.moveTo(-pw, 0);
    hole.lineTo(-pw, ph * 0.6);
    hole.absarc(0, ph * 0.6, pw, Math.PI, 0, true);
    hole.lineTo(pw, 0);
    hole.lineTo(-pw, 0);
    frameShape.holes.push(hole);
    const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
      depth: 0.35,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 2,
    });
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x404048,
      roughness: 0.55,
      metalness: 0.2,
    });
    const frameMesh = new THREE.Mesh(frameGeo, frameMat);
    frameMesh.position.z = -0.18;
    portalGroup.add(frameMesh);

    const portalLightGeo = new THREE.PlaneGeometry(3.2, 5.2);
    const portalLightMat = new THREE.MeshBasicMaterial({
      color: 0xdfe9ea,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    const portalFloorGlow = new THREE.Mesh(portalLightGeo, portalLightMat);
    portalFloorGlow.rotation.x = -Math.PI / 2;
    portalFloorGlow.position.set(0, 0.03, 2.5);
    portalGroup.add(portalFloorGlow);

    scene.add(portalGroup);

    // 3. Dimensional circular platform ring (for Challenge 2 & 3 grounded mood)
    const ringGroup = new THREE.Group();
    ringGroup.position.set(0, -1.62, 1.4);
    const outerRingGeo = new THREE.CylinderGeometry(1.75, 1.82, 0.08, 48);
    const outerRingMat = new THREE.MeshStandardMaterial({
      color: 0x8cb1b4,
      roughness: 0.35,
      metalness: 0.15,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    ringGroup.add(outerRing);

    const innerDiskGeo = new THREE.CylinderGeometry(1.52, 1.52, 0.095, 48);
    const innerDiskMat = new THREE.MeshStandardMaterial({
      color: 0xe8e8e8,
      roughness: 0.5,
      metalness: 0.05,
    });
    const innerDisk = new THREE.Mesh(innerDiskGeo, innerDiskMat);
    ringGroup.add(innerDisk);
    scene.add(ringGroup);

    // 4. Flat dark platform band for Challenge 2 mid-stage
    const c2BandGeo = new THREE.BoxGeometry(16, 1.35, 6);
    const c2BandMat = new THREE.MeshStandardMaterial({
      color: 0x4c4c53,
      roughness: 0.85,
      metalness: 0.05,
    });
    const c2Band = new THREE.Mesh(c2BandGeo, c2BandMat);
    c2Band.position.set(0, -1.65, -0.5);
    scene.add(c2Band);

    // 5. Floating subtle geometric dust particles (InstancedMesh, 48 instances)
    const particleCount = 48;
    const partGeo = new THREE.OctahedronGeometry(0.055, 0);
    const partMat = new THREE.MeshStandardMaterial({
      color: 0x8cb1b4,
      roughness: 0.4,
      metalness: 0.2,
      transparent: true,
      opacity: 0.5,
    });
    const particles = new THREE.InstancedMesh(partGeo, partMat, particleCount);
    particles.frustumCulled = false;

    const pData = Array.from({ length: particleCount }, (_, i) => {
      const seed = (i + 1) * 1.6180339;
      const frac = (v: number) => v - Math.floor(v);
      const isGold = i % 5 === 0;
      _tmpColor.setHex(isGold ? 0xefd574 : i % 2 === 0 ? 0x8cb1b4 : 0xd9dbdc);
      particles.setColorAt(i, _tmpColor);
      return {
        x: (frac(Math.sin(seed * 12.989) * 43758.5) - 0.5) * 9.5,
        y: (frac(Math.sin(seed * 78.233) * 19341.2) - 0.5) * 7.5 + 1.0,
        z: (frac(Math.sin(seed * 37.719) * 28471.7) - 0.5) * 6.0 - 2.0,
        speed: 0.25 + frac(seed * 3.1) * 0.45,
        phase: frac(seed * 9.7) * Math.PI * 2,
        scale: 0.45 + frac(seed * 5.3) * 0.85,
      };
    });
    if (particles.instanceColor) particles.instanceColor.needsUpdate = true;
    scene.add(particles);

    // 6. Soft vertical side wall pillars (subtle depth framing in background)
    const pillarGeo = new THREE.BoxGeometry(0.55, 10, 0.55);
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x5c5b66,
      roughness: 0.8,
      metalness: 0.1,
    });
    const pillarL = new THREE.Mesh(pillarGeo, pillarMat);
    pillarL.position.set(-5.2, 2.0, -7.2);
    const pillarR = new THREE.Mesh(pillarGeo, pillarMat);
    pillarR.position.set(5.2, 2.0, -7.2);
    scene.add(pillarL, pillarR);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const m = modeRef.current;

      // Update visibility & camera smoothly per scene mode
      const showFloor = m === 'welcome' || m === 'challenge3';
      const showPortal = m === 'welcome';
      const showRing = m === 'challenge2' || m === 'challenge3';
      const showC2Band = m === 'challenge2';

      floorMesh.visible = showFloor;
      portalGroup.visible = showPortal;
      ringGroup.visible = showRing;
      c2Band.visible = showC2Band;
      pillarL.visible = m === 'welcome' || m === 'challenge3';
      pillarR.visible = m === 'welcome' || m === 'challenge3';

      _targetColor.setHex(m === 'gameover' ? BG_GAMEOVER_HEX : BG_HEX);
      (scene.background as THREE.Color).lerp(_targetColor, Math.min(dt * 3, 1));
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.copy(scene.background as THREE.Color);
      }

      if (m === 'welcome') {
        floorMesh.position.y = -1.65;
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          Math.sin(t * 0.35) * 0.14,
          2.5,
          dt,
        );
        camera.position.y = THREE.MathUtils.damp(camera.position.y, 1.55, 2.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, 7.6, 2.5, dt);
        camera.lookAt(0, 0.55, -2);
        portalFloorGlow.material.opacity = 0.18 + Math.sin(t * 2.0) * 0.05;
      } else if (m === 'challenge3') {
        floorMesh.position.y = -1.65;
        ringGroup.position.set(0, -1.62, 2.95);
        ringGroup.scale.set(1.02, 1, 0.72);
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          Math.sin(t * 0.3) * 0.08,
          2.5,
          dt,
        );
        camera.position.y = THREE.MathUtils.damp(camera.position.y, 1.85, 2.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, 7.9, 2.5, dt);
        camera.lookAt(0, 0.1, -1.0);
      } else if (m === 'challenge2') {
        ringGroup.position.set(0, -0.94, 0.85);
        ringGroup.scale.set(1.18, 1, 0.78);
        c2Band.position.set(0, -1.66, -0.5);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, 0, 2.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.95, 2.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, 7.2, 2.5, dt);
        camera.lookAt(0, -0.15, 0);
      } else {
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          Math.sin(t * 0.25) * 0.12,
          2.0,
          dt,
        );
        camera.position.y = THREE.MathUtils.damp(camera.position.y, 1.2, 2.0, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, 8.2, 2.0, dt);
        camera.lookAt(0, 0.5, 0);
      }

      // Animate floating ambient motes
      const speedMult = m === 'victory' ? 2.1 : 1.0;
      for (let i = 0; i < particleCount; i++) {
        const p = pData[i];
        const yOff = Math.sin(t * p.speed * speedMult + p.phase) * 0.35;
        const xOff = Math.cos(t * p.speed * 0.6 + p.phase) * 0.16;
        _dummy.position.set(p.x + xOff, p.y + yOff, p.z);
        _dummy.rotation.set(t * 0.4 + p.phase, t * 0.55, 0);
        const s = p.scale * (m === 'victory' ? 1.25 : 0.85);
        _dummy.scale.set(s, s, s);
        _dummy.updateMatrix();
        particles.setMatrixAt(i, _dummy.matrix);
      }
      particles.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      floorGeo.dispose();
      floorMat.dispose();
      floorTex.dispose();
      portalFillGeo.dispose();
      portalFillMat.dispose();
      frameGeo.dispose();
      frameMat.dispose();
      portalLightGeo.dispose();
      portalLightMat.dispose();
      outerRingGeo.dispose();
      outerRingMat.dispose();
      innerDiskGeo.dispose();
      innerDiskMat.dispose();
      c2BandGeo.dispose();
      c2BandMat.dispose();
      partGeo.dispose();
      partMat.dispose();
      pillarGeo.dispose();
      pillarMat.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0"
    />
  );
}
