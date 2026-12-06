import * as THREE from 'three';
import {
  createCourtyardSandTexture,
  createGrassLawnTexture,
} from '@/components/scene/procedural-textures';

export interface PropTracker {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
  trackTex?: <T extends THREE.Texture>(t: T) => T;
}

/**
 * Builds the square isometric playground diorama base matching the reference illustration:
 * - Chamfered cream-white outer retaining curb (#F6F1E7) + warm taupe plinth underside
 * - Textured sunlit sandy courtyard (#F4DEC4 -> #E5BF9E)
 * - Organic curved extruded low-poly green grass mounds along the back & left edges
 */
export function buildParkDioramaBase(
  tracker: PropTracker,
  size = 16,
  maxAnisotropy = 4
): THREE.Group {
  const { trackGeo, trackMat, trackTex } = tracker;
  const baseGroup = new THREE.Group();

  // Outer cream retaining curb top rim
  const curbGeo = trackGeo(new THREE.BoxGeometry(size + 0.65, 0.34, size + 0.65));
  const curbMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf7f2e8,
      roughness: 0.72,
      metalness: 0.03,
    })
  );
  const curbMesh = new THREE.Mesh(curbGeo, curbMat);
  curbMesh.position.y = -0.17;
  curbMesh.receiveShadow = true;
  baseGroup.add(curbMesh);

  // Deeper plinth base underneath the cream curb for crisp architectural diorama depth
  const plinthGeo = trackGeo(new THREE.BoxGeometry(size + 0.55, 0.36, size + 0.55));
  const plinthMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd6cdc0,
      roughness: 0.85,
      metalness: 0.02,
    })
  );
  const plinthMesh = new THREE.Mesh(plinthGeo, plinthMat);
  plinthMesh.position.y = -0.5;
  baseGroup.add(plinthMesh);

  // Sunlit textured sandy courtyard
  const sandTex = createCourtyardSandTexture(maxAnisotropy);
  if (trackTex) trackTex(sandTex);
  const sandGeo = trackGeo(new THREE.BoxGeometry(size, 0.16, size));
  const sandMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: sandTex,
      roughness: 0.88,
      metalness: 0.01,
    })
  );
  const sandMesh = new THREE.Mesh(sandGeo, sandMat);
  sandMesh.position.y = -0.06;
  sandMesh.receiveShadow = true;
  baseGroup.add(sandMesh);

  // Organic curved extruded grass lawn along back & left perimeter
  const half = size / 2;
  const lawnShape = new THREE.Shape();
  // Note: When ExtrudeGeometry is rotated -PI/2 on X, shape (x, y) maps to world (x, -y) in XZ!
  // So shape +y -> world -Z (back), shape -y -> world +Z (front).
  lawnShape.moveTo(-half + 0.05, half - 0.05); // back-left corner (-8, -8)
  lawnShape.lineTo(half - 0.05, half - 0.05); // back-right corner (+8, -8)
  lawnShape.lineTo(half - 0.05, half - 2.6); // down right-back edge
  // Sweeping S-curve across the back courtyard behind the playhouses
  lawnShape.bezierCurveTo(
    half - 3.6,
    half - 2.1,
    1.8,
    half - 4.0,
    -0.5,
    half - 3.6
  );
  lawnShape.bezierCurveTo(
    -2.6,
    half - 3.2,
    -4.5,
    half - 4.7,
    -5.0,
    1.2
  );
  // Sweeping curve down the left edge into the front-left lush corner mound
  lawnShape.bezierCurveTo(
    -5.3,
    -1.8,
    -4.6,
    -4.4,
    -3.2,
    -half + 0.05
  );
  lawnShape.lineTo(-half + 0.05, -half + 0.05); // front-left corner (-8, +8)
  lawnShape.closePath();

  const lawnGeo = trackGeo(
    new THREE.ExtrudeGeometry(lawnShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.07,
      bevelSegments: 2,
      curveSegments: 16,
    })
  );
  lawnGeo.rotateX(-Math.PI / 2);

  // Normalize UVs on extruded lawn top to 0..1 across size
  const posAttr = lawnGeo.attributes.position;
  const uvAttr = lawnGeo.attributes.uv;
  if (posAttr && uvAttr) {
    for (let i = 0; i < posAttr.count; i++) {
      const wx = posAttr.getX(i);
      const wz = posAttr.getZ(i);
      uvAttr.setXY(i, (wx + half) / size, (wz + half) / size);
    }
    uvAttr.needsUpdate = true;
  }

  const grassTex = createGrassLawnTexture(maxAnisotropy);
  if (trackTex) trackTex(grassTex);
  const grassMatMain = trackMat(
    new THREE.MeshStandardMaterial({
      map: grassTex,
      roughness: 0.82,
      metalness: 0.01,
      flatShading: true,
    })
  );

  const lawnMesh = new THREE.Mesh(lawnGeo, grassMatMain);
  lawnMesh.position.y = 0.02;
  lawnMesh.receiveShadow = true;
  baseGroup.add(lawnMesh);

  // Subtle corner curb bollards like the reference illustration
  const bollardGeo = trackGeo(new THREE.CylinderGeometry(0.045, 0.055, 0.65, 6));
  const bollardMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6b6058, roughness: 0.6, metalness: 0.35 })
  );
  const bollard = new THREE.Mesh(bollardGeo, bollardMat);
  bollard.position.set(half + 0.15, 0.32, half - 0.1);
  bollard.castShadow = true;
  baseGroup.add(bollard);

  // Small low-poly grass tufts & flower blossoms scattered near the lawn edge
  const tuftGeo = trackGeo(new THREE.ConeGeometry(0.08, 0.24, 4));
  const tuftMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x74c644, roughness: 0.75, flatShading: true })
  );
  const tuftCoords: [number, number][] = [
    [-4.3, 6.2],
    [-3.7, 5.8],
    [-5.1, 2.4],
    [-4.8, -0.5],
    [0.8, -3.5],
    [4.8, -3.8],
    [6.6, 3.8],
    [4.4, 6.6],
  ];
  tuftCoords.forEach(([tx, tz], idx) => {
    const tuft = new THREE.Mesh(tuftGeo, tuftMat);
    tuft.position.set(tx, 0.12, tz);
    tuft.rotation.y = idx * 0.8;
    tuft.rotation.z = (idx % 2 === 0 ? 1 : -1) * 0.15;
    baseGroup.add(tuft);
  });

  return baseGroup;
}

