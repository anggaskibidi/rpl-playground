import * as THREE from 'three';

export interface PropTracker {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
}

/**
 * Builds the square isometric playground diorama base matching the reference image:
 * - Cream-white outer border curb (#F5EFE6)
 * - Warm sandy-peach central playground floor (#F4DEC4)
 * - Lush low-poly green grass mounds along the back and corner edges (#4D9B46)
 */
export function buildParkDioramaBase(tracker: PropTracker, size = 16): THREE.Group {
  const { trackGeo, trackMat } = tracker;
  const baseGroup = new THREE.Group();

  // Outer cream retaining curb
  const curbGeo = trackGeo(new THREE.BoxGeometry(size + 0.6, 0.55, size + 0.6));
  const curbMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4eee4,
      roughness: 0.7,
      metalness: 0.05,
    })
  );
  const curbMesh = new THREE.Mesh(curbGeo, curbMat);
  curbMesh.position.y = -0.28;
  curbMesh.receiveShadow = true;
  baseGroup.add(curbMesh);

  // Warm sandy-peach central courtyard
  const sandGeo = trackGeo(new THREE.BoxGeometry(size, 0.2, size));
  const sandMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf5dec4,
      roughness: 0.82,
      metalness: 0.02,
    })
  );
  const sandMesh = new THREE.Mesh(sandGeo, sandMat);
  sandMesh.position.y = -0.08;
  sandMesh.receiveShadow = true;
  baseGroup.add(sandMesh);

  // Lush low-poly grass zones along back & left corners (offset on Y to prevent Z-fighting)
  const grassMatMain = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x52a447,
      roughness: 0.78,
      metalness: 0.02,
      flatShading: true,
    })
  );
  const grassMatLight = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x72be44,
      roughness: 0.75,
      metalness: 0.02,
      flatShading: true,
    })
  );

  // Back lawn strip
  const backLawn = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(size - 0.2, 0.12, 4.6)),
    grassMatMain
  );
  backLawn.position.set(0, 0.04, -size / 2 + 2.4);
  backLawn.receiveShadow = true;
  baseGroup.add(backLawn);

  // Left corner lawn patch
  const leftLawn = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.2, 0.12, 7.5)),
    grassMatMain
  );
  leftLawn.position.set(-size / 2 + 2.2, 0.04, -1.2);
  leftLawn.receiveShadow = true;
  baseGroup.add(leftLawn);

  // Front-left corner bush lawn patch
  const frontLeftPatch = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(2.4, 2.7, 0.16, 7)),
    grassMatLight
  );
  frontLeftPatch.position.set(-size / 2 + 2.1, 0.06, size / 2 - 2.1);
  frontLeftPatch.receiveShadow = true;
  baseGroup.add(frontLeftPatch);

  return baseGroup;
}

/**
 * Builds a multi-part low-poly faceted tree with trunk, branches, and 3-5 faceted foliage clusters.
 */
