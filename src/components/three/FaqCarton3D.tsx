import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createSavorCartonModel } from '../../three/savorCartonBuilder';
import {
  createAfterDrawScheduler,
  createSoftShadowTexture,
  createStudioRenderer,
  detectSoftwareWebGL,
  disposeObject3D,
  setupStudioEnvironment,
  setupThreePointStudioLights,
} from '../../three/webglUtils';

export default function FaqCarton3D() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createStudioRenderer(container, isSoftwareGl);

    const scene = new THREE.Scene();
    const envTex = setupStudioEnvironment(renderer, scene);
    setupThreePointStudioLights(scene, isSoftwareGl);

    const camera = new THREE.PerspectiveCamera(
      34,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.1,
      40,
    );
    camera.position.set(0.15, 0.25, 4.3);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;

    const pivot = new THREE.Group();
    const { group: carton } = createSavorCartonModel(renderer, {
      withPouringJuice: false,
      capOpen: false,
      isSoftwareGl,
    });
    carton.rotation.set(0.12, -0.58, 0.14);
    pivot.add(carton);
    scene.add(pivot);

    // Contact shadow plane directly beneath the floating carton
    const shadowTex = createSoftShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.9, 1.9),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.55,
      }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.28;
    scene.add(shadowPlane);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    const afterDraw = createAfterDrawScheduler(renderer, (id) => {
      frameId = id;
    });

    const tick = () => {
      if (disposed) return;
      const elapsed = clock.getElapsedTime();
      pivot.position.y = Math.sin(elapsed * 1.15) * 0.045;
      pivot.rotation.y = Math.sin(elapsed * 0.4) * 0.12;

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      if (width <= 0 || height <= 0) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    });
    resizeObserver.observe(container);

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      disposeObject3D(pivot);
      shadowTex.dispose();
      (shadowPlane.material as THREE.Material).dispose();
      shadowPlane.geometry.dispose();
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
      aria-label="Interactive 3D Savor 0.5L Carton"
      className="w-full max-w-[300px] h-[280px] sm:h-[310px] cursor-grab active:cursor-grabbing select-none"
    />
  );
}