/**
 * Builds a multi-part low-poly faceted tree with plum-brown trunk, forked branches,
 * and 5-6 overlapping faceted foliage clusters for rich Blender-style canopy shading.
 */
export function buildLowPolyTree(
  tracker: PropTracker,
  foliageColors: [number, number, number],
  scale = 1.0
): THREE.Group {
  const { trackGeo, trackMat } = tracker;
  const tree = new THREE.Group();

  // Warm plum-tinted brown bark matching the reference illustration
  const trunkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x733c49,
      roughness: 0.86,
      flatShading: true,
    })
  );

  // Main tapered low-poly trunk
  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.21, 0.4, 2.3, 6));
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.position.y = 1.15;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  tree.add(trunk);

  // Left and right forked Y-branches
  const branchGeo = trackGeo(new THREE.CylinderGeometry(0.09, 0.18, 1.25, 5));
  const branchL = new THREE.Mesh(branchGeo, trunkMat);
  branchL.position.set(-0.42, 1.98, 0.12);
  branchL.rotation.z = Math.PI / 4.2;
  branchL.castShadow = true;
  tree.add(branchL);

  const branchR = new THREE.Mesh(branchGeo, trunkMat);
  branchR.position.set(0.42, 2.08, -0.1);
  branchR.rotation.z = -Math.PI / 4.5;
  branchR.castShadow = true;
  tree.add(branchR);

  // Faceted low-poly foliage clusters (Icosahedron detail 0)
  const canopyGeoMain = trackGeo(new THREE.IcosahedronGeometry(1.18, 0));
  const canopyGeoSub = trackGeo(new THREE.IcosahedronGeometry(0.86, 0));
  const canopyGeoTop = trackGeo(new THREE.IcosahedronGeometry(0.75, 0));

  const matA = trackMat(
    new THREE.MeshStandardMaterial({
      color: foliageColors[0],
      roughness: 0.7,
      flatShading: true,
    })
  );
  const matB = trackMat(
    new THREE.MeshStandardMaterial({
      color: foliageColors[1],
      roughness: 0.66,
      flatShading: true,
    })
  );
  const matC = trackMat(
    new THREE.MeshStandardMaterial({
      color: foliageColors[2],
      roughness: 0.74,
      flatShading: true,
    })
  );

  const mainCluster = new THREE.Mesh(canopyGeoMain, matA);
  mainCluster.position.set(0, 2.85, 0);
  mainCluster.castShadow = true;
  mainCluster.receiveShadow = true;
  tree.add(mainCluster);

  const leftCluster = new THREE.Mesh(canopyGeoSub, matB);
  leftCluster.position.set(-0.88, 2.58, 0.28);
  leftCluster.rotation.set(0.4, 0.6, 0.2);
  leftCluster.castShadow = true;
  leftCluster.receiveShadow = true;
  tree.add(leftCluster);

  const rightCluster = new THREE.Mesh(canopyGeoSub, matC);
  rightCluster.position.set(0.88, 2.65, -0.2);
  rightCluster.rotation.set(-0.3, 0.4, -0.2);
  rightCluster.castShadow = true;
  rightCluster.receiveShadow = true;
  tree.add(rightCluster);

  const frontCluster = new THREE.Mesh(canopyGeoTop, matB);
  frontCluster.position.set(-0.18, 2.65, 0.72);
  frontCluster.rotation.set(0.3, 0.9, -0.1);
  frontCluster.castShadow = true;
  tree.add(frontCluster);

  const topCluster = new THREE.Mesh(canopyGeoTop, matB);
  topCluster.position.set(0.12, 3.62, 0.08);
  topCluster.rotation.set(0.2, -0.5, 0.3);
  topCluster.castShadow = true;
  tree.add(topCluster);

  tree.scale.setScalar(scale);
  return tree;
}