export function buildLowPolyTree(
  tracker: PropTracker,
  foliageColors: [number, number, number],
  scale = 1.0
): THREE.Group {
  const { trackGeo, trackMat } = tracker;
  const tree = new THREE.Group();

  const trunkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x724134,
      roughness: 0.85,
      flatShading: true,
    })
  );

  // Main tapered low-poly trunk
  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.38, 2.2, 6));
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.position.y = 1.1;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  // Left and right Y-branches
  const branchGeo = trackGeo(new THREE.CylinderGeometry(0.1, 0.18, 1.1, 5));
  const branchL = new THREE.Mesh(branchGeo, trunkMat);
  branchL.position.set(-0.35, 1.9, 0.1);
  branchL.rotation.z = Math.PI / 4;
  branchL.castShadow = true;
  tree.add(branchL);

  const branchR = new THREE.Mesh(branchGeo, trunkMat);
  branchR.position.set(0.35, 2.0, -0.1);
  branchR.rotation.z = -Math.PI / 4.5;
  branchR.castShadow = true;
  tree.add(branchR);

  // Faceted low-poly foliage clusters (Icosahedron detail 0)
  const canopyGeoMain = trackGeo(new THREE.IcosahedronGeometry(1.15, 0));
  const canopyGeoSub = trackGeo(new THREE.IcosahedronGeometry(0.85, 0));
  const canopyGeoTop = trackGeo(new THREE.IcosahedronGeometry(0.72, 0));

  const matA = trackMat(
    new THREE.MeshStandardMaterial({
      color: foliageColors[0],
      roughness: 0.65,
      flatShading: true,
    })
  );
  const matB = trackMat(
    new THREE.MeshStandardMaterial({
      color: foliageColors[1],
      roughness: 0.65,
      flatShading: true,
    })
  );
  const matC = trackMat(
    new THREE.MeshStandardMaterial({
      color: foliageColors[2],
      roughness: 0.65,
      flatShading: true,
    })
  );

  const mainCluster = new THREE.Mesh(canopyGeoMain, matA);
  mainCluster.position.set(0, 2.75, 0);
  mainCluster.castShadow = true;
  mainCluster.receiveShadow = true;
  tree.add(mainCluster);

  const leftCluster = new THREE.Mesh(canopyGeoSub, matB);
  leftCluster.position.set(-0.82, 2.45, 0.25);
  leftCluster.rotation.set(0.4, 0.6, 0.2);
  leftCluster.castShadow = true;
  tree.add(leftCluster);

  const rightCluster = new THREE.Mesh(canopyGeoSub, matC);
  rightCluster.position.set(0.85, 2.55, -0.18);
  rightCluster.rotation.set(-0.3, 0.4, -0.2);
  rightCluster.castShadow = true;
  tree.add(rightCluster);

  const topCluster = new THREE.Mesh(canopyGeoTop, matB);
  topCluster.position.set(0.1, 3.55, 0.1);
  topCluster.rotation.set(0.2, -0.5, 0.3);
  topCluster.castShadow = true;
  tree.add(topCluster);

  tree.scale.setScalar(scale);
  return tree;
}

/**
 * Builds a low-poly shrub/bush with optional colorful flowers.
 */
export function buildLowPolyBush(
  tracker: PropTracker,
  bushColor = 0x68b643,
  flowerColor?: number,
  scale = 1.0
): THREE.Group {
  const { trackGeo, trackMat } = tracker;
  const group = new THREE.Group();

  const bushMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: bushColor,
      roughness: 0.72,
      flatShading: true,
    })
  );

  const mainBlob = new THREE.Mesh(
    trackGeo(new THREE.DodecahedronGeometry(0.65, 0)),
    bushMat
  );
  mainBlob.position.set(0, 0.45, 0);
  mainBlob.scale.set(1.1, 0.85, 1.0);
  mainBlob.castShadow = true;
  mainBlob.receiveShadow = true;
  group.add(mainBlob);

  const sideBlob = new THREE.Mesh(
    trackGeo(new THREE.DodecahedronGeometry(0.48, 0)),
    bushMat
  );
  sideBlob.position.set(0.48, 0.35, 0.15);
  sideBlob.castShadow = true;
  group.add(sideBlob);

  if (flowerColor !== undefined) {
    const flowerMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: flowerColor,
        roughness: 0.4,
        flatShading: true,
      })
    );
    const flowerGeo = trackGeo(new THREE.OctahedronGeometry(0.14, 0));
    const positions: [number, number, number][] = [
      [-0.2, 0.82, 0.25],
      [0.25, 0.76, 0.38],
      [0.52, 0.65, 0.22],
    ];
    positions.forEach(([fx, fy, fz]) => {
      const f = new THREE.Mesh(flowerGeo, flowerMat);
      f.position.set(fx, fy, fz);
      group.add(f);
    });
  }

  group.scale.setScalar(scale);
  return group;
}

