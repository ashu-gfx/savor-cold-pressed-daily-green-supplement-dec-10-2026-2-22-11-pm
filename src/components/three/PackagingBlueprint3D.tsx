import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  createAfterDrawScheduler,
  createStudioRenderer,
  detectSoftwareWebGL,
  disposeObject3D,
  setupStudioEnvironment,
  setupThreePointStudioLights,
} from '../../three/webglUtils';

export type PackagingViewMode = 'flat' | 'exploded' | 'folded';

interface PackagingBlueprint3DProps {
  externalMode?: PackagingViewMode;
}

export default function PackagingBlueprint3D({ externalMode }: PackagingBlueprint3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<PackagingViewMode>(externalMode ?? 'flat');
  const modeRef = useRef<PackagingViewMode>(mode);
  const triggerRenderRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (externalMode) {
      setMode(externalMode);
    }
  }, [externalMode]);

  useEffect(() => {
    modeRef.current = mode;
    triggerRenderRef.current();
  }, [mode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const renderer = createStudioRenderer(container, isSoftwareGl);

    const scene = new THREE.Scene();
    const envTex = setupStudioEnvironment(renderer, scene);
    setupThreePointStudioLights(scene, isSoftwareGl);

    const camera = new THREE.PerspectiveCamera(
      30,
      Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1),
      0.1,
      50,
    );
    camera.position.set(0, 0.12, 6.25);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;

    const root = new THREE.Group();
    scene.add(root);

    const panelThickness = 0.02;
    const panelW = 0.66;
    const panelH = 1.66;

    // Clean pale silver-white FSC paperboard materials matching the reference die-cut
    const paperMat = new THREE.MeshStandardMaterial({
      color: 0xeaebed,
      roughness: 0.72,
      metalness: 0.04,
    });
    const creasePanelMat = new THREE.MeshStandardMaterial({
      color: 0xe3e5e7,
      roughness: 0.76,
      metalness: 0.04,
    });
    const flapMat = new THREE.MeshStandardMaterial({
      color: 0xe7e8ea,
      roughness: 0.74,
      metalness: 0.04,
    });
    const creaseLineMat = new THREE.LineBasicMaterial({
      color: 0xc2c5c8,
      transparent: true,
      opacity: 0.65,
    });
    const liningMat = new THREE.MeshPhysicalMaterial({
      color: 0xd9e0df,
      roughness: 0.22,
      metalness: 0.28,
      clearcoat: 0.85,
      clearcoatRoughness: 0.15,
      transparent: true,
      opacity: 0.0,
    });
    const capMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4f5f6,
      roughness: 0.26,
      metalness: 0.04,
      clearcoat: 0.6,
    });

    const addCreaseOutline = (mesh: THREE.Mesh) => {
      const edges = new THREE.EdgesGeometry(mesh.geometry, 20);
      const line = new THREE.LineSegments(edges, creaseLineMat);
      mesh.add(line);
    };

    // Build die-cut panels with authentic trapezoidal gable flaps & bottom V-notches
    const makePanel = (
      mat: THREE.Material,
      hasTopSpout = false,
      topFlapHeight = 0.52,
      bottomFlapHeight = 0.24,
    ) => {
      const pGroup = new THREE.Group();
      const mainMesh = new THREE.Mesh(
        new THREE.BoxGeometry(panelW - 0.012, panelH, panelThickness),
        mat,
      );
      mainMesh.castShadow = !isSoftwareGl;
      addCreaseOutline(mainMesh);
      pGroup.add(mainMesh);

      // Top gable hinge
      const topHinge = new THREE.Group();
      topHinge.position.set(0, panelH / 2, 0);

      const topShape = new THREE.Shape();
      const tw = (panelW - 0.016) / 2;
      const topNarrow = hasTopSpout ? tw * 0.92 : tw * 0.84;
      topShape.moveTo(-tw, 0);
      topShape.lineTo(tw, 0);
      topShape.lineTo(topNarrow, topFlapHeight);
      topShape.lineTo(-topNarrow, topFlapHeight);
      topShape.closePath();

      const topGeo = new THREE.ExtrudeGeometry(topShape, {
        depth: panelThickness,
        bevelEnabled: false,
      });
      topGeo.translate(0, 0.008, -panelThickness / 2);
      const topFlap = new THREE.Mesh(topGeo, flapMat);
      addCreaseOutline(topFlap);
      topHinge.add(topFlap);

      // Seal tab
      const sealTab = new THREE.Mesh(
        new THREE.BoxGeometry(topNarrow * 1.9, 0.13, panelThickness * 0.85),
        paperMat,
      );
      sealTab.position.y = topFlapHeight + 0.072;
      addCreaseOutline(sealTab);
      topHinge.add(sealTab);

      let capAssembly: THREE.Group | null = null;
      if (hasTopSpout) {
        capAssembly = new THREE.Group();
        capAssembly.position.set(0, topFlapHeight * 0.52, 0.026);

        // Cut-out spout ring
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.135, 0.024, 14, 32),
          capMat,
        );
        capAssembly.add(ring);

        // Inner circular aperture
        const holeMesh = new THREE.Mesh(
          new THREE.CircleGeometry(0.118, 28),
          new THREE.MeshStandardMaterial({ color: 0xcfd2d5, roughness: 0.5 }),
        );
        holeMesh.position.z = -0.004;
        capAssembly.add(holeMesh);

        // Open hinged tall-oil cap sticking above top edge in flat/exploded mode, closing onto outside spout in folded mode
        const capLidGroup = new THREE.Group();
        capLidGroup.position.set(0, 0.19, 0.02);
        const capLid = new THREE.Mesh(
          new THREE.CylinderGeometry(0.142, 0.142, 0.048, 28),
          capMat,
        );
        capLid.rotation.x = Math.PI / 2;
        capLid.position.set(0, 0.19, 0);
        capLidGroup.add(capLid);

        const strap = new THREE.Mesh(
          new THREE.BoxGeometry(0.05, 0.22, 0.014),
          capMat,
        );
        strap.position.set(0, 0.06, -0.012);
        capLidGroup.add(strap);

        capAssembly.add(capLidGroup);
        capAssembly.userData.capLidGroup = capLidGroup;

        topHinge.add(capAssembly);
      }

      pGroup.add(topHinge);

      // Bottom trapezoidal fold flap
      const botHinge = new THREE.Group();
      botHinge.position.set(0, -panelH / 2, 0);
      const botShape = new THREE.Shape();
      botShape.moveTo(-tw, 0);
      botShape.lineTo(tw, 0);
      botShape.lineTo(tw * 0.78, -bottomFlapHeight);
      botShape.lineTo(-tw * 0.78, -bottomFlapHeight);
      botShape.closePath();

      const botGeo = new THREE.ExtrudeGeometry(botShape, {
        depth: panelThickness,
        bevelEnabled: false,
      });
      botGeo.translate(0, -0.008, -panelThickness / 2);
      const botFlap = new THREE.Mesh(botGeo, flapMat);
      addCreaseOutline(botFlap);
      botHinge.add(botFlap);
      pGroup.add(botHinge);

      return { pGroup, topHinge, botHinge, capAssembly };
    };

    const centerPanel = makePanel(paperMat, false);
    centerPanel.pGroup.position.set(-panelW * 0.5, 0, 0);
    root.add(centerPanel.pGroup);

    const leftHinge = new THREE.Group();
    leftHinge.position.set(-panelW / 2, 0, 0);
    centerPanel.pGroup.add(leftHinge);
    const leftPanel = makePanel(creasePanelMat, false);
    leftPanel.pGroup.position.set(-panelW / 2, 0, 0);
    leftHinge.add(leftPanel.pGroup);

    const rightHinge = new THREE.Group();
    rightHinge.position.set(panelW / 2, 0, 0);
    centerPanel.pGroup.add(rightHinge);
    const rightPanel = makePanel(paperMat, true);
    rightPanel.pGroup.position.set(panelW / 2, 0, 0);
    rightHinge.add(rightPanel.pGroup);

    const backHinge = new THREE.Group();
    backHinge.position.set(panelW / 2, 0, 0);
    rightPanel.pGroup.add(backHinge);
    const backPanel = makePanel(creasePanelMat, false);
    backPanel.pGroup.position.set(panelW / 2, 0, 0);
    backHinge.add(backPanel.pGroup);

    // Subtle side glue tab on far-left edge hinged cleanly inward when folded
    const glueHinge = new THREE.Group();
    glueHinge.position.set(-panelW / 2, 0, 0);
    const glueTab = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, panelH * 0.96, panelThickness * 0.8),
      flapMat,
    );
    glueTab.position.set(-0.075, 0, 0);
    addCreaseOutline(glueTab);
    glueHinge.add(glueTab);
    leftPanel.pGroup.add(glueHinge);

    // Protective Inner Barrier Lining Layer (visible in Exploded Layers mode)
    const liningSheet = new THREE.Mesh(
      new THREE.BoxGeometry(panelW * 3.88, panelH * 0.96, 0.012),
      liningMat,
    );
    liningSheet.position.set(0, 0, -0.025);
    root.add(liningSheet);

    root.rotation.set(0.06, -0.14, 0.03);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let animating = true;
    let renderBusy = false;
    let renderDirty = false;
    const afterDraw = createAfterDrawScheduler(renderer, (id) => {
      frameId = id;
    });

    let foldAngle = 0;
    let gableAngle = 0;
    let capCloseAngle = 0;
    let liningOffsetZ = -0.025;
    let liningOpacity = 0.0;
    let capOffsetZ = 0.026;
    let rootRotY = -0.14;
    let rootPosX = 0;
    let rootPosZ = 0;

    const stepAnimation = (delta: number, elapsed: number) => {
      const m = modeRef.current;
      const targetFold = m === 'folded' ? Math.PI / 2 : 0;
      const targetGable = m === 'folded' ? 0.54 : 0;
      const targetCapClose = m === 'folded' ? Math.PI : 0;
      const targetLiningZ = m === 'exploded' ? -0.68 : -0.025;
      const targetLiningOp = m === 'exploded' ? 0.85 : 0.0;
      const targetCapZ = m === 'exploded' ? 0.62 : 0.026;
      const targetRootRotY =
        m === 'folded' ? -0.68 + Math.sin(elapsed * 0.5) * 0.16 : m === 'exploded' ? -0.38 : -0.12;
      const targetRootPosX = m === 'folded' ? 0.28 : 0;
      const targetRootPosZ = m === 'folded' ? 0.34 : 0;

      foldAngle = THREE.MathUtils.damp(foldAngle, targetFold, 5.5, delta);
      gableAngle = THREE.MathUtils.damp(gableAngle, targetGable, 5.5, delta);
      capCloseAngle = THREE.MathUtils.damp(capCloseAngle, targetCapClose, 5.5, delta);
      liningOffsetZ = THREE.MathUtils.damp(liningOffsetZ, targetLiningZ, 5.5, delta);
      liningOpacity = THREE.MathUtils.damp(liningOpacity, targetLiningOp, 5.5, delta);
      capOffsetZ = THREE.MathUtils.damp(capOffsetZ, targetCapZ, 5.5, delta);
      rootRotY = THREE.MathUtils.damp(rootRotY, targetRootRotY, 4.5, delta);
      rootPosX = THREE.MathUtils.damp(rootPosX, targetRootPosX, 4.5, delta);
      rootPosZ = THREE.MathUtils.damp(rootPosZ, targetRootPosZ, 4.5, delta);

      // Fold backward (-Z) so the +Z printed surface and bio-cap always remain on the outside
      leftHinge.rotation.y = -foldAngle;
      rightHinge.rotation.y = foldAngle;
      backHinge.rotation.y = foldAngle;
      glueHinge.rotation.y = -foldAngle;

      // Tilt top gable flaps inward toward carton centerline while keeping exterior facing out
      centerPanel.topHinge.rotation.x = -gableAngle;
      backPanel.topHinge.rotation.x = -gableAngle;
      leftPanel.topHinge.rotation.x = -gableAngle * 0.85;
      rightPanel.topHinge.rotation.x = -gableAngle * 0.85;

      // Fold bottom flaps inward (-Z)
      centerPanel.botHinge.rotation.x = foldAngle;
      leftPanel.botHinge.rotation.x = foldAngle;
      rightPanel.botHinge.rotation.x = foldAngle;
      backPanel.botHinge.rotation.x = foldAngle;

      liningSheet.position.z = liningOffsetZ;
      liningMat.opacity = liningOpacity;
      liningSheet.visible = liningOpacity > 0.02;

      if (rightPanel.capAssembly) {
        rightPanel.capAssembly.position.z = capOffsetZ;
        const capLidGroup = rightPanel.capAssembly.userData.capLidGroup as THREE.Group | undefined;
        if (capLidGroup) {
          // Fold lid forward onto the outside spout collar (+X rotation swings +Y toward +Z outside)
          capLidGroup.rotation.x = capCloseAngle;
        }
      }

      root.rotation.y = rootRotY;
      root.position.x = rootPosX;
      root.position.z = rootPosZ;
      root.position.y = Math.sin(elapsed * 0.9) * 0.02;

      const settled =
        Math.abs(foldAngle - targetFold) < 0.002 &&
        Math.abs(capCloseAngle - targetCapClose) < 0.002 &&
        Math.abs(liningOffsetZ - targetLiningZ) < 0.002 &&
        Math.abs(capOffsetZ - targetCapZ) < 0.002;
      return !settled || m === 'folded';
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const delta = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.getElapsedTime();
        animating = stepAnimation(delta, elapsed);
        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || animating) {
            requestRender();
          }
        };
        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    };

    triggerRenderRef.current = () => {
      animating = true;
      requestRender();
    };

    const onControlChange = () => requestRender();
    controls.addEventListener('change', onControlChange);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const { width, height } = entry.contentRect;
      if (width <= 0 || height <= 0) return;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      requestRender();
    });
    resizeObserver.observe(container);

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      disposeObject3D(root);
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const modes: { id: PackagingViewMode; label: string }[] = [
    { id: 'flat', label: 'Flat Die-Cut' },
    { id: 'exploded', label: 'Exploded Layers' },
    { id: 'folded', label: 'Folded 3D' },
  ];

  return (
    <div className="flex flex-col items-center w-full">
      <div
        ref={mountRef}
        aria-label="Interactive 3D Savor eco-conscious unfolded packaging blueprint"
        className="w-full h-[300px] sm:h-[360px] lg:h-[420px] cursor-grab active:cursor-grabbing select-none"
      />
      <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-[#EBEAE8] p-1">
        {modes.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setMode(item.id)}
            className={`px-3 py-1 text-[10px] font-medium rounded-full transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === item.id
                ? 'bg-[#111111] text-white'
                : 'text-[#5A5D5A] hover:text-[#111111]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
