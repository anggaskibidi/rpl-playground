import * as THREE from 'three';
import { createHubPortalSignTexture } from '@/components/scene/procedural-textures';
import {
  buildCurvedSlide,
  buildLowPolyBush,
  buildLowPolyRockCluster,
  buildLowPolyStudent,
  buildLowPolyTree,
  buildParkBench,
  buildParkDioramaBase,
  buildParkLampPost,
  PropTracker,
} from '@/components/scene/park-props-builder';

export interface MainHubSceneRig {
  group: THREE.Group;
  clickables: THREE.Object3D[];
  updateAnimation: (elapsedTime: number) => void;
  dispose: () => void;
}

/**
 * Helper to build a slatted wooden safety railing (top/bottom bar + vertical balusters)
 * for playhouse decks and elevated bridges.
 */
function buildSlattedRailing(
  tracker: PropTracker,
  length: number,
  height: number,
  railMat: THREE.Material,
  slatMat: THREE.Material,
  slatCount = 7
): THREE.Group {
  const { trackGeo } = tracker;
  const g = new THREE.Group();

  const barGeo = trackGeo(new THREE.BoxGeometry(length, 0.08, 0.08));
  const topBar = new THREE.Mesh(barGeo, railMat);
  topBar.position.y = height;
  topBar.castShadow = true;
  g.add(topBar);

  const botBar = new THREE.Mesh(barGeo, railMat);
  botBar.position.y = 0.08;
  g.add(botBar);

  const slatGeo = trackGeo(new THREE.BoxGeometry(0.055, height - 0.08, 0.055));
  for (let i = 0; i < slatCount; i++) {
    const t = slatCount === 1 ? 0.5 : i / (slatCount - 1);
    const slat = new THREE.Mesh(slatGeo, slatMat);
    slat.position.set(-length / 2 + 0.1 + t * (length - 0.2), height / 2 + 0.04, 0);
    slat.castShadow = true;
    g.add(slat);
  }

  return g;
}

/**
 * Helper to build a grounded wooden park signpost (avoids giant floating billboards).
 */
function buildGroundSignpost(
  tracker: PropTracker,
  texture: THREE.Texture,
  postMat: THREE.Material,
  width = 1.65,
  height = 0.65
): THREE.Group {
  const { trackGeo, trackMat } = tracker;
  const signGroup = new THREE.Group();

  const post = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.05, 0.06, 0.95, 6)),
    postMat
  );
  post.position.y = 0.475;
  post.castShadow = true;
  signGroup.add(post);

  const boardBack = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(width + 0.08, height + 0.08, 0.06)),
    postMat
  );
  boardBack.position.set(0, 1.02, -0.03);
  boardBack.castShadow = true;
  signGroup.add(boardBack);

  const boardFace = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(width, height)),
    trackMat(new THREE.MeshBasicMaterial({ map: texture }))
  );
  boardFace.position.set(0, 1.02, 0.005);
  signGroup.add(boardFace);

  return signGroup;
}

/**
 * Builds the colorful low-poly isometric playground Main Hub matching the reference illustration:
 * - Left Red-Roof Playhouse + Yellow Curved Slide -> 01. Variable Lab (Active)
 * - Right Twin-Tower Wooden Bridge + Orange & Teal Slides -> 02. Logic Lab (Roadmap)
 * - Back-Center A-Frame Swing Set -> 03. Loop Factory (Roadmap)
 * - Surrounded by sculpted low-poly trees, curved grass lawn, benches, and students.
 */