/**
 * Builds a slatted wooden park bench matching the illustration.
 */
export function buildParkBench(tracker: PropTracker, scale = 1.0): THREE.Group {
  const { trackGeo, trackMat } = tracker;
  const bench = new THREE.Group();

  const woodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xa45c3d,
      roughness: 0.7,
      metalness: 0.08,
    })
  );
  const legMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b2d27,
      roughness: 0.6,
      metalness: 0.4,
    })
  );

  // Seat planks
  const plankGeo = trackGeo(new THREE.BoxGeometry(2.1, 0.08, 0.22));
  const seat1 = new THREE.Mesh(plankGeo, woodMat);
  seat1.position.set(0, 0.42, 0.12);
  seat1.castShadow = true;
  bench.add(seat1);

  const seat2 = new THREE.Mesh(plankGeo, woodMat);
  seat2.position.set(0, 0.42, -0.12);
  seat2.castShadow = true;
  bench.add(seat2);

  // Backrest planks
  const back1 = new THREE.Mesh(plankGeo, woodMat);
  back1.position.set(0, 0.72, -0.25);
  back1.rotation.x = 0.15;
  back1.castShadow = true;
  bench.add(back1);

  const back2 = new THREE.Mesh(plankGeo, woodMat);
  back2.position.set(0, 0.96, -0.29);
  back2.rotation.x = 0.15;
  back2.castShadow = true;
  bench.add(back2);

  // Legs
  const legGeo = trackGeo(new THREE.BoxGeometry(0.12, 0.42, 0.52));
  const legL = new THREE.Mesh(legGeo, legMat);
  legL.position.set(-0.82, 0.21, 0);
  legL.castShadow = true;
  bench.add(legL);

  const legR = new THREE.Mesh(legGeo, legMat);
  legR.position.set(0.82, 0.21, 0);
  legR.castShadow = true;
  bench.add(legR);

  bench.scale.setScalar(scale);
  return bench;
}

/**
 * Builds a curved playground slide trough with side safety rails.
 */
export function buildCurvedSlide(
  tracker: PropTracker,
  slideColor: number,
  startHeight = 1.65,
  runLength = 2.4,
  width = 0.75
): THREE.Group {
  const { trackGeo, trackMat } = tracker;
  const slideGroup = new THREE.Group();

  const slideMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: slideColor,
      roughness: 0.3,
      metalness: 0.08,
    })
  );

  // Construct curved slide bed using segmented sloped planks along an S-curve
  const segments = 10;
  for (let i = 0; i < segments; i++) {
    const t0 = i / segments;
    const t1 = (i + 1) / segments;
    const z0 = t0 * runLength;
    const z1 = t1 * runLength;

    // Smooth ease-in-out height curve
    const ease0 = 1 - (3 * t0 * t0 - 2 * t0 * t0 * t0);
    const ease1 = 1 - (3 * t1 * t1 - 2 * t1 * t1 * t1);
    const y0 = 0.12 + ease0 * (startHeight - 0.12);
    const y1 = 0.12 + ease1 * (startHeight - 0.12);

    const dy = y1 - y0;
    const dz = z1 - z0;
    const segLen = Math.hypot(dy, dz) + 0.04;
    const angle = -Math.atan2(dy, dz);

    const segGroup = new THREE.Group();
    segGroup.position.set(0, (y0 + y1) / 2, (z0 + z1) / 2);
    segGroup.rotation.x = angle;

    const bed = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(width, 0.07, segLen)),
      slideMat
    );
    bed.castShadow = true;
    bed.receiveShadow = true;
    segGroup.add(bed);

    const railGeo = trackGeo(new THREE.BoxGeometry(0.1, 0.24, segLen));
    const railL = new THREE.Mesh(railGeo, slideMat);
    railL.position.set(-width / 2 + 0.05, 0.1, 0);
    railL.castShadow = true;
    segGroup.add(railL);

    const railR = new THREE.Mesh(railGeo, slideMat);
    railR.position.set(width / 2 - 0.05, 0.1, 0);
    railR.castShadow = true;
    segGroup.add(railR);

    slideGroup.add(segGroup);
  }

  return slideGroup;
}

