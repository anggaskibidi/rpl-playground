import * as THREE from 'three';
import { LogicLabState } from '@/types/learning';
import { evaluateLogicState } from '@/features/logic-lab/logic-evaluator';
import {
  createLogicGateSignTexture,
  createLogicPedestalSignTexture,
} from '@/components/scene/procedural-textures';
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

export interface LogicLabSceneRig {
  group: THREE.Group;
  clickables: THREE.Object3D[];
  syncWithLogicState: (state: LogicLabState) => void;
  triggerMarbleLaunch: () => void;
  updateAnimation: (elapsedTime: number, delta: number) => void;
  dispose: () => void;
}

/**
 * Helper to create a grounded park signpost matching the playground aesthetic.
 */
function createSmallSignpost(
  tracker: PropTracker,
  texture: THREE.Texture,
  postMat: THREE.Material,
  width = 1.7,
  height = 0.74,
  postHeight = 1.05
): { root: THREE.Group; faceMat: THREE.MeshBasicMaterial } {
  const { trackGeo, trackMat } = tracker;
  const root = new THREE.Group();

  const post = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.055, 0.065, postHeight, 6)),
    postMat
  );
  post.position.y = postHeight / 2;
  post.castShadow = true;
  root.add(post);

  const boardCenterY = postHeight + height * 0.1;
  const frame = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(width + 0.09, height + 0.09, 0.07)),
    postMat
  );
  frame.position.set(0, boardCenterY, -0.03);
  frame.castShadow = true;
  root.add(frame);

  const faceMat = trackMat(new THREE.MeshBasicMaterial({ map: texture }));
  const face = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(width, height)), faceMat);
  face.position.set(0, boardCenterY, 0.01);
  root.add(face);

  return { root, faceMat };
}

/**
 * Builds the colorful low-poly 3D arena for 02. LOGIC LAB:
 * - Elevated wooden decision bridge with live C++ condition signboard & glowing signal crystal
 * - Mechanical wooden diverter arm swinging smoothly toward IF (left) or ELSE (right)
 * - Left Orange Curved Slide -> Jalur IF (TRUE) with celebratory green flag
 * - Right Teal Curved Slide -> Jalur ELSE (FALSE) with calm park bench landing
 * - Animated golden park marble gliding down whichever slide matches the live condition
 * - 3 clickable front pedestals: Height Meter (tinggiBadan), Operator Switch (&& / ||), Ticket Gate (punyaTiket)
 */
