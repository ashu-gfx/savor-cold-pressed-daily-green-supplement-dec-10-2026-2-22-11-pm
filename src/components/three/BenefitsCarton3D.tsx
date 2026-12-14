import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createSavorCartonModel } from '../../three/savorCartonBuilder';
import {
  createAfterDrawScheduler,
  createStudioRenderer,
  detectSoftwareWebGL,
  disposeObject3D,
  setupStudioEnvironment,
  setupThreePointStudioLights,
} from '../../three/webglUtils';

export default function BenefitsCarton3D() {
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
      32,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.1,
      50,
    );
    camera.position.set(0.15, 0.15, 5.15);

    const pivot = new THREE.Group();
    const { group: carton, updateJuice } = createSavorCartonModel(renderer, {
      withPouringJuice: true,
      capOpen: true,
      isSoftwareGl,
    });

    // Tilted diagonally pointing toward the right so the front Savor label faces the viewer
    // while the golden-orange juice pours from the spout toward the bottom-right
    carton.rotation.set(-0.22, -0.32, -1.32);
    carton.position.set(-0.42, 0.12, 0);
    pivot.add(carton);
    scene.add(pivot);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // X-axis-only drag state (no passive hover, no Y-axis rotation)
    let isDragging = false;
    let lastClientX = 0;
    let targetRotY = 0;

    const canvas = renderer.domElement;
    canvas.style.touchAction = 'pan-y';

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      isDragging = true;
      lastClientX = e.clientX;
      canvas.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastClientX;
      lastClientX = e.clientX;
      targetRotY += dx * 0.0085;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;
      if (canvas.hasPointerCapture?.(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    const afterDraw = createAfterDrawScheduler(renderer, (id) => {
      frameId = id;
    });

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      pivot.rotation.y = THREE.MathUtils.damp(pivot.rotation.y, targetRotY, 8, delta);

      if (updateJuice) {
        updateJuice(elapsed);
      }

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
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      disposeObject3D(pivot);
      envTex.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D Savor carton pouring cold-pressed juice — drag horizontally to rotate"
      className="w-full h-[340px] sm:h-[430px] lg:h-[500px] cursor-grab active:cursor-grabbing select-none"
    />
  );
}