/**
 * Builds a stylized low-poly student character in colorful playground attire.
 */
export function buildLowPolyStudent(
  tracker: PropTracker,
  shirtColor: number,
  shortsColor: number,
  hairColor = 0x3b261e
): THREE.Group {
  const { trackGeo, trackMat } = tracker;
  const fig = new THREE.Group();

  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf4c29f, roughness: 0.65 })
  );
  const shirtMat = trackMat(
    new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.6 })
  );
  const shortsMat = trackMat(
    new THREE.MeshStandardMaterial({ color: shortsColor, roughness: 0.7 })
  );
  const hairMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: hairColor,
      roughness: 0.8,
      flatShading: true,
    })
  );

  // Legs
  const legGeo = trackGeo(new THREE.CylinderGeometry(0.06, 0.05, 0.38, 6));
  const legL = new THREE.Mesh(legGeo, shortsMat);
  legL.position.set(-0.09, 0.19, 0);
  legL.castShadow = true;
  fig.add(legL);

  const legR = new THREE.Mesh(legGeo, shortsMat);
  legR.position.set(0.09, 0.19, 0);
  legR.castShadow = true;
  fig.add(legR);

  // Torso
  const torso = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.15, 0.17, 0.44, 6)),
    shirtMat
  );
  torso.position.y = 0.56;
  torso.castShadow = true;
  fig.add(torso);

  // Head
  const head = new THREE.Mesh(
    trackGeo(new THREE.DodecahedronGeometry(0.18, 0)),
    skinMat
  );
  head.position.y = 0.94;
  head.castShadow = true;
  fig.add(head);

  // Hair cap
  const hair = new THREE.Mesh(
    trackGeo(new THREE.DodecahedronGeometry(0.19, 0)),
    hairMat
  );
  hair.position.set(0, 1.0, -0.02);
  hair.scale.set(1.02, 0.75, 1.05);
  fig.add(hair);

  return fig;
}

/**
 * Builds low-poly decorative rocks and park lamp post.
 */
export function buildLowPolyRockCluster(tracker: PropTracker, scale = 1.0): THREE.Group {
  const { trackGeo, trackMat } = tracker;
  const group = new THREE.Group();
  const rockMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x9aa5ad,
      roughness: 0.82,
      flatShading: true,
    })
  );

  const r1 = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.45, 0)), rockMat);
  r1.position.set(0, 0.25, 0);
  r1.scale.set(1.2, 0.75, 1.0);
  r1.castShadow = true;
  r1.receiveShadow = true;
  group.add(r1);

  const r2 = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.3, 0)), rockMat);
  r2.position.set(0.42, 0.18, 0.18);
  r2.castShadow = true;
  group.add(r2);

  group.scale.setScalar(scale);
  return group;
}

export function buildParkLampPost(tracker: PropTracker): THREE.Group {
  const { trackGeo, trackMat } = tracker;
  const lamp = new THREE.Group();

  const poleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4a5568,
      roughness: 0.5,
      metalness: 0.6,
    })
  );
  const bulbMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      emissive: 0xfde68a,
      emissiveIntensity: 0.8,
      roughness: 0.2,
    })
  );

  const pole = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.05, 0.08, 2.5, 6)),
    poleMat
  );
  pole.position.y = 1.25;
  pole.castShadow = true;
  lamp.add(pole);

  const globe = new THREE.Mesh(
    trackGeo(new THREE.IcosahedronGeometry(0.2, 1)),
    bulbMat
  );
  globe.position.y = 2.6;
  lamp.add(globe);

  return lamp;
}