export function buildLogicLabScene(
  initialState: LogicLabState,
  maxAnisotropy = 4
): LogicLabSceneRig {
  const group = new THREE.Group();
  group.name = 'LogicLabGroup';
  const clickables: THREE.Object3D[] = [];
  const disposableGeometries: THREE.BufferGeometry[] = [];
  const disposableMaterials: THREE.Material[] = [];
  const disposableTextures: THREE.Texture[] = [];
  const dynamicTextures = new Map<string, THREE.Texture>();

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

  const setDynamicTexture = (
    key: string,
    material: THREE.MeshBasicMaterial,
    newTex: THREE.Texture
  ) => {
    const prev = dynamicTextures.get(key);
    if (prev) prev.dispose();
    dynamicTextures.set(key, newTex);
    material.map = newTex;
    material.needsUpdate = true;
  };

  // 1. Isometric Park Diorama Base
  const baseDiorama = buildParkDioramaBase(tracker, 16, maxAnisotropy);
  group.add(baseDiorama);

  // Shared materials with varied roughness/warmth
  const woodPostMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x7c404b, roughness: 0.78 })
  );
  const woodDeckMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd99b66, roughness: 0.7 })
  );
  const creamMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf7f3ea, roughness: 0.5, flatShading: true })
  );
  const orangeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf58a24, roughness: 0.42, flatShading: true })
  );
  const tealMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x45b8c7, roughness: 0.42, flatShading: true })
  );
  const yellowMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffc024, roughness: 0.36 })
  );
  const greenMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3a873e, roughness: 0.4, flatShading: true })
  );
  const coralMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe6586e, roughness: 0.44, flatShading: true })
  );

  // ============================================================================
  // HERO STRUCTURE: Twin-Slide Decision Bridge (Center-Back)
  // ============================================================================
  const bridgeComplex = new THREE.Group();
  bridgeComplex.position.set(0, 0, -2.95);

  // 6 sturdy vertical support posts
  const postGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.16, 2.05, 8));
  [
    [-2.75, 1.0, -1.0],
    [0, 1.0, -1.0],
    [2.75, 1.0, -1.0],
    [-2.75, 1.0, 0.9],
    [0, 1.0, 0.9],
    [2.75, 1.0, 0.9],
  ].forEach(([px, py, pz]) => {
    const post = new THREE.Mesh(postGeo, woodPostMat);
    post.position.set(px, py, pz);
    post.castShadow = true;
    bridgeComplex.add(post);
  });

  // Main elevated wooden deck spanning both slide heads
  const mainDeck = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(6.0, 0.22, 2.2)),
    woodDeckMat
  );
  mainDeck.position.set(0, 1.96, -0.05);
  mainDeck.castShadow = true;
  mainDeck.receiveShadow = true;
  bridgeComplex.add(mainDeck);

  // Back safety rail across the full bridge
  const backRailBar = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(5.9, 0.1, 0.1)),
    creamMat
  );
  backRailBar.position.set(0, 2.75, -1.05);
  backRailBar.castShadow = true;
  bridgeComplex.add(backRailBar);

  const slatGeo = trackGeo(new THREE.BoxGeometry(0.07, 0.72, 0.07));
  for (let i = 0; i < 13; i++) {
    const slat = new THREE.Mesh(slatGeo, woodPostMat);
    slat.position.set(-2.7 + i * 0.45, 2.4, -1.05);
    slat.castShadow = true;
    bridgeComplex.add(slat);
  }

  // Left Pavilion Roof (Orange-accented IF Roof)
  const roofTallPosts = trackGeo(new THREE.CylinderGeometry(0.1, 0.1, 1.45, 8));
  [
    [-2.75, 2.7, -0.95],
    [-1.25, 2.7, -0.95],
    [-2.75, 2.7, 0.85],
    [-1.25, 2.7, 0.85],
  ].forEach(([px, py, pz]) => {
    const p = new THREE.Mesh(roofTallPosts, woodPostMat);
    p.position.set(px, py, pz);
    p.castShadow = true;
    bridgeComplex.add(p);
  });

  const leftRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.55, 1.15, 4)), orangeMat);
  leftRoof.position.set(-2.0, 3.92, -0.05);
  leftRoof.rotation.y = Math.PI / 4;
  leftRoof.castShadow = true;
  bridgeComplex.add(leftRoof);

  // Right Pavilion Roof (Cream + Teal ELSE Roof)
  [
    [1.25, 2.7, -0.95],
    [2.75, 2.7, -0.95],
    [1.25, 2.7, 0.85],
    [2.75, 2.7, 0.85],
  ].forEach(([px, py, pz]) => {
    const p = new THREE.Mesh(roofTallPosts, woodPostMat);
    p.position.set(px, py, pz);
    p.castShadow = true;
    bridgeComplex.add(p);
  });

  const rightRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.55, 1.15, 4)), creamMat);
  rightRoof.position.set(2.0, 3.92, -0.05);
  rightRoof.rotation.y = Math.PI / 4;
  rightRoof.castShadow = true;
  bridgeComplex.add(rightRoof);

  // Center Decision Gate Arch + Live Condition Signboard + Glowing Signal Crystal (cleanly above roofs!)
  const archPostGeo = trackGeo(new THREE.CylinderGeometry(0.1, 0.11, 2.75, 8));
  [-1.12, 1.12].forEach((ax) => {
    const ap = new THREE.Mesh(archPostGeo, woodPostMat);
    ap.position.set(ax, 3.34, 0.05);
    ap.castShadow = true;
    bridgeComplex.add(ap);
  });

  const gateBoardBack = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.15, 1.56, 0.16)),
    woodPostMat
  );
  gateBoardBack.position.set(0, 5.42, 0.05);
  gateBoardBack.castShadow = true;
  bridgeComplex.add(gateBoardBack);

  const gateSignMat = trackMat(new THREE.MeshBasicMaterial());
  const gateSignFace = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(3.98, 1.44)), gateSignMat);
  gateSignFace.position.set(0, 5.42, 0.14);
  bridgeComplex.add(gateSignFace);

  // Glowing Signal Crystal atop the condition gate
  const signalCrystalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3a873e,
      emissive: 0x3a873e,
      emissiveIntensity: 0.45,
      roughness: 0.2,
      flatShading: true,
    })
  );
  const signalCrystal = new THREE.Mesh(
    trackGeo(new THREE.OctahedronGeometry(0.42, 0)),
    signalCrystalMat
  );
  signalCrystal.position.set(0, 6.58, 0.05);
  signalCrystal.castShadow = true;
  bridgeComplex.add(signalCrystal);

  // Mechanical Wooden Diverter Gate on the Bridge Deck (swings smoothly left or right!)
  const diverterPivot = new THREE.Group();
  diverterPivot.position.set(0, 2.26, -0.55);

  const diverterHub = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.24, 0.28, 0.34, 8)),
    yellowMat
  );
  diverterHub.castShadow = true;
  diverterPivot.add(diverterHub);

  const diverterBlade = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.18, 0.28, 1.35)),
    coralMat
  );
  diverterBlade.position.set(0, 0.04, 0.6);
  diverterBlade.castShadow = true;
  diverterPivot.add(diverterBlade);
  bridgeComplex.add(diverterPivot);

  // LEFT SLIDE: IF (TRUE) Orange Curved Slide
  const ifSlide = buildCurvedSlide(tracker, 0xf58a24, 1.96, 3.05, 0.94);
  ifSlide.position.set(-2.0, 0, 1.0);
  bridgeComplex.add(ifSlide);

  // RIGHT SLIDE: ELSE (FALSE) Teal Curved Slide
  const elseSlide = buildCurvedSlide(tracker, 0x45b8c7, 1.96, 3.05, 0.94);
  elseSlide.position.set(2.0, 0, 1.0);
  bridgeComplex.add(elseSlide);

  // Landing Mats at bottom of both slides (disjoint Y = 0.03)
  const ifMatRingMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x3a873e,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
    })
  );
  const ifPad = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(1.15, 24)), ifMatRingMat);
  ifPad.rotation.x = -Math.PI / 2;
  ifPad.position.set(-2.0, 0.035, 4.15);
  bridgeComplex.add(ifPad);

  const elseMatRingMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xe6586e,
      transparent: true,
      opacity: 0.3,
      side: THREE.DoubleSide,
    })
  );
  const elsePad = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(1.15, 24)), elseMatRingMat);
  elsePad.rotation.x = -Math.PI / 2;
  elsePad.position.set(2.0, 0.035, 4.15);
  bridgeComplex.add(elsePad);

  // Celebratory Green Flag beside IF landing
  const flagPole = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.045, 0.055, 2.2, 6)),
    creamMat
  );
  flagPole.position.set(-3.35, 1.1, 4.1);
  flagPole.castShadow = true;
  bridgeComplex.add(flagPole);

  const flagPennant = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(0.36, 0.85, 3)),
    greenMat
  );
  flagPennant.rotation.z = -Math.PI / 2;
  flagPennant.position.set(-2.95, 1.95, 4.1);
  flagPennant.castShadow = true;
  bridgeComplex.add(flagPennant);

  // Grounded IF / ELSE Branch Signs beside each landing pad (clear of flag & students)
  const ifBranchTex = createLogicPedestalSignTexture(
    'JALUR IF (TRUE)',
    'NAIK WAHANA!',
    'Blok if { ... } dijalankan',
    '#f58a24',
    maxAnisotropy
  );
  disposableTextures.push(ifBranchTex);
  const ifSign = createSmallSignpost(tracker, ifBranchTex, woodPostMat, 1.65, 0.72, 0.85);
  ifSign.root.position.set(-4.35, 0, 3.35);
  ifSign.root.rotation.y = Math.PI / 8;
  bridgeComplex.add(ifSign.root);

  const elseBranchTex = createLogicPedestalSignTexture(
    'JALUR ELSE (FALSE)',
    'AREA TUNGGU',
    'Blok else { ... } dijalankan',
    '#45b8c7',
    maxAnisotropy
  );
  disposableTextures.push(elseBranchTex);
  const elseSign = createSmallSignpost(tracker, elseBranchTex, woodPostMat, 1.65, 0.72, 0.85);
  elseSign.root.position.set(4.35, 0, 3.35);
  elseSign.root.rotation.y = -Math.PI / 8;
  bridgeComplex.add(elseSign.root);

  // Animated Test Marble (composite 3-part park ball) rolling down active branch!
  const testMarble = new THREE.Group();
  const marbleCore = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.32, 16, 12)),
    yellowMat
  );
  marbleCore.castShadow = true;
  testMarble.add(marbleCore);

  const marbleStripe = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.31, 0.055, 8, 20)),
    coralMat
  );
  testMarble.add(marbleStripe);

  const marbleShadow = new THREE.Mesh(
    trackGeo(new THREE.CircleGeometry(0.34, 16)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0x251d18,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      })
    )
  );
  marbleShadow.rotation.x = -Math.PI / 2;
  bridgeComplex.add(marbleShadow);
  bridgeComplex.add(testMarble);

  group.add(bridgeComplex);

  // ============================================================================
  // 3 CLICKABLE INTERACTIVE LOGIC PEDESTALS IN FRONT COURTYARD (z = 4.2)
  // ============================================================================
  const pedestalBaseGeo = trackGeo(new THREE.CylinderGeometry(0.95, 1.05, 0.24, 8));
  const pedestalHitboxGeo = trackGeo(new THREE.BoxGeometry(2.1, 3.2, 2.1));

  // --- Pedestal 1: Height Meter (tinggiBadan) ---
  const heightPedestal = new THREE.Group();
  heightPedestal.position.set(-4.5, 0, 4.95);

  const hBase = new THREE.Mesh(pedestalBaseGeo, creamMat);
  hBase.position.y = 0.12;
  hBase.receiveShadow = true;
  heightPedestal.add(hBase);

  const rulerBack = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.24, 2.05, 0.24)),
    woodPostMat
  );
  rulerBack.position.set(-0.28, 1.14, -0.12);
  rulerBack.castShadow = true;
  heightPedestal.add(rulerBack);

  // Threshold 120cm marker ring
  const thresholdMarker = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.85, 0.08, 0.34)),
    coralMat
  );
  thresholdMarker.position.set(0.02, 1.24, -0.12);
  heightPedestal.add(thresholdMarker);

  // Rising yellow height bar scaled smoothly by tinggiBadan
  const heightBarGeo = trackGeo(new THREE.BoxGeometry(0.46, 1.85, 0.46));
  heightBarGeo.translate(0, 0.925, 0);
  const heightBarMesh = new THREE.Mesh(heightBarGeo, yellowMat);
  heightBarMesh.position.set(0.18, 0.24, 0.04);
  heightBarMesh.castShadow = true;
  heightPedestal.add(heightBarMesh);

  const heightSign = createSmallSignpost(
    tracker,
    createLogicPedestalSignTexture('TINGGI BADAN', '135 cm', 'Klik +15 cm', '#f58a24', maxAnisotropy),
    woodPostMat,
    1.62,
    0.72,
    0.66
  );
  heightSign.root.position.set(0, 0, 1.12);
  heightPedestal.add(heightSign.root);

  const heightHitbox = new THREE.Mesh(
    pedestalHitboxGeo,
    trackMat(new THREE.MeshBasicMaterial({ visible: false }))
  );
  heightHitbox.position.y = 1.4;
  heightHitbox.userData = {
    interactiveType: 'logic-control',
    controlId: 'height',
    label: 'Klik Totem Tinggi Badan untuk ubah tinggiBadan (+15 cm)',
  };
  heightPedestal.add(heightHitbox);
  clickables.push(heightHitbox);
  group.add(heightPedestal);

  // --- Pedestal 2: Operator Switch Totem (&& vs ||) ---
  const opPedestal = new THREE.Group();
  opPedestal.position.set(0, 0, 5.25);

  const opBase = new THREE.Mesh(pedestalBaseGeo, creamMat);
  opBase.position.y = 0.12;
  opBase.receiveShadow = true;
  opPedestal.add(opBase);

  const opCrystal = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.75, 0.75, 0.75)),
    tealMat
  );
  opCrystal.position.set(0, 0.92, -0.05);
  opCrystal.rotation.set(Math.PI / 4, Math.PI / 4, 0);
  opCrystal.castShadow = true;
  opPedestal.add(opCrystal);

  const opSign = createSmallSignpost(
    tracker,
    createLogicPedestalSignTexture('OPERATOR LOGIKA', '&& (DAN)', 'Klik tukar && / ||', '#2a9d8f', maxAnisotropy),
    woodPostMat,
    1.7,
    0.72,
    0.66
  );
  opSign.root.position.set(0, 0, 1.12);
  opPedestal.add(opSign.root);

  const opHitbox = new THREE.Mesh(
    pedestalHitboxGeo,
    trackMat(new THREE.MeshBasicMaterial({ visible: false }))
  );
  opHitbox.position.y = 1.4;
  opHitbox.userData = {
    interactiveType: 'logic-control',
    controlId: 'operator',
    label: 'Klik Totem Operator untuk tukar && (DAN) dan || (ATAU)',
  };
  opPedestal.add(opHitbox);
  clickables.push(opHitbox);
  group.add(opPedestal);

  // --- Pedestal 3: Ticket Gate (punyaTiket) ---
  const ticketPedestal = new THREE.Group();
  ticketPedestal.position.set(4.5, 0, 4.95);

  const tBase = new THREE.Mesh(pedestalBaseGeo, creamMat);
  tBase.position.y = 0.12;
  tBase.receiveShadow = true;
  ticketPedestal.add(tBase);

  const tPost = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.32, 1.25, 0.32)),
    woodPostMat
  );
  tPost.position.set(-0.32, 0.74, -0.06);
  tPost.castShadow = true;
  ticketPedestal.add(tPost);

  const ticketOrbMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3a873e, roughness: 0.3, flatShading: true })
  );
  const ticketOrb = new THREE.Mesh(
    trackGeo(new THREE.DodecahedronGeometry(0.24, 0)),
    ticketOrbMat
  );
  ticketOrb.position.set(-0.32, 1.56, -0.06);
  ticketOrb.castShadow = true;
  ticketPedestal.add(ticketOrb);

  const ticketArmPivot = new THREE.Group();
  ticketArmPivot.position.set(-0.22, 1.05, -0.06);
  const ticketArmMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x3a873e, roughness: 0.4 }));
  const ticketArm = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.15, 0.14, 0.14)),
    ticketArmMat
  );
  ticketArm.position.set(0.55, 0, 0);
  ticketArm.castShadow = true;
  ticketArmPivot.add(ticketArm);
  ticketPedestal.add(ticketArmPivot);

  const ticketSign = createSmallSignpost(
    tracker,
    createLogicPedestalSignTexture('PUNYA TIKET', 'true', 'Klik tukar true / false', '#3a873e', maxAnisotropy),
    woodPostMat,
    1.62,
    0.72,
    0.66
  );
  ticketSign.root.position.set(0, 0, 1.12);
  ticketPedestal.add(ticketSign.root);

  const ticketHitbox = new THREE.Mesh(
    pedestalHitboxGeo,
    trackMat(new THREE.MeshBasicMaterial({ visible: false }))
  );
  ticketHitbox.position.y = 1.4;
  ticketHitbox.userData = {
    interactiveType: 'logic-control',
    controlId: 'ticket',
    label: 'Klik Gerbang Tiket untuk tukar punyaTiket (true / false)',
  };
  ticketPedestal.add(ticketHitbox);
  clickables.push(ticketHitbox);
  group.add(ticketPedestal);

  // ============================================================================
  // SURROUNDING PARK TREES, BUSHES, BENCHES & SPECTATOR STUDENTS
  // ============================================================================
  const treeL1 = buildLowPolyTree(tracker, [0x99d944, 0xc3e856, 0x56a33e], 1.25);
  treeL1.position.set(-6.3, 0, -5.4);
  group.add(treeL1);

  const treeC = buildLowPolyTree(tracker, [0xf3c633, 0xfbe16f, 0x9bd24d], 1.3);
  treeC.position.set(0.2, 0, -6.1);
  group.add(treeC);

  const treeR1 = buildLowPolyTree(tracker, [0x58a741, 0x86cc48, 0x3f8436], 1.18);
  treeR1.position.set(6.2, 0, -5.2);
  group.add(treeR1);

  const bushL = buildLowPolyBush(tracker, 0x56a844, 0xe85d75, 1.15);
  bushL.position.set(-6.6, 0, 1.5);
  group.add(bushL);

  const bushR = buildLowPolyBush(tracker, 0x8ad049, 0xf7c948, 1.05);
  bushR.position.set(6.5, 0, 1.2);
  group.add(bushR);

  const rocksBack = buildLowPolyRockCluster(tracker, 1.05);
  rocksBack.position.set(-5.8, 0, -1.8);
  group.add(rocksBack);

  const waitBench = buildParkBench(tracker, 0.92);
  waitBench.position.set(5.45, 0, 1.35);
  waitBench.rotation.y = -Math.PI / 2;
  group.add(waitBench);

  const lamp = buildParkLampPost(tracker);
  lamp.position.set(7.1, 0, -1.2);
  group.add(lamp);

  // Cheerful low-poly student spectators watching the IF / ELSE slides!
  const studentIf = buildLowPolyStudent(tracker, 0xf7c948, 0x2d3748, 0x3b261e, {
    pose: 'waving',
    hairStyle: 'short',
  });
  studentIf.position.set(-5.65, 0, 1.85);
  studentIf.rotation.y = 1.15;
  group.add(studentIf);

  const studentElse = buildLowPolyStudent(tracker, 0x3ec1d3, 0x4b5563, 0x221712, {
    pose: 'sitting',
    hairStyle: 'ponytail',
  });
  studentElse.position.set(5.42, 0.08, 1.35);
  studentElse.rotation.y = -Math.PI / 2;
  group.add(studentElse);

  // ============================================================================
  // ANIMATION & STATE SYNC
  // ============================================================================
  let activeFinalResult = true;
  let targetHeightScale = 0.68;
  let currentHeightScale = 0.68;
  let ticketOpenState = true;
  let marbleProgress = 0;
  let lastSyncKey = '';

  const syncWithLogicState = (state: LogicLabState) => {
    const evalResult = evaluateLogicState(state);
    activeFinalResult = evalResult.finalResult;
    ticketOpenState = state.punyaTiket;
    targetHeightScale = Math.max(0.15, Math.min(1.05, (state.tinggiBadan - 70) / 95));

    // Update Signal Crystal & Landing Pad Highlights
    const signalColorHex = evalResult.finalResult ? 0x3a873e : 0xe6586e;
    signalCrystalMat.color.setHex(signalColorHex);
    signalCrystalMat.emissive.setHex(signalColorHex);
    ifMatRingMat.opacity = evalResult.finalResult ? 0.92 : 0.24;
    elseMatRingMat.opacity = evalResult.finalResult ? 0.24 : 0.92;

    // Update Ticket Gate Colors
    const ticketHex = state.punyaTiket ? 0x3a873e : 0xe6586e;
    ticketOrbMat.color.setHex(ticketHex);
    ticketArmMat.color.setHex(ticketHex);

    const syncKey = `${state.tinggiBadan}:${state.comparisonOp}:${state.logicalOp}:${state.punyaTiket}:${state.negateTicket}`;
    if (syncKey !== lastSyncKey) {
      lastSyncKey = syncKey;

      setDynamicTexture(
        'gate',
        gateSignMat,
        createLogicGateSignTexture(evalResult, maxAnisotropy)
      );

      setDynamicTexture(
        'height',
        heightSign.faceMat,
        createLogicPedestalSignTexture(
          `KIRI: ${evalResult.leftResult ? 'TRUE' : 'FALSE'}`,
          `${state.tinggiBadan} cm`,
          `Syarat ${state.comparisonOp} ${state.batasTinggi} (Klik)`,
          evalResult.leftResult ? '#3a873e' : '#e6586e',
          maxAnisotropy
        )
      );

      setDynamicTexture(
        'operator',
        opSign.faceMat,
        createLogicPedestalSignTexture(
          'OPERATOR LOGIKA',
          state.logicalOp === '&&' ? '&& (DAN)' : '|| (ATAU)',
          state.logicalOp === '&&' ? 'Keduanya wajib true' : 'Salah satu true cukup',
          '#2a9d8f',
          maxAnisotropy
        )
      );

      setDynamicTexture(
        'ticket',
        ticketSign.faceMat,
        createLogicPedestalSignTexture(
          `KANAN: ${evalResult.rightResult ? 'TRUE' : 'FALSE'}`,
          state.negateTicket ? `!${state.punyaTiket}` : `${state.punyaTiket}`,
          state.negateTicket ? 'Negasi (!) aktif' : 'Klik tukar tiket',
          evalResult.rightResult ? '#3a873e' : '#e6586e',
          maxAnisotropy
        )
      );

      // Re-launch marble smoothly whenever condition updates so student immediately sees the route!
      marbleProgress = 0;
    }
  };

  const triggerMarbleLaunch = () => {
    marbleProgress = 0;
  };

  syncWithLogicState(initialState);

  const updateAnimation = (elapsedTime: number, delta: number) => {
    // 1. Diverter arm smoothly swings toward IF (left, -0.58 rad) or ELSE (right, +0.58 rad)
    const targetDiverterAngle = activeFinalResult ? -0.58 : 0.58;
    diverterPivot.rotation.y = THREE.MathUtils.damp(
      diverterPivot.rotation.y,
      targetDiverterAngle,
      8,
      delta
    );

    // 2. Signal crystal bob & spin
    signalCrystal.rotation.y = elapsedTime * (activeFinalResult ? 2.1 : 0.8);
    signalCrystal.position.y = 6.58 + Math.sin(elapsedTime * 3.0) * 0.08;

    // 3. Operator block gentle rotation
    opCrystal.rotation.y = elapsedTime * 1.1;

    // 4. Height meter bar smooth damping
    currentHeightScale = THREE.MathUtils.damp(currentHeightScale, targetHeightScale, 8, delta);
    heightBarMesh.scale.y = currentHeightScale;

    // 5. Ticket gate barrier arm swing
    const targetTicketAngle = ticketOpenState ? Math.PI * 0.38 : 0;
    ticketArmPivot.rotation.z = THREE.MathUtils.damp(
      ticketArmPivot.rotation.z,
      targetTicketAngle,
      8,
      delta
    );
    ticketOrb.rotation.y = elapsedTime * 1.5;

    // 6. Test Marble continuous journey: bridge deck -> diverter -> active curved slide -> landing pad
    marbleProgress += delta * 0.34;
    if (marbleProgress > 1.22) {
      marbleProgress = 0;
    }

    const branchSign = activeFinalResult ? -1 : 1; // -1 = Left IF orange slide, +1 = Right ELSE teal slide
    const t = Math.min(1, marbleProgress);
    let mx = 0;
    let my = 2.38;
    let mz = -0.35;

    if (t < 0.28) {
      // Phase A: Gliding horizontally from center junction to chosen slide top
      const p = t / 0.28;
      mx = THREE.MathUtils.lerp(0, branchSign * 2.0, p);
      my = 2.38 + Math.sin(p * Math.PI) * 0.08;
      mz = THREE.MathUtils.lerp(-0.25, 1.0, p);
    } else if (t < 0.84) {
      // Phase B: Sliding down the S-curve profile of buildCurvedSlide (height 1.96, run 3.05)
      const p = (t - 0.28) / 0.56;
      mx = branchSign * 2.0;
      const slideY = 1.96 * (1 - 3 * p * p + 2 * p * p * p);
      my = slideY + 0.36;
      mz = 1.0 + p * 3.05;
    } else {
      // Phase C: Happy bounce at landing pad
      const p = (t - 0.84) / 0.16;
      mx = branchSign * 2.0;
      my = 0.35 + Math.abs(Math.sin(p * Math.PI * 1.5)) * 0.22 * (1 - p);
      mz = 4.05 + p * 0.22;
    }

    testMarble.position.set(mx, my, mz);
    testMarble.rotation.x += delta * 6.0;
    marbleShadow.position.set(mx, 0.045, mz);
    const shadowScale = Math.max(0.45, 1 - (my - 0.35) * 0.22);
    marbleShadow.scale.set(shadowScale, shadowScale, 1);
  };

  const dispose = () => {
    disposableGeometries.forEach((g) => g.dispose());
    disposableMaterials.forEach((m) => m.dispose());
    disposableTextures.forEach((t) => t.dispose());
    dynamicTextures.forEach((t) => t.dispose());
    dynamicTextures.clear();
  };

  return {
    group,
    clickables,
    syncWithLogicState,
    triggerMarbleLaunch,
    updateAnimation,
    dispose,
  };
}