/**
 * Builds a multi-blob low-poly shrub/bush with optional colorful flowers.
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
      roughness: 0.74,
      flatShading: true,
    })
  );

  const mainBlob = new THREE.Mesh(
    trackGeo(new THREE.DodecahedronGeometry(0.66, 0)),
    bushMat
  );
  mainBlob.position.set(0, 0.46, 0);
  mainBlob.scale.set(1.15, 0.88, 1.02);
  mainBlob.castShadow = true;
  mainBlob.receiveShadow = true;
  group.add(mainBlob);

  const sideBlob = new THREE.Mesh(
    trackGeo(new THREE.DodecahedronGeometry(0.48, 0)),
    bushMat
  );
  sideBlob.position.set(0.5, 0.36, 0.16);
  sideBlob.castShadow = true;
  group.add(sideBlob);

  const leftBlob = new THREE.Mesh(
    trackGeo(new THREE.DodecahedronGeometry(0.42, 0)),
    bushMat
  );
  leftBlob.position.set(-0.46, 0.32, -0.12);
  leftBlob.castShadow = true;
  group.add(leftBlob);

  if (flowerColor !== undefined) {
    const flowerMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: flowerColor,
        roughness: 0.4,
        flatShading: true,
      })
    );
    const flowerGeo = trackGeo(new THREE.OctahedronGeometry(0.13, 0));
    const positions: [number, number, number][] = [
      [-0.22, 0.86, 0.26],
      [0.24, 0.78, 0.38],
      [0.54, 0.66, 0.22],
      [-0.45, 0.62, -0.05],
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
 * Builds a slatted wooden park bench with dark metal legs & armrests matching the illustration.
 */
export function buildParkBench(tracker: PropTracker, scale = 1.0): THREE.Group {
  const { trackGeo, trackMat } = tracker;
  const bench = new THREE.Group();

  const woodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xa25b42,
      roughness: 0.7,
      metalness: 0.06,
    })
  );
  const legMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b2d27,
      roughness: 0.55,
      metalness: 0.45,
    })
  );

  // Seat planks
  const plankGeo = trackGeo(new THREE.BoxGeometry(2.15, 0.075, 0.21));
  const seat1 = new THREE.Mesh(plankGeo, woodMat);
  seat1.position.set(0, 0.42, 0.13);
  seat1.castShadow = true;
  seat1.receiveShadow = true;
  bench.add(seat1);

  const seat2 = new THREE.Mesh(plankGeo, woodMat);
  seat2.position.set(0, 0.42, -0.11);
  seat2.castShadow = true;
  seat2.receiveShadow = true;
  bench.add(seat2);

  // Backrest planks
  const back1 = new THREE.Mesh(plankGeo, woodMat);
  back1.position.set(0, 0.72, -0.25);
  back1.rotation.x = 0.16;
  back1.castShadow = true;
  bench.add(back1);

  const back2 = new THREE.Mesh(plankGeo, woodMat);
  back2.position.set(0, 0.97, -0.29);
  back2.rotation.x = 0.16;
  back2.castShadow = true;
  bench.add(back2);

  // Legs + backrest stanchions
  const legGeo = trackGeo(new THREE.BoxGeometry(0.1, 0.42, 0.52));
  const stanchionGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.62, 0.08));
  [-0.84, 0.84].forEach((lx) => {
    const leg = new THREE.Mesh(legGeo, legMat);
    leg.position.set(lx, 0.21, 0);
    leg.castShadow = true;
    bench.add(leg);

    const stanchion = new THREE.Mesh(stanchionGeo, legMat);
    stanchion.position.set(lx, 0.7, -0.26);
    stanchion.rotation.x = 0.16;
    stanchion.castShadow = true;
    bench.add(stanchion);
  });

  bench.scale.setScalar(scale);
  return bench;
}

