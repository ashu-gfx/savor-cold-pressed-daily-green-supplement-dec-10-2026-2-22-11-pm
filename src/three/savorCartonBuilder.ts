import * as THREE from 'three';
import { createCartonTextures } from './savorTextures';

export interface SavorCartonHandle {
  group: THREE.Group;
  juiceGroup?: THREE.Group;
  updateJuice?: (elapsed: number) => void;
}

function createRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

export function createSavorCartonModel(
  renderer: THREE.WebGLRenderer,
  options: { withPouringJuice?: boolean; capOpen?: boolean; isSoftwareGl?: boolean } = {},
): SavorCartonHandle {
  const { withPouringJuice = false, capOpen = false, isSoftwareGl = false } = options;
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const textures = createCartonTextures(maxAniso);

  const root = new THREE.Group();

  const frontMat = new THREE.MeshStandardMaterial({
    map: textures.front,
    bumpMap: textures.bump,
    bumpScale: 0.008,
    roughness: 0.78,
    metalness: 0.02,
  });

  const sideMat = new THREE.MeshStandardMaterial({
    map: textures.side,
    bumpMap: textures.bump,
    bumpScale: 0.008,
    roughness: 0.8,
    metalness: 0.02,
  });

  const backMat = new THREE.MeshStandardMaterial({
    map: textures.back,
    bumpMap: textures.bump,
    bumpScale: 0.008,
    roughness: 0.8,
    metalness: 0.02,
  });

  const plainMat = new THREE.MeshStandardMaterial({
    map: textures.plain,
    bumpMap: textures.bump,
    bumpScale: 0.008,
    roughness: 0.76,
    metalness: 0.02,
  });

  const bioPlasticMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f1ea,
    roughness: 0.26,
    metalness: 0.02,
    clearcoat: 0.65,
    clearcoatRoughness: 0.2,
  });

  const innerFoilMat = new THREE.MeshStandardMaterial({
    color: 0xc2bcb0,
    roughness: 0.35,
    metalness: 0.55,
  });

  // 1. Primary Body (0.96w x 1.85h x 0.92d)
  const bodyW = 0.96;
  const bodyH = 1.85;
  const bodyD = 0.92;

  const bodyGeo = new THREE.BoxGeometry(bodyW, bodyH, bodyD);
  const bodyMaterials = [sideMat, sideMat, plainMat, plainMat, frontMat, backMat];
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMaterials);
  bodyMesh.castShadow = !isSoftwareGl;
  bodyMesh.receiveShadow = !isSoftwareGl;
  root.add(bodyMesh);

  // Corner vertical bevel cylinders
  const cornerGeo = new THREE.CylinderGeometry(0.026, 0.026, bodyH, 8);
  const corners: [number, number][] = [
    [-bodyW / 2 + 0.014, -bodyD / 2 + 0.014],
    [bodyW / 2 - 0.014, -bodyD / 2 + 0.014],
    [-bodyW / 2 + 0.014, bodyD / 2 - 0.014],
    [bodyW / 2 - 0.014, bodyD / 2 - 0.014],
  ];
  for (const [cx, cz] of corners) {
    const cMesh = new THREE.Mesh(cornerGeo, plainMat);
    cMesh.position.set(cx, 0, cz);
    root.add(cMesh);
  }

  // 2. Gable-Top Roof Slopes
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-bodyD / 2, 0);
  gableShape.lineTo(bodyD / 2, 0);
  gableShape.lineTo(0.055, 0.42);
  gableShape.lineTo(-0.055, 0.42);
  gableShape.closePath();

  const gableGeo = new THREE.ExtrudeGeometry(gableShape, {
    depth: bodyW,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  gableGeo.rotateY(Math.PI / 2);
  gableGeo.translate(-bodyW / 2, bodyH / 2 - 0.01, 0);
  const gableMesh = new THREE.Mesh(gableGeo, plainMat);
  gableMesh.castShadow = !isSoftwareGl;
  root.add(gableMesh);

  // 3. Top Fin Heat-Seal Ridge
  const finShape = createRoundedRectShape(bodyW + 0.02, 0.14, 0.015);
  const finGeo = new THREE.ExtrudeGeometry(finShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  finGeo.translate(0, bodyH / 2 + 0.45, -0.018);
  const finMesh = new THREE.Mesh(finGeo, plainMat);
  root.add(finMesh);

  // 4. Side Gusset Folded Ears
  const earGeo = new THREE.ConeGeometry(0.11, 0.24, 3);
  earGeo.rotateZ(Math.PI / 2);
  const leftEar = new THREE.Mesh(earGeo, plainMat);
  leftEar.position.set(-bodyW / 2 - 0.02, bodyH / 2 + 0.16, 0);
  leftEar.rotation.x = Math.PI / 6;
  root.add(leftEar);

  const rightEar = new THREE.Mesh(earGeo, plainMat);
  rightEar.position.set(bodyW / 2 + 0.02, bodyH / 2 + 0.16, 0);
  rightEar.rotation.z = Math.PI;
  rightEar.rotation.x = Math.PI / 6;
  root.add(rightEar);

  // 5. Spout Collar & Bio-Based Cap (centered near top-front slope)
  const spoutGroup = new THREE.Group();
  spoutGroup.position.set(0.0, bodyH / 2 + 0.21, 0.26);
  spoutGroup.rotation.x = Math.PI * 0.24;

  const collarMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.165, 0.18, 0.08, 28),
    bioPlasticMat,
  );
  spoutGroup.add(collarMesh);

  const innerRingMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.115, 0.115, 0.095, 24, 1, true),
    innerFoilMat,
  );
  innerRingMesh.position.y = 0.02;
  spoutGroup.add(innerRingMesh);

  if (!capOpen) {
    const capBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.175, 0.175, 0.11, 28),
      bioPlasticMat,
    );
    capBody.position.y = 0.075;
    spoutGroup.add(capBody);

    const ribGeo = new THREE.BoxGeometry(0.014, 0.095, 0.018);
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const rib = new THREE.Mesh(ribGeo, bioPlasticMat);
      rib.position.set(Math.cos(angle) * 0.172, 0.075, Math.sin(angle) * 0.172);
      rib.rotation.y = -angle;
      spoutGroup.add(rib);
    }
  } else {
    const cavity = new THREE.Mesh(
      new THREE.CylinderGeometry(0.115, 0.115, 0.06, 24),
      new THREE.MeshStandardMaterial({ color: 0xc27a0d, roughness: 0.25, metalness: 0.05 }),
    );
    cavity.position.y = 0.02;
    spoutGroup.add(cavity);
  }

  root.add(spoutGroup);

  // 6. Optional Animated Pouring Golden-Orange Juice Stream (pouring out along local +Y/+Z arc)
  let juiceGroup: THREE.Group | undefined;
  let updateJuice: ((elapsed: number) => void) | undefined;

  if (withPouringJuice) {
    juiceGroup = new THREE.Group();
    const spoutOrigin = new THREE.Vector3(0.0, bodyH / 2 + 0.24, 0.28);

    // Curve designed so when carton is tilted toward the right (rotation.z ~ -1.32),
    // the juice arcs gracefully outward to the right and cascades downward!
    const streamCurve = new THREE.CatmullRomCurve3([
      spoutOrigin.clone(),
      new THREE.Vector3(0.14, bodyH / 2 + 0.44, 0.44),
      new THREE.Vector3(0.56, bodyH / 2 + 0.56, 0.56),
      new THREE.Vector3(1.12, bodyH / 2 + 0.44, 0.58),
      new THREE.Vector3(1.66, bodyH / 2 + 0.16, 0.52),
    ]);

    const streamGeo = new THREE.TubeGeometry(streamCurve, 48, 0.098, 18, false);

    // Organic ribbon/splash shaping along the stream
    const pos = streamGeo.attributes.position;
    const v = new THREE.Vector3();
    const centerPt = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const t = Math.min(1, Math.floor(i / 19) / 48);
      streamCurve.getPointAt(t, centerPt);
      v.fromBufferAttribute(pos, i).sub(centerPt);
      const flare =
        0.82 +
        Math.sin(t * Math.PI * 3.0) * 0.22 +
        (t > 0.72 ? (t - 0.72) * 1.95 : 0);
      v.multiplyScalar(flare).add(centerPt);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    streamGeo.computeVertexNormals();

    const juiceMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#E8991A'),
      emissive: new THREE.Color('#783E04'),
      emissiveIntensity: 0.18,
      roughness: 0.12,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      transmission: isSoftwareGl ? 0 : 0.42,
      thickness: 0.85,
      ior: 1.36,
      transparent: true,
      opacity: isSoftwareGl ? 0.94 : 0.97,
    });

    const juiceUniforms = { uTime: { value: 0 } };
    juiceMaterial.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = juiceUniforms.uTime;
      shader.vertexShader = `uniform float uTime;\n` + shader.vertexShader;
      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        float wave = sin(transformed.x * 8.0 + transformed.y * 9.0 - uTime * 8.0) * 0.018;
        transformed += normal * wave;
        `,
      );
    };

    const streamMesh = new THREE.Mesh(streamGeo, juiceMaterial);
    juiceGroup.add(streamMesh);

    const dropCount = 30;
    const dropGeo = new THREE.SphereGeometry(0.036, 12, 12);
    const dropInstanced = new THREE.InstancedMesh(dropGeo, juiceMaterial, dropCount);
    dropInstanced.frustumCulled = false;

    const dummy = new THREE.Object3D();
    const dropData = Array.from({ length: dropCount }, (_, idx) => ({
      tOffset: idx / dropCount,
      speed: 0.44 + (idx % 5) * 0.08,
      radial: 0.05 + (idx % 7) * 0.036,
      angle: (idx * 2.39996) % (Math.PI * 2),
      scale: 0.45 + (idx % 4) * 0.3,
    }));

    const tmpPt = new THREE.Vector3();
    updateJuice = (elapsed: number) => {
      juiceUniforms.uTime.value = elapsed;
      for (let i = 0; i < dropCount; i++) {
        const d = dropData[i];
        const t = (d.tOffset + elapsed * d.speed) % 1;
        streamCurve.getPointAt(t, tmpPt);
        const spread = d.radial * (0.35 + t * 2.35);
        dummy.position.set(
          tmpPt.x + Math.cos(d.angle + elapsed * 1.3) * spread * 0.85,
          tmpPt.y + Math.sin(d.angle * 1.6 + elapsed) * spread * 0.85,
          tmpPt.z + Math.sin(d.angle + elapsed * 1.1) * spread * 0.7,
        );
        const s = d.scale * Math.sin(t * Math.PI);
        dummy.scale.set(s * 1.35, s, s);
        dummy.rotation.set(elapsed + i, elapsed * 0.6, 0);
        dummy.updateMatrix();
        dropInstanced.setMatrixAt(i, dummy.matrix);
      }
      dropInstanced.instanceMatrix.needsUpdate = true;
    };

    updateJuice(0);
    juiceGroup.add(dropInstanced);
    root.add(juiceGroup);
  }

  return { group: root, juiceGroup, updateJuice };
}