export function buildMainHubScene(maxAnisotropy = 4): MainHubSceneRig {
  const group = new THREE.Group();
  group.name = 'MainHubGroup';
  const clickables: THREE.Object3D[] = [];
  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableMaterials: THREE.Material[] = [];
  const disposableTextures: THREE.Texture[] = [];

  const tracker: PropTracker = {
    trackGeo: <T extends THREE.BufferGeometry>(g: T): T => {
      disposableGeometries.push(g);
      return g;
    },
    trackMat: <T extends THREE.Material>(m: T): T => {
      disposableMaterials.push(m);
      return m;
    },
    trackTex: <T extends THREE.Texture>(t: T): T => {
      disposableTextures.push(t);
      return t;
    },
  };
  const { trackGeo, trackMat } = tracker;

  // 1. Isometric Park Diorama Base (Cream border, sunlit textured sand, curved extruded lawns)
  const baseDiorama = buildParkDioramaBase(tracker, 16, maxAnisotropy);
  group.add(baseDiorama);

  // Shared playground wood and accent materials (warm plum-tinted wood & clay matte finishes)
  const woodPostMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x7c404b, roughness: 0.76 })
  );
  const woodDeckMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd99b66, roughness: 0.7 })
  );
  const yellowRailMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf6ca54, roughness: 0.52 })
  );
  const redRoofMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe6586e,
      roughness: 0.48,
      flatShading: true,
    })
  );
  const creamRoofMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf7f3ea,
      roughness: 0.5,
      flatShading: true,
    })
  );
  const tealRailMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x52b6ad, roughness: 0.52 })
  );

  // ============================================================================
  // STRUCTURE 1: Left Red-Roof Playhouse + Yellow Slide (01. VARIABLE LAB)
  // ============================================================================
  const variablePlayhouse = new THREE.Group();
  variablePlayhouse.position.set(-4.6, 0, -2.2);
  variablePlayhouse.rotation.y = Math.PI / 14;

  const postGeo = trackGeo(new THREE.CylinderGeometry(0.13, 0.14, 3.15, 8));
  [
    [-1.1, 1.58, -1.1],
    [1.1, 1.58, -1.1],
    [-1.1, 1.58, 1.1],
    [1.1, 1.58, 1.1],
  ].forEach(([px, py, pz]) => {
    const post = new THREE.Mesh(postGeo, woodPostMat);
    post.position.set(px, py, pz);
    post.castShadow = true;
    variablePlayhouse.add(post);
  });

  // Raised wooden deck platform
  const deck = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.45, 0.18, 2.45)),
    woodDeckMat
  );
  deck.position.y = 1.65;
  deck.castShadow = true;
  deck.receiveShadow = true;
  variablePlayhouse.add(deck);

  // Slatted wooden safety railings (back, left, and right)
  const backRail = buildSlattedRailing(tracker, 2.1, 0.72, yellowRailMat, yellowRailMat, 7);
  backRail.position.set(0, 1.74, -1.1);
  variablePlayhouse.add(backRail);

  const leftRail = buildSlattedRailing(tracker, 2.1, 0.72, yellowRailMat, yellowRailMat, 7);
  leftRail.rotation.y = Math.PI / 2;
  leftRail.position.set(-1.1, 1.74, 0);
  variablePlayhouse.add(leftRail);

  const rightRail = buildSlattedRailing(tracker, 2.1, 0.72, yellowRailMat, yellowRailMat, 7);
  rightRail.rotation.y = Math.PI / 2;
  rightRail.position.set(1.1, 1.74, 0);
  variablePlayhouse.add(rightRail);

  // Coral-Red Pyramid Roof with subtle cream fascia trim
  const roofTrim = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.65, 0.1, 2.65)),
    creamRoofMat
  );
  roofTrim.position.y = 3.16;
  roofTrim.castShadow = true;
  variablePlayhouse.add(roofTrim);

  const redRoof = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(2.2, 1.48, 4)),
    redRoofMat
  );
  redRoof.position.y = 3.92;
  redRoof.rotation.y = Math.PI / 4;
  redRoof.castShadow = true;
  variablePlayhouse.add(redRoof);

  // Smooth Sunny-Yellow Curved Slide extending forward into the courtyard
  const yellowSlide = buildCurvedSlide(tracker, 0xffc024, 1.65, 2.85, 0.85);
  yellowSlide.position.set(0.15, 0, 1.15);
  variablePlayhouse.add(yellowSlide);

  // Grounded Wooden Signpost beside the slide
  const varLabTex = createHubPortalSignTexture(
    '01. VARIABLE LAB',
    'Klik untuk Masuk Wahana C++',
    '#e6586e',
    true,
    maxAnisotropy
  );
  disposableTextures.push(varLabTex);
  const varSignpost = buildGroundSignpost(tracker, varLabTex, woodPostMat, 1.75, 0.7);
  varSignpost.position.set(1.72, 0, 1.75);
  varSignpost.rotation.y = Math.PI / 6;
  variablePlayhouse.add(varSignpost);

  // Hitbox for clicking Variable Lab playhouse
  const varHitbox = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.8, 5.0, 5.0)),
    trackMat(new THREE.MeshBasicMaterial({ visible: false }))
  );
  varHitbox.position.set(0, 2.4, 0.9);
  varHitbox.userData = {
    interactiveType: 'hub-portal',
    actionId: 'enter-variable-lab',
    isUnlocked: true,
    title: '01. VARIABLE LAB',
  };
  variablePlayhouse.add(varHitbox);
  clickables.push(varHitbox);
  group.add(variablePlayhouse);

  // ============================================================================
  // STRUCTURE 2: Right Twin-Tower Bridge + Orange & Teal Slides (02. LOGIC LAB)
  // ============================================================================
  const logicComplex = new THREE.Group();
  logicComplex.position.set(3.0, 0, -1.7);
  logicComplex.rotation.y = -Math.PI / 14;

  // Main right pavilion with cream pyramid roof
  [
    [0.8, 1.58, -1.0],
    [2.8, 1.58, -1.0],
    [0.8, 1.58, 1.0],
    [2.8, 1.58, 1.0],
  ].forEach(([px, py, pz]) => {
    const post = new THREE.Mesh(postGeo, woodPostMat);
    post.position.set(px, py, pz);
    post.castShadow = true;
    logicComplex.add(post);
  });

  const rightDeck = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.28, 0.18, 2.28)),
    woodDeckMat
  );
  rightDeck.position.set(1.8, 1.65, 0);
  rightDeck.castShadow = true;
  rightDeck.receiveShadow = true;
  logicComplex.add(rightDeck);

  // Teal slatted railings on the right tower
  const rightTowerBackRail = buildSlattedRailing(
    tracker,
    1.9,
    0.72,
    tealRailMat,
    tealRailMat,
    6
  );
  rightTowerBackRail.position.set(1.8, 1.74, -0.98);
  logicComplex.add(rightTowerBackRail);

  const rightTowerSideRail = buildSlattedRailing(
    tracker,
    1.9,
    0.72,
    tealRailMat,
    tealRailMat,
    6
  );
  rightTowerSideRail.rotation.y = Math.PI / 2;
  rightTowerSideRail.position.set(2.78, 1.74, 0);
  logicComplex.add(rightTowerSideRail);

  const creamTrim = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.5, 0.09, 2.5)),
    woodDeckMat
  );
  creamTrim.position.set(1.8, 3.16, 0);
  logicComplex.add(creamTrim);

  const creamRoof = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(2.05, 1.42, 4)),
    creamRoofMat
  );
  creamRoof.position.set(1.8, 3.9, 0);
  creamRoof.rotation.y = Math.PI / 4;
  creamRoof.castShadow = true;
  logicComplex.add(creamRoof);

  // Elevated Wooden Bridge connecting to the left orange-slide tower
  const bridgeDeck = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.5, 0.15, 1.12)),
    woodDeckMat
  );
  bridgeDeck.position.set(-0.45, 1.65, -0.15);
  bridgeDeck.castShadow = true;
  bridgeDeck.receiveShadow = true;
  logicComplex.add(bridgeDeck);

  const bridgeFrontRail = buildSlattedRailing(
    tracker,
    2.45,
    0.75,
    woodPostMat,
    woodDeckMat,
    8
  );
  bridgeFrontRail.position.set(-0.45, 1.72, 0.38);
  logicComplex.add(bridgeFrontRail);

  const bridgeBackRail = buildSlattedRailing(
    tracker,
    2.45,
    0.75,
    woodPostMat,
    woodDeckMat,
    8
  );
  bridgeBackRail.position.set(-0.45, 1.72, -0.68);
  logicComplex.add(bridgeBackRail);

  // Left bridge support arch posts + orange top arch bar
  [
    [-1.65, 1.38, -0.7],
    [-1.65, 1.38, 0.4],
  ].forEach(([px, py, pz]) => {
    const post = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.12, 0.13, 2.75, 8)),
      woodPostMat
    );
    post.position.set(px, py, pz);
    post.castShadow = true;
    logicComplex.add(post);
  });

  const archCrossbar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.18, 0.22, 1.35)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xf48c25, roughness: 0.45 }))
  );
  archCrossbar.position.set(-1.65, 2.68, -0.15);
  archCrossbar.castShadow = true;
  logicComplex.add(archCrossbar);

  // Branch A: Smooth Orange Slide descending forward from the bridge junction
  const orangeSlide = buildCurvedSlide(tracker, 0xf58a24, 1.65, 2.65, 0.78);
  orangeSlide.position.set(-1.1, 0, 0.35);
  logicComplex.add(orangeSlide);

  // Branch B: Smooth Sky-Teal Slide descending right-forward from the cream-roof tower
  const tealSlide = buildCurvedSlide(tracker, 0x45b8c7, 1.65, 2.15, 0.7);
  tealSlide.position.set(2.15, 0, 1.05);
  tealSlide.rotation.y = Math.PI / 9;
  logicComplex.add(tealSlide);

  // Grounded Wooden Signpost for 02. Logic Lab (Unlocked!)
  const logicTex = createHubPortalSignTexture(
    '02. LOGIC LAB',
    'Klik untuk Masuk Wahana If-Else',
    '#f58a24',
    true,
    maxAnisotropy
  );
  disposableTextures.push(logicTex);
  const logicSignpost = buildGroundSignpost(tracker, logicTex, woodPostMat, 1.72, 0.68);
  logicSignpost.position.set(0.35, 0, 2.35);
  logicComplex.add(logicSignpost);

  const logicHitbox = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(5.2, 4.8, 4.4)),
    trackMat(new THREE.MeshBasicMaterial({ visible: false }))
  );
  logicHitbox.position.set(0.6, 2.3, 0.6);
  logicHitbox.userData = {
    interactiveType: 'hub-portal',
    actionId: 'enter-logic-lab',
    isUnlocked: true,
    title: '02. LOGIC LAB',
  };
  logicComplex.add(logicHitbox);
  clickables.push(logicHitbox);
  group.add(logicComplex);

  // ============================================================================
  // STRUCTURE 3: Back A-Frame Swing Set (03. LOOP FACTORY)
  // ============================================================================
  const swingSet = new THREE.Group();
  swingSet.position.set(-1.55, 0, -4.7);
  swingSet.rotation.y = Math.PI / 10;

  // Cream-white thick crossbar with sunny-yellow end caps
  const swingTopBeam = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.85, 0.26, 0.26)),
    creamRoofMat
  );
  swingTopBeam.position.y = 2.65;
  swingTopBeam.castShadow = true;
  swingSet.add(swingTopBeam);

  const capGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.14, 8));
  [-1.45, 1.45].forEach((cx) => {
    const cap = new THREE.Mesh(capGeo, yellowRailMat);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(cx, 2.65, 0);
    cap.castShadow = true;
    swingSet.add(cap);
  });

  // Angled A-frame support legs (4 legs total: 2 left, 2 right)
  const legGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 2.85, 6));
  const legConfigs: [number, number, number, number][] = [
    [-1.25, -0.38, 0.28, -0.1],
    [-1.25, 0.38, -0.28, -0.1],
    [1.25, -0.38, 0.28, 0.1],
    [1.25, 0.38, -0.28, 0.1],
  ];
  legConfigs.forEach(([lx, lz, rotX, rotZ]) => {
    const leg = new THREE.Mesh(legGeo, woodPostMat);
    leg.position.set(lx, 1.32, lz);
    leg.rotation.set(rotX, 0, rotZ);
    leg.castShadow = true;
    swingSet.add(leg);
  });

  // Animated Swing Pendulums
  const createSwingPendulum = (offsetX: number, seatColor: number, isBucket: boolean) => {
    const pivot = new THREE.Group();
    pivot.position.set(offsetX, 2.6, 0);

    const ropeMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 })
    );
    const ropeGeo = trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 1.75, 6));

    const ropeL = new THREE.Mesh(ropeGeo, ropeMat);
    ropeL.position.set(-0.22, -0.88, 0);
    pivot.add(ropeL);

    const ropeR = new THREE.Mesh(ropeGeo, ropeMat);
    ropeR.position.set(0.22, -0.88, 0);
    pivot.add(ropeR);

    const seatMat = trackMat(new THREE.MeshStandardMaterial({ color: seatColor, roughness: 0.42 }));
    const seat = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.56, isBucket ? 0.16 : 0.075, 0.28)),
      seatMat
    );
    seat.position.set(0, -1.75, 0);
    seat.castShadow = true;
    pivot.add(seat);

    swingSet.add(pivot);
    return pivot;
  };

  const swingPivot1 = createSwingPendulum(-0.55, 0xf2e8d5, false);
  const swingPivot2 = createSwingPendulum(0.55, 0xe6586e, true);

  const loopTex = createHubPortalSignTexture(
    '03. LOOP FACTORY',
    'Ayunan Perulangan (Segera)',
    '#2a9d8f',
    false,
    maxAnisotropy
  );
  disposableTextures.push(loopTex);
  const loopSignpost = buildGroundSignpost(tracker, loopTex, woodPostMat, 1.5, 0.58);
  loopSignpost.position.set(-1.75, 0, 0.85);
  swingSet.add(loopSignpost);

  const loopHitbox = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.2, 3.4, 2.0)),
    trackMat(new THREE.MeshBasicMaterial({ visible: false }))
  );
  loopHitbox.position.set(0, 1.7, 0);
  loopHitbox.userData = {
    interactiveType: 'hub-portal',
    actionId: 'locked-loop-factory',
    isUnlocked: false,
    title: '03. LOOP FACTORY',
  };
  swingSet.add(loopHitbox);
  clickables.push(loopHitbox);
  group.add(swingSet);

  // ============================================================================
  // PARK TREES, BUSHES, FLOWERS, ROCKS, BENCHES & EXPRESSIVE STUDENTS
  // ============================================================================
  const tree1 = buildLowPolyTree(tracker, [0x99d944, 0xc3e856, 0x56a33e], 1.28);
  tree1.position.set(-6.4, 0, -5.6);
  group.add(tree1);

  const tree2 = buildLowPolyTree(tracker, [0x58a741, 0x86cc48, 0x3f8436], 1.08);
  tree2.position.set(-3.7, 0, -6.5);
  group.add(tree2);

  // Back-center golden-yellow and sunlit lime tree (signature color pop from reference!)
  const tree3 = buildLowPolyTree(tracker, [0xf3c633, 0xfbe16f, 0x9bd24d], 1.32);
  tree3.position.set(1.2, 0, -5.9);
  group.add(tree3);

  const tree4 = buildLowPolyTree(tracker, [0x76c243, 0xa8df56, 0x4c9a3f], 0.98);
  tree4.position.set(-6.8, 0, -1.5);
  group.add(tree4);

  // Shrubs & flowering bushes framing the perimeter
  const bush1 = buildLowPolyBush(tracker, 0x56a844, 0xe85d75, 1.25);
  bush1.position.set(-6.1, 0, 5.7);
  group.add(bush1);

  const bush2 = buildLowPolyBush(tracker, 0x8ad049, 0xf7c948, 1.0);
  bush2.position.set(-0.3, 0, -6.2);
  group.add(bush2);

  const bush3 = buildLowPolyBush(tracker, 0x9ad64a, undefined, 1.15);
  bush3.position.set(4.1, 0, -5.4);
  group.add(bush3);

  const bush4 = buildLowPolyBush(tracker, 0x4a963d, 0xe85d75, 0.95);
  bush4.position.set(-6.9, 0, 2.3);
  group.add(bush4);

  const bush5 = buildLowPolyBush(tracker, 0x76c243, 0xf7c948, 0.85);
  bush5.position.set(-4.4, 0, 6.6);
  group.add(bush5);

  // Faceted Low-Poly Rocks
  const rocks1 = buildLowPolyRockCluster(tracker, 1.05);
  rocks1.position.set(0.3, 0, -3.2);
  group.add(rocks1);

  const rocks2 = buildLowPolyRockCluster(tracker, 1.15);
  rocks2.position.set(6.0, 0, 1.4);
  rocks2.rotation.y = 1.2;
  group.add(rocks2);

  // 3 Wooden Park Benches matching the reference layout
  const benchBack = buildParkBench(tracker, 1.0);
  benchBack.position.set(-1.3, 0, -3.2);
  benchBack.rotation.y = Math.PI / 8;
  group.add(benchBack);

  const benchFrontLeft = buildParkBench(tracker, 1.08);
  benchFrontLeft.position.set(-5.1, 0, 3.0);
  benchFrontLeft.rotation.y = Math.PI / 2;
  group.add(benchFrontLeft);

  const benchFrontCenter = buildParkBench(tracker, 0.88);
  benchFrontCenter.position.set(-1.8, 0, 5.1);
  benchFrontCenter.rotation.y = 0.08;
  group.add(benchFrontCenter);

  // Right corner park lamp post
  const lampPost = buildParkLampPost(tracker);
  lampPost.position.set(7.35, 0, 1.9);
  group.add(lampPost);

  // Stylized Low-Poly Students playing, waving, walking, and sitting on the bench!
  const s1 = buildLowPolyStudent(tracker, 0xf7c948, 0x5c6b7a, 0x3b261e, {
    pose: 'waving',
    hairStyle: 'short',
  });
  s1.position.set(-3.1, 0, 2.7);
  s1.rotation.y = 0.7;
  group.add(s1);

  const s2 = buildLowPolyStudent(tracker, 0xf7f4eb, 0xe6586e, 0x3b261e, {
    pose: 'standing',
    hairStyle: 'short',
  });
  s2.position.set(-0.9, 0, 1.9);
  s2.rotation.y = -0.3;
  group.add(s2);

  const s3 = buildLowPolyStudent(tracker, 0x3ec1d3, 0x2d3748, 0x221712, {
    pose: 'waving',
    hairStyle: 'curly',
    skinColor: 0xd99b72,
  });
  s3.position.set(0.3, 0, 3.3);
  s3.rotation.y = -2.4;
  group.add(s3);

  const s4 = buildLowPolyStudent(tracker, 0xe87b75, 0x6b7280, 0x3b261e, {
    pose: 'walking',
    hairStyle: 'short',
  });
  s4.position.set(2.3, 0, 3.2);
  s4.rotation.y = -1.9;
  group.add(s4);

  const s5 = buildLowPolyStudent(tracker, 0xfbcfe8, 0xd94e64, 0x2c1b18, {
    pose: 'standing',
    hairStyle: 'ponytail',
  });
  s5.position.set(3.8, 0, 4.1);
  s5.rotation.y = -2.6;
  group.add(s5);

  const s6 = buildLowPolyStudent(tracker, 0x94a3b8, 0x475569, 0x3b261e, {
    pose: 'walking',
    hairStyle: 'short',
  });
  s6.position.set(-0.1, 0, -0.4);
  s6.rotation.y = 0.4;
  group.add(s6);

  // Student sitting happily on the front-center wooden bench
  const sSitting = buildLowPolyStudent(tracker, 0xf59e0b, 0x4b5563, 0x3b261e, {
    pose: 'sitting',
    hairStyle: 'short',
  });
  sSitting.position.set(-1.8, 0.08, 5.15);
  sSitting.rotation.y = 0.08;
  group.add(sSitting);

  // Girl running near the swings
  const sSwingKid = buildLowPolyStudent(tracker, 0xe6586e, 0x374151, 0x221712, {
    pose: 'walking',
    hairStyle: 'ponytail',
  });
  sSwingKid.position.set(-1.1, 0, -2.0);
  sSwingKid.rotation.y = -0.8;
  group.add(sSwingKid);

  const updateAnimation = (elapsedTime: number) => {
    // Gentle playground swing motion
    swingPivot1.rotation.x = Math.sin(elapsedTime * 2.2) * 0.28;
    swingPivot2.rotation.x = -Math.sin(elapsedTime * 2.2) * 0.22;
  };

  const dispose = () => {
    disposableGeometries.forEach((g) => g.dispose());
    disposableMaterials.forEach((m) => m.dispose());
    disposableTextures.forEach((t) => t.dispose());
  };

  return {
    group,
    clickables,
    updateAnimation,
    dispose,
  };
}