/**
 * Builds a continuous, silky-smooth U-trough curved playground slide using swept
 * cross-section geometry along a cubic S-curve (no stair-step seams!).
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
      roughness: 0.26,
      metalness: 0.06,
    })
  );

  const hw = width / 2;
  const wallT = 0.085;
  const wallH = 0.22;
  const bedT = 0.065;

  // 8-vertex closed U-channel profile (ordered CCW in XY)
  const profile: [number, number][] = [
    [-hw, wallH],
    [-hw, -bedT],
    [hw, -bedT],
    [hw, wallH],
    [hw - wallT, wallH],
    [hw - wallT, 0],
    [-hw + wallT, 0],
    [-hw + wallT, wallH],
  ];

  const steps = 24;
  const ringPts: THREE.Vector3[][] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const z = t * runLength;
    const ease = 1 - (3 * t * t - 2 * t * t * t);
    const y = 0.12 + ease * (startHeight - 0.12);

    // Analytic derivative of y(t) and z(t) for smooth perpendicular normal
    const dydt = (-6 * t + 6 * t * t) * (startHeight - 0.12);
    const dzdt = runLength;
    const len = Math.hypot(dydt, dzdt);
    // Up-normal perpendicular to tangent (0, dydt, dzdt)
    const ny = dzdt / len;
    const nz = -dydt / len;

    const ring = profile.map(([px, py]) => new THREE.Vector3(px, y + py * ny, z + py * nz));
    ringPts.push(ring);
  }

  const positions: number[] = [];
  const pushTri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  };

  const pCount = profile.length;
  for (let i = 0; i < steps; i++) {
    const r0 = ringPts[i];
    const r1 = ringPts[i + 1];
    for (let j = 0; j < pCount; j++) {
      const jNext = (j + 1) % pCount;
      // Quad split into 2 outward-facing triangles
      pushTri(r0[j], r1[j], r1[jNext]);
      pushTri(r0[j], r1[jNext], r0[jNext]);
    }
  }

  // Cap the bottom exit lip (i = steps) and top entry (i = 0) with clean quads
  const capEnd = (ring: THREE.Vector3[], flip: boolean) => {
    const tris: [number, number, number][] = [
      [0, 1, 7],
      [1, 6, 7],
      [1, 2, 6],
      [2, 5, 6],
      [2, 3, 5],
      [3, 4, 5],
    ];
    tris.forEach(([a, b, c]) => {
      if (flip) pushTri(ring[a], ring[c], ring[b]);
      else pushTri(ring[a], ring[b], ring[c]);
    });
  };
  capEnd(ringPts[0], true);
  capEnd(ringPts[steps], false);

  const chuteGeo = trackGeo(new THREE.BufferGeometry());
  chuteGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  chuteGeo.computeVertexNormals();

  const chuteMesh = new THREE.Mesh(chuteGeo, slideMat);
  chuteMesh.castShadow = true;
  chuteMesh.receiveShadow = true;
  slideGroup.add(chuteMesh);

  return slideGroup;
}

export interface StudentOptions {
  pose?: 'standing' | 'waving' | 'walking' | 'sitting';
  hairStyle?: 'short' | 'curly' | 'ponytail';
  skinColor?: number;
}

/**
 * Builds a multi-part stylized low-poly student character with arms, shoes,
 * varied hairstyles, and expressive playground poses.
 */
