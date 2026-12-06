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
 * Builds the colorful low-poly isometric playground Main Hub directly inspired by
 * the user's reference illustration:
 * - Left Red-Roof Playhouse + Yellow Curved Slide -> 01. Variable Lab (Active)
 * - Right Twin-Tower Wooden Bridge + Orange & Teal Slides -> 02. Logic Lab (Roadmap)
 * - Back-Center A-Frame Swing Set -> 03. Loop Factory (Roadmap)
 * - Surrounded by faceted low-poly trees, bushes, flowers, park benches, and students.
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
  };
  const { trackGeo, trackMat } = tracker;

  // 1. Isometric Park Diorama Base (Cream border, warm sandy courtyard, green lawns)
  const baseDiorama = buildParkDioramaBase(tracker, 16);
  group.add(baseDiorama);

  // Shared playground wood and accent materials
  const woodPostMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x8f4e3b, roughness: 0.72 })
  );
  const woodDeckMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd99b66, roughness: 0.68 })
  );
  const yellowRailMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf7c948, roughness: 0.5 })
  );
  const redRoofMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe85d75,
      roughness: 0.45,
      flatShading: true,
    })
  );
  const creamRoofMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf7f4eb,
      roughness: 0.5,
      flatShading: true,
    })
  );
  const tealRailMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4cb5ae, roughness: 0.5 })
  );

  // ============================================================================
  // STRUCTURE 1: Left Red-Roof Playhouse + Yellow Slide (01. VARIABLE LAB)
  // ============================================================================
  const variablePlayhouse = new THREE.Group();
  variablePlayhouse.position.set(-4.3, 0, -1.8);
  variablePlayhouse.rotation.y = Math.PI / 10;

  // 4 Wooden corner posts
  const postGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 3.2, 8));
  [
    [-1.1, 1.6, -1.1],
    [1.1, 1.6, -1.1],
    [-1.1, 1.6, 1.1],
    [1.1, 1.6, 1.1],
  ].forEach(([px, py, pz]) => {
    const post = new THREE.Mesh(postGeo, woodPostMat);
    post.position.set(px, py, pz);
    post.castShadow = true;
    variablePlayhouse.add(post);
  });

  // Raised wooden deck platform
  const deck = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.5, 0.18, 2.5)),
    woodDeckMat
  );
  deck.position.y = 1.65;
  deck.castShadow = true;
  deck.receiveShadow = true;
  variablePlayhouse.add(deck);

  // Yellow wooden railings on left and back sides
  const railBarGeo = trackGeo(new THREE.BoxGeometry(2.3, 0.65, 0.12));
  const backRail = new THREE.Mesh(railBarGeo, yellowRailMat);
  backRail.position.set(0, 2.05, -1.1);
  backRail.castShadow = true;
  variablePlayhouse.add(backRail);

  const leftRail = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.12, 0.65, 2.3)),
    yellowRailMat
  );
  leftRail.position.set(-1.1, 2.05, 0);
  leftRail.castShadow = true;
  variablePlayhouse.add(leftRail);

  // Coral-Red Pyramid Roof (4-sided cone)
  const redRoofGeo = trackGeo(new THREE.ConeGeometry(2.15, 1.45, 4));
  const redRoof = new THREE.Mesh(redRoofGeo, redRoofMat);
  redRoof.position.y = 3.85;
  redRoof.rotation.y = Math.PI / 4;
  redRoof.castShadow = true;
  variablePlayhouse.add(redRoof);

  // Sunny Yellow Curved Slide extending forward into the courtyard
  const yellowSlide = buildCurvedSlide(tracker, 0xffb703, 1.65, 2.8, 0.82);
  yellowSlide.position.set(0.2, 0, 1.15);
  variablePlayhouse.add(yellowSlide);

  // Overhead Park Signboard for 01. Variable Lab
  const varLabTex = createHubPortalSignTexture(
    '01. VARIABLE LAB',
    'Rumah Pohon Variabel & Tipe Data C++',
    '#e85d75',
    true,
    maxAnisotropy
  );
  disposableTextures.push(varLabTex);
  const varSign = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.2, 1.2)),
    trackMat(new THREE.MeshBasicMaterial({ map: varLabTex, side: THREE.DoubleSide }))
  );
  varSign.position.set(0, 5.05, 0.2);
  variablePlayhouse.add(varSign);

  // Hitbox for clicking Variable Lab playhouse
  const varHitbox = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.6, 5.4, 4.8)),
    trackMat(new THREE.MeshBasicMaterial({ visible: false }))
  );
  varHitbox.position.set(0, 2.5, 0.8);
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
  logicComplex.position.set(3.2, 0, -1.2);
  logicComplex.rotation.y = -Math.PI / 12;

  // Main right pavilion with cream pyramid roof
  [
    [0.8, 1.6, -1.0],
    [2.8, 1.6, -1.0],
    [0.8, 1.6, 1.0],
    [2.8, 1.6, 1.0],
  ].forEach(([px, py, pz]) => {
    const post = new THREE.Mesh(postGeo, woodPostMat);
    post.position.set(px, py, pz);
    post.castShadow = true;
    logicComplex.add(post);
  });

  const rightDeck = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.3, 0.18, 2.3)),
    woodDeckMat
  );
  rightDeck.position.set(1.8, 1.65, 0);
  rightDeck.castShadow = true;
  logicComplex.add(rightDeck);

  const tealRail = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.1, 0.65, 0.12)),
    tealRailMat
  );
  tealRail.position.set(1.8, 2.05, -0.95);
  logicComplex.add(tealRail);

  const creamRoof = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(2.05, 1.4, 4)),
    creamRoofMat
  );
  creamRoof.position.set(1.8, 3.85, 0);
  creamRoof.rotation.y = Math.PI / 4;
  creamRoof.castShadow = true;
  logicComplex.add(creamRoof);

  // Elevated Wooden Bridge connecting to a left mini-tower (representing If-Else branching!)
  const bridgeDeck = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.4, 0.14, 1.1)),
    woodDeckMat
  );
  bridgeDeck.position.set(-0.4, 1.65, -0.2);
  bridgeDeck.castShadow = true;
  logicComplex.add(bridgeDeck);

  // Bridge wooden handrails
  const handrailGeo = trackGeo(new THREE.BoxGeometry(2.4, 0.08, 0.08));
  const handrailFront = new THREE.Mesh(handrailGeo, woodPostMat);
  handrailFront.position.set(-0.4, 2.25, 0.3);
  logicComplex.add(handrailFront);

  const handrailBack = new THREE.Mesh(handrailGeo, woodPostMat);
  handrailBack.position.set(-0.4, 2.25, -0.7);
  logicComplex.add(handrailBack);

  // Left bridge support tower posts
  [
    [-1.6, 1.25, -0.75],
    [-1.6, 1.25, 0.35],
  ].forEach(([px, py, pz]) => {
    const post = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.13, 0.13, 2.5, 8)),
      woodPostMat
    );
    post.position.set(px, py, pz);
    post.castShadow = true;
    logicComplex.add(post);
  });

  // Branch A: Orange Slide descending from the bridge junction
  const orangeSlide = buildCurvedSlide(tracker, 0xfb8500, 1.65, 2.6, 0.76);
  orangeSlide.position.set(-1.1, 0, 0.35);
  logicComplex.add(orangeSlide);

  // Branch B: Sky-Teal Slide descending from the right cream-roof tower
  const tealSlide = buildCurvedSlide(tracker, 0x3ec1d3, 1.65, 2.1, 0.68);
  tealSlide.position.set(2.2, 0, 1.05);
  tealSlide.rotation.y = Math.PI / 9;
  logicComplex.add(tealSlide);

  // Signboard for 02. Logic Lab
  const logicTex = createHubPortalSignTexture(
    '02. LOGIC LAB',
    'Jembatan Percabangan If-Else',
    '#fb8500',
    false,
    maxAnisotropy
  );
  disposableTextures.push(logicTex);
  const logicSign = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(3.1, 1.15)),
    trackMat(new THREE.MeshBasicMaterial({ map: logicTex, side: THREE.DoubleSide }))
  );
  logicSign.position.set(0.6, 4.95, 0);
  logicComplex.add(logicSign);

  const logicHitbox = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(5.2, 5.0, 4.2)),
    trackMat(new THREE.MeshBasicMaterial({ visible: false }))
  );
  logicHitbox.position.set(0.6, 2.4, 0.5);
  logicHitbox.userData = {
    interactiveType: 'hub-portal',
    actionId: 'locked-logic-lab',
    isUnlocked: false,
    title: '02. LOGIC LAB',
  };
  logicComplex.add(logicHitbox);
  clickables.push(logicHitbox);
  group.add(logicComplex);

  // ============================================================================
  // STRUCTURE 3: Back A-Frame Swing Set (03. LOOP FACTORY)
  // ============================================================================
  const swingSet = new THREE.Group();
  swingSet.position.set(-1.3, 0, -4.4);
  swingSet.rotation.y = Math.PI / 8;

  // Top cream crossbar with yellow end caps
  const swingTopBeam = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.8, 0.28, 0.28)),
    creamRoofMat
  );
  swingTopBeam.position.y = 2.65;
  swingTopBeam.castShadow = true;
  swingSet.add(swingTopBeam);

  // Support posts
  const swingPostL = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.1, 0.12, 2.7, 6)),
    woodPostMat
  );
  swingPostL.position.set(-1.25, 1.32, 0);
  swingPostL.castShadow = true;
  swingSet.add(swingPostL);

  const swingPostR = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.1, 0.12, 2.7, 6)),
    woodPostMat
  );
  swingPostR.position.set(1.25, 1.32, 0);
  swingPostR.castShadow = true;
  swingSet.add(swingPostR);

  // Animated Swing Pendulums (visually demonstrating loop repetition!)
  const createSwingPendulum = (offsetX: number, seatColor: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(offsetX, 2.6, 0);

    const ropeMat = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4 })
    );
    const ropeGeo = trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 1.75, 6));

    const ropeL = new THREE.Mesh(ropeGeo, ropeMat);
    ropeL.position.set(-0.22, -0.88, 0);
    pivot.add(ropeL);

    const ropeR = new THREE.Mesh(ropeGeo, ropeMat);
    ropeR.position.set(0.22, -0.88, 0);
    pivot.add(ropeR);

    const seat = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.56, 0.08, 0.26)),
      trackMat(new THREE.MeshStandardMaterial({ color: seatColor, roughness: 0.4 }))
    );
    seat.position.set(0, -1.75, 0);
    seat.castShadow = true;
    pivot.add(seat);

    swingSet.add(pivot);
    return pivot;
  };

  const swingPivot1 = createSwingPendulum(-0.55, 0xf7f4eb);
  const swingPivot2 = createSwingPendulum(0.55, 0xe85d75);

  const loopTex = createHubPortalSignTexture(
    '03. LOOP FACTORY',
    'Ayunan Perulangan For & While',
    '#2a9d8f',
    false,
    maxAnisotropy
  );
  disposableTextures.push(loopTex);
  const loopSign = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.9, 1.05)),
    trackMat(new THREE.MeshBasicMaterial({ map: loopTex, side: THREE.DoubleSide }))
  );
  loopSign.position.set(0, 3.65, 0);
  swingSet.add(loopSign);

  const loopHitbox = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(3.2, 4.2, 1.8)),
    trackMat(new THREE.MeshBasicMaterial({ visible: false }))
  );
  loopHitbox.position.set(0, 2.0, 0);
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
  // PARK TREES, BUSHES, FLOWERS, ROCKS, BENCHES & LOW-POLY STUDENTS
  // ============================================================================
  // Back-left lush green trees
  const tree1 = buildLowPolyTree(tracker, [0x78c643, 0x99dc57, 0x4b9b3e], 1.25);
  tree1.position.set(-6.4, 0, -5.6);
  group.add(tree1);

  const tree2 = buildLowPolyTree(tracker, [0x51a345, 0x76c442, 0x3b8238], 1.05);
  tree2.position.set(-3.6, 0, -6.4);
  group.add(tree2);

  // Back-center-right golden-yellow and lime trees (just like top-center of reference image!)
  const tree3 = buildLowPolyTree(tracker, [0xf4c430, 0xfae06b, 0x92d14f], 1.3);
  tree3.position.set(1.1, 0, -5.9);
  group.add(tree3);

  const tree4 = buildLowPolyTree(tracker, [0x72be44, 0xa3df58, 0x4c9a3f], 0.95);
  tree4.position.set(-6.7, 0, -1.5);
  group.add(tree4);

  // Shrubs & flowering bushes around the perimeter
  const bush1 = buildLowPolyBush(tracker, 0x56a844, 0xe85d75, 1.15);
  bush1.position.set(-5.8, 0, 5.6);
  group.add(bush1);

  const bush2 = buildLowPolyBush(tracker, 0x8ad049, 0xf7c948, 0.95);
  bush2.position.set(-0.4, 0, -6.1);
  group.add(bush2);

  const bush3 = buildLowPolyBush(tracker, 0x92d14f, undefined, 1.1);
  bush3.position.set(3.8, 0, -5.5);
  group.add(bush3);

  const bush4 = buildLowPolyBush(tracker, 0x4a963d, 0xe85d75, 0.9);
  bush4.position.set(-6.8, 0, 2.2);
  group.add(bush4);

  // Faceted Low-Poly Rocks
  const rocks1 = buildLowPolyRockCluster(tracker, 1.0);
  rocks1.position.set(0.5, 0, -2.5);
  group.add(rocks1);

  const rocks2 = buildLowPolyRockCluster(tracker, 1.15);
  rocks2.position.set(5.9, 0, 1.6);
  rocks2.rotation.y = 1.2;
  group.add(rocks2);

  // 3 Wooden Park Benches matching the reference layout
  const benchBack = buildParkBench(tracker, 1.0);
  benchBack.position.set(-1.1, 0, -3.1);
  benchBack.rotation.y = Math.PI / 8;
  group.add(benchBack);

  const benchFrontLeft = buildParkBench(tracker, 1.05);
  benchFrontLeft.position.set(-5.2, 0, 3.3);
  benchFrontLeft.rotation.y = Math.PI / 2;
  group.add(benchFrontLeft);

  const benchFrontCenter = buildParkBench(tracker, 0.85);
  benchFrontCenter.position.set(-1.8, 0, 5.2);
  benchFrontCenter.rotation.y = 0.1;
  group.add(benchFrontCenter);

  // Right corner park lamp post
  const lampPost = buildParkLampPost(tracker);
  lampPost.position.set(7.3, 0, 1.8);
  group.add(lampPost);

  // Stylized Low-Poly Student Characters playing & exploring the courtyard
  const student1 = buildLowPolyStudent(tracker, 0xf7c948, 0x4a5568);
  student1.position.set(-2.6, 0, 2.6);
  student1.rotation.y = 0.6;
  group.add(student1);

  const student2 = buildLowPolyStudent(tracker, 0x3ec1d3, 0x2d3748);
  student2.position.set(-0.3, 0, 2.9);
  student2.rotation.y = -0.8;
  group.add(student2);

  const student3 = buildLowPolyStudent(tracker, 0xe85d75, 0xf7f4eb);
  student3.position.set(2.1, 0, 3.4);
  student3.rotation.y = -2.2;
  group.add(student3);

  const student4 = buildLowPolyStudent(tracker, 0xf7f4eb, 0xe85d75);
  student4.position.set(-1.2, 0, 0.7);
  student4.rotation.y = 0.3;
  group.add(student4);

  const updateAnimation = (elapsedTime: number) => {
    // Gentle playground swing motion + floating signboard bob
    swingPivot1.rotation.x = Math.sin(elapsedTime * 2.2) * 0.28;
    swingPivot2.rotation.x = -Math.sin(elapsedTime * 2.2) * 0.22;
    varSign.position.y = 5.05 + Math.sin(elapsedTime * 2.4) * 0.08;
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