export function buildLowPolyStudent(
  tracker: PropTracker,
  shirtColor: number,
  shortsColor: number,
  hairColor = 0x3b261e,
  options: StudentOptions = {}
): THREE.Group {
  const { trackGeo, trackMat } = tracker;
  const { pose = 'standing', hairStyle = 'short', skinColor = 0xf4c29f } = options;
  const fig = new THREE.Group();

  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({ color: skinColor, roughness: 0.65 })
  );
  const shirtMat = trackMat(
    new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.58 })
  );
  const shortsMat = trackMat(
    new THREE.MeshStandardMaterial({ color: shortsColor, roughness: 0.68 })
  );
  const shoeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x372c28, roughness: 0.75 })
  );
  const hairMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: hairColor,
      roughness: 0.8,
      flatShading: true,
    })
  );

  const hipY = pose === 'sitting' ? 0.38 : 0.42;

  // Legs & Shoes
  const legGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.045, 0.38, 6));
  const shoeGeo = trackGeo(new THREE.BoxGeometry(0.09, 0.06, 0.14));

  const buildLeg = (side: -1 | 1, strideRotX: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.09, hipY, 0);
    if (pose === 'sitting') {
      legPivot.rotation.x = -Math.PI / 2.2;
    } else {
      legPivot.rotation.x = strideRotX;
    }

    const leg = new THREE.Mesh(legGeo, shortsMat);
    leg.position.y = -0.19;
    leg.castShadow = true;
    legPivot.add(leg);

    const shoe = new THREE.Mesh(shoeGeo, shoeMat);
    shoe.position.set(0, -0.39, 0.025);
    shoe.castShadow = true;
    legPivot.add(shoe);

    fig.add(legPivot);
  };

  buildLeg(-1, pose === 'walking' ? 0.32 : 0);
  buildLeg(1, pose === 'walking' ? -0.32 : 0);

  // Torso
  const torso = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 0.42, 6)),
    shirtMat
  );
  torso.position.y = hipY + 0.2;
  torso.castShadow = true;
  fig.add(torso);

  // Arms
  const armGeo = trackGeo(new THREE.CylinderGeometry(0.042, 0.036, 0.34, 6));
  const armL = new THREE.Group();
  armL.position.set(-0.18, hipY + 0.36, 0);
  const armLMesh = new THREE.Mesh(armGeo, skinMat);
  armLMesh.position.y = -0.14;
  armLMesh.castShadow = true;
  armL.add(armLMesh);

  const armR = new THREE.Group();
  armR.position.set(0.18, hipY + 0.36, 0);
  const armRMesh = new THREE.Mesh(armGeo, skinMat);
  armRMesh.position.y = -0.14;
  armRMesh.castShadow = true;
  armR.add(armRMesh);

  if (pose === 'waving') {
    armL.rotation.z = -2.35;
    armR.rotation.z = 2.15;
  } else if (pose === 'walking') {
    armL.rotation.x = -0.4;
    armR.rotation.x = 0.4;
    armL.rotation.z = -0.15;
    armR.rotation.z = 0.15;
  } else if (pose === 'sitting') {
    armL.rotation.x = -0.45;
    armR.rotation.x = -0.45;
  } else {
    armL.rotation.z = -0.22;
    armR.rotation.z = 0.22;
  }
  fig.add(armL);
  fig.add(armR);

  // Head
  const head = new THREE.Mesh(
    trackGeo(new THREE.DodecahedronGeometry(0.175, 0)),
    skinMat
  );
  head.position.y = hipY + 0.56;
  head.castShadow = true;
  fig.add(head);

  // Hair variations
  if (hairStyle === 'curly') {
    const puffGeo = trackGeo(new THREE.IcosahedronGeometry(0.19, 0));
    const mainPuff = new THREE.Mesh(puffGeo, hairMat);
    mainPuff.position.set(0, hipY + 0.66, -0.02);
    mainPuff.scale.set(1.12, 0.95, 1.1);
    mainPuff.castShadow = true;
    fig.add(mainPuff);
  } else {
    const hair = new THREE.Mesh(
      trackGeo(new THREE.DodecahedronGeometry(0.185, 0)),
      hairMat
    );
    hair.position.set(0, hipY + 0.62, -0.02);
    hair.scale.set(1.02, 0.74, 1.05);
    fig.add(hair);

    if (hairStyle === 'ponytail') {
      const tail = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(0.075, 0.24, 5)),
        hairMat
      );
      tail.position.set(0, hipY + 0.54, -0.21);
      tail.rotation.x = -Math.PI / 3;
      tail.castShadow = true;
      fig.add(tail);
    }
  }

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
      roughness: 0.84,
      flatShading: true,
    })
  );

  const r1 = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.45, 0)), rockMat);
  r1.position.set(0, 0.24, 0);
  r1.scale.set(1.22, 0.78, 1.0);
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
      roughness: 0.45,
      metalness: 0.6,
    })
  );
  const bulbMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfffdf2,
      emissive: 0xfde68a,
      emissiveIntensity: 1.15,
      roughness: 0.2,
    })
  );

  const baseCollar = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.1, 0.13, 0.22, 6)),
    poleMat
  );
  baseCollar.position.y = 0.11;
  baseCollar.castShadow = true;
  lamp.add(baseCollar);

  const pole = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.045, 0.075, 2.55, 6)),
    poleMat
  );
  pole.position.y = 1.28;
  pole.castShadow = true;
  lamp.add(pole);

  const globe = new THREE.Mesh(
    trackGeo(new THREE.IcosahedronGeometry(0.21, 1)),
    bulbMat
  );
  globe.position.y = 2.66;
  lamp.add(globe);

  return lamp;
}
