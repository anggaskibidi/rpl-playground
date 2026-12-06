import * as THREE from 'three';
import { VariableSlot, VariableSlotId } from '@/types/learning';
import { createCapsuleLabelTexture } from '@/components/scene/procedural-textures';
import {
  buildCurvedSlide,
  buildLowPolyBush,
  buildLowPolyRockCluster,
  buildLowPolyTree,
  buildParkBench,
  buildParkDioramaBase,
  PropTracker,
} from '@/components/scene/park-props-builder';

export interface VariableLabSceneRig {
  group: THREE.Group;
  clickables: THREE.Object3D[];
  syncWithSlots: (
    slots: Record<VariableSlotId, VariableSlot>,
    selectedSlotId: VariableSlotId
  ) => void;
  updateAnimation: (elapsedTime: number, delta: number) => void;
  dispose: () => void;
}

interface StationMeshRefs {
  slotId: VariableSlotId;
  rootGroup: THREE.Group;
  selectionRing: THREE.Mesh;
  intTowerColumn?: THREE.Mesh;
  intFlagMesh?: THREE.Mesh;
  floatCarouselCanopy?: THREE.Group;
  stringBlocksGroup?: THREE.Group;
  boolBarrierArm?: THREE.Group;
  boolSignalOrb?: THREE.Mesh;
  labelBoard: THREE.Mesh;
  targetFillRatio: number;
  currentFillRatio: number;
  floatSpinSpeed: number;
  boolState: boolean;
  lastTextureKey: string;
}

export const CAPSULE_WORLD_POSITIONS: Record<VariableSlotId, [number, number, number]> = {
  score: [-4.6, 0, -0.3],
  speed: [-1.5, 0, -1.0],
  playerName: [1.6, 0, -1.0],
  isPortalReady: [4.6, 0, -0.3],
};

/**
 * Builds the 3D Variable Lab inside the sunny low-poly park playground diorama.
 * Each of the 4 C++ variable types is represented as a colorful interactive playground station:
 * 1. int (score)       -> Coral-Red & Yellow Slide Tower with vertical level totem
 * 2. float (speed)     -> Mint-Teal & Cream Spinning Park Carousel
 * 3. string (name)     -> Wooden Totem Arch with Rotating Colorful Letter Blocks
 * 4. bool (portal)     -> Park Barrier Gate & Signal Flag (Open = true, Closed = false)
 */
export function buildVariableLabScene(
  initialSlots: Record<VariableSlotId, VariableSlot>,
  initialSelectedId: VariableSlotId,
  _isSoftwareGl: boolean,
  maxAnisotropy = 4
): VariableLabSceneRig {
  const group = new THREE.Group();
  group.name = 'VariableLabGroup';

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

  // 1. Sunny Isometric Park Base + Low-Poly Trees, Bushes, Benches & Rocks
  const parkBase = buildParkDioramaBase(tracker, 16, maxAnisotropy);
  group.add(parkBase);

  const treeBackL = buildLowPolyTree(tracker, [0x78c643, 0x99dc57, 0x4b9b3e], 1.15);
  treeBackL.position.set(-6.4, 0, -5.6);
  group.add(treeBackL);

  const treeBackCenter = buildLowPolyTree(tracker, [0xf4c430, 0xfae06b, 0x92d14f], 1.2);
  treeBackCenter.position.set(0.2, 0, -5.8);
  group.add(treeBackCenter);

  const treeBackR = buildLowPolyTree(tracker, [0x51a345, 0x76c442, 0x3b8238], 1.1);
  treeBackR.position.set(6.1, 0, -5.4);
  group.add(treeBackR);

  const bushFL = buildLowPolyBush(tracker, 0x56a844, 0xe85d75, 1.05);
  bushFL.position.set(-6.2, 0, 5.4);
  group.add(bushFL);

  const bushBR = buildLowPolyBush(tracker, 0x8ad049, 0xf7c948, 1.0);
  bushBR.position.set(3.4, 0, -5.6);
  group.add(bushBR);

  const benchL = buildParkBench(tracker, 0.95);
  benchL.position.set(-6.1, 0, 1.8);
  benchL.rotation.y = Math.PI / 2;
  group.add(benchL);

  const rocksR = buildLowPolyRockCluster(tracker, 1.0);
  rocksR.position.set(6.2, 0, 2.5);
  group.add(rocksR);

  // Shared materials for the 4 playground variable stations
  const woodPostMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x8f4e3b, roughness: 0.7 })
  );
  const woodDeckMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd99b66, roughness: 0.65 })
  );
  const creamMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf7f4eb,
      roughness: 0.5,
      flatShading: true,
    })
  );

  const stationRefs: Record<VariableSlotId, StationMeshRefs> = {} as Record<
    VariableSlotId,
    StationMeshRefs
  >;

  const slotOrder: VariableSlotId[] = ['score', 'speed', 'playerName', 'isPortalReady'];
  const selectionRingGeo = trackGeo(new THREE.RingGeometry(1.3, 1.5, 24));
  const labelPlaneGeo = trackGeo(new THREE.PlaneGeometry(2.55, 1.28));
  const hitboxGeo = trackGeo(new THREE.BoxGeometry(2.6, 4.6, 2.4));

  slotOrder.forEach((slotId) => {
    const slot = initialSlots[slotId];
    const [posX, posY, posZ] = CAPSULE_WORLD_POSITIONS[slotId];
    const accentColor = new THREE.Color(slot.accentHex);

    const stationGroup = new THREE.Group();
    stationGroup.position.set(posX, posY, posZ);

    // Circular wooden & stone base pad
    const padGeo = trackGeo(new THREE.CylinderGeometry(1.25, 1.35, 0.22, 8));
    const padMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe6d2b5,
        roughness: 0.75,
        flatShading: true,
      })
    );
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.y = 0.11;
    pad.receiveShadow = true;
    stationGroup.add(pad);

    // Selection halo ring around base
    const selectionRingMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: accentColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: slotId === initialSelectedId ? 0.95 : 0.22,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      })
    );
    const selectionRing = new THREE.Mesh(selectionRingGeo, selectionRingMat);
    selectionRing.rotation.x = -Math.PI / 2;
    selectionRing.position.y = 0.03;
    stationGroup.add(selectionRing);

    const refs: StationMeshRefs = {
      slotId,
      rootGroup: stationGroup,
      selectionRing,
      labelBoard: null as unknown as THREE.Mesh,
      targetFillRatio: 0.25,
      currentFillRatio: 0.25,
      floatSpinSpeed: 2.5,
      boolState: false,
      lastTextureKey: '',
    };

    if (slot.type === 'int') {
      // ======================================================================
      // STATION 1 (int): Mini Slide Playhouse + Rising Level Column
      // ======================================================================
      const postGeo = trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 2.3, 6));
      [
        [-0.7, 1.25, -0.6],
        [0.7, 1.25, -0.6],
        [-0.7, 1.25, 0.6],
        [0.7, 1.25, 0.6],
      ].forEach(([px, py, pz]) => {
        const p = new THREE.Mesh(postGeo, woodPostMat);
        p.position.set(px, py, pz);
        p.castShadow = true;
        stationGroup.add(p);
      });

      const roof = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(1.25, 0.9, 4)),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xe85d75,
            roughness: 0.45,
            flatShading: true,
          })
        )
      );
      roof.position.y = 2.82;
      roof.rotation.y = Math.PI / 4;
      roof.castShadow = true;
      stationGroup.add(roof);

      // Rising sunny-yellow & coral score column inside the tower
      const colGeo = trackGeo(new THREE.BoxGeometry(0.78, 1.95, 0.78));
      colGeo.translate(0, 0.975, 0); // Bottom pivot
      const colMat = trackMat(
        new THREE.MeshStandardMaterial({
          color: 0xffb703,
          roughness: 0.35,
        })
      );
      const intTowerColumn = new THREE.Mesh(colGeo, colMat);
      intTowerColumn.position.y = 0.22;
      intTowerColumn.castShadow = true;
      stationGroup.add(intTowerColumn);

      // Mini yellow slide attached to front of int tower
      const miniSlide = buildCurvedSlide(tracker, 0xffb703, 1.15, 1.45, 0.52);
      miniSlide.position.set(0, 0.1, 0.65);
      stationGroup.add(miniSlide);

      refs.intTowerColumn = intTowerColumn;
    } else if (slot.type === 'float') {
      // ======================================================================
      // STATION 2 (float): Spinning Park Merry-Go-Round Carousel
      // ======================================================================
      const centerPole = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 2.6, 8)),
        woodPostMat
      );
      centerPole.position.y = 1.4;
      centerPole.castShadow = true;
      stationGroup.add(centerPole);

      const carouselGroup = new THREE.Group();
      carouselGroup.position.y = 0.35;

      // Rotating wooden platform turntable
      const turntable = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(1.02, 1.05, 0.16, 12)),
        woodDeckMat
      );
      turntable.castShadow = true;
      carouselGroup.add(turntable);

      // 4 Colorful safety handles / seats on the carousel
      const seatColors = [0xe85d75, 0xffb703, 0x2a9d8f, 0x52a447];
      seatColors.forEach((col, idx) => {
        const angle = (idx * Math.PI) / 2;
        const seat = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.36, 0.28, 0.28)),
          trackMat(new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 }))
        );
        seat.position.set(Math.cos(angle) * 0.65, 0.22, Math.sin(angle) * 0.65);
        seat.rotation.y = -angle;
        seat.castShadow = true;
        carouselGroup.add(seat);
      });

      // Teal & Cream Low-Poly Carousel Canopy
      const canopy = new THREE.Mesh(
        trackGeo(new THREE.ConeGeometry(1.22, 0.85, 8)),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0x2a9d8f,
            roughness: 0.45,
            flatShading: true,
          })
        )
      );
      canopy.position.y = 2.15;
      canopy.castShadow = true;
      carouselGroup.add(canopy);

      stationGroup.add(carouselGroup);
      refs.floatCarouselCanopy = carouselGroup;
    } else if (slot.type === 'string') {
      // ======================================================================
      // STATION 3 (string): Wooden Playground Arch with Rotating Toy Blocks
      // ======================================================================
      const archPostGeo = trackGeo(new THREE.BoxGeometry(0.22, 2.5, 0.22));
      const postL = new THREE.Mesh(archPostGeo, woodPostMat);
      postL.position.set(-0.85, 1.35, 0);
      postL.castShadow = true;
      stationGroup.add(postL);

      const postR = new THREE.Mesh(archPostGeo, woodPostMat);
      postR.position.set(0.85, 1.35, 0);
      postR.castShadow = true;
      stationGroup.add(postR);

      const topBeam = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(2.1, 0.28, 0.35)),
        creamMat
      );
      topBeam.position.set(0, 2.65, 0);
      topBeam.castShadow = true;
      stationGroup.add(topBeam);

      // 3 Stacked Colorful Toy Letter Cubes on an Abacus Rod
      const blocksGroup = new THREE.Group();
      blocksGroup.position.set(0, 1.4, 0);

      const blockColors = [0xffb703, 0xe85d75, 0x2a9d8f];
      const cubeGeo = trackGeo(new THREE.BoxGeometry(0.55, 0.5, 0.55));
      blockColors.forEach((col, idx) => {
        const cube = new THREE.Mesh(
          cubeGeo,
          trackMat(new THREE.MeshStandardMaterial({ color: col, roughness: 0.4 }))
        );
        cube.position.y = (idx - 1) * 0.58;
        cube.rotation.y = idx * 0.4;
        cube.castShadow = true;
        blocksGroup.add(cube);
      });

      stationGroup.add(blocksGroup);
      refs.stringBlocksGroup = blocksGroup;
    } else if (slot.type === 'bool') {
      // ======================================================================
      // STATION 4 (bool): Park Entrance Barrier Gate & Signal Orb
      // ======================================================================
      const hingePillar = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.38, 1.5, 0.38)),
        woodPostMat
      );
      hingePillar.position.set(-0.75, 0.85, 0);
      hingePillar.castShadow = true;
      stationGroup.add(hingePillar);

      const catchPillar = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.32, 1.1, 0.32)),
        woodPostMat
      );
      catchPillar.position.set(0.75, 0.65, 0);
      catchPillar.castShadow = true;
      stationGroup.add(catchPillar);

      // Pivoting Barrier Arm
      const barrierPivot = new THREE.Group();
      barrierPivot.position.set(-0.75, 1.25, 0);

      const armBar = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(1.65, 0.18, 0.16)),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xe85d75,
            roughness: 0.4,
          })
        )
      );
      armBar.position.set(0.75, 0, 0);
      armBar.castShadow = true;
      barrierPivot.add(armBar);

      stationGroup.add(barrierPivot);

      // Signal Beacon Orb on top of Hinge Pillar
      const signalOrb = new THREE.Mesh(
        trackGeo(new THREE.IcosahedronGeometry(0.28, 0)),
        trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xe85d75,
            roughness: 0.3,
            flatShading: true,
          })
        )
      );
      signalOrb.position.set(-0.75, 1.92, 0);
      signalOrb.castShadow = true;
      stationGroup.add(signalOrb);

      refs.boolBarrierArm = barrierPivot;
      refs.boolSignalOrb = signalOrb;
    }

    // Overhead Tactile Wooden Signboard
    const initialTex = createCapsuleLabelTexture(
      slot,
      slotId === initialSelectedId,
      maxAnisotropy
    );
    disposableTextures.push(initialTex);

    const labelMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: initialTex,
        side: THREE.DoubleSide,
      })
    );
    const labelBoard = new THREE.Mesh(labelPlaneGeo, labelMat);
    labelBoard.position.set(0, 3.85, 0.15);
    stationGroup.add(labelBoard);
    refs.labelBoard = labelBoard;

    // Invisible Hitbox for Raycasting
    const hitbox = new THREE.Mesh(
      hitboxGeo,
      trackMat(new THREE.MeshBasicMaterial({ visible: false }))
    );
    hitbox.position.set(0, 2.2, 0);
    hitbox.userData = {
      interactiveType: 'variable-capsule',
      slotId,
    };
    stationGroup.add(hitbox);
    clickables.push(hitbox);

    stationRefs[slotId] = refs;
    group.add(stationGroup);
  });

  const activeLabelTextures = new Map<VariableSlotId, THREE.Texture>();

  const syncWithSlots = (
    slots: Record<VariableSlotId, VariableSlot>,
    selectedSlotId: VariableSlotId
  ) => {
    slotOrder.forEach((slotId) => {
      const slot = slots[slotId];
      const ref = stationRefs[slotId];
      const isSelected = slotId === selectedSlotId;

      (ref.selectionRing.material as THREE.MeshBasicMaterial).opacity = isSelected
        ? 0.95
        : 0.24;

      if (slot.type === 'int') {
        const numeric = Math.max(0, Math.min(100, Number(slot.value)));
        ref.targetFillRatio = Math.max(0.1, numeric / 100);
      } else if (slot.type === 'float') {
        ref.floatSpinSpeed = Math.max(0.5, Number(slot.value));
      } else if (slot.type === 'string') {
        const len = String(slot.value).length;
        ref.targetFillRatio = Math.min(1.3, Math.max(0.75, 0.7 + len * 0.04));
      } else if (slot.type === 'bool') {
        const active = Boolean(slot.value);
        ref.boolState = active;
        if (ref.boolSignalOrb && ref.boolBarrierArm) {
          const orbMat = ref.boolSignalOrb.material as THREE.MeshStandardMaterial;
          orbMat.color.setHex(active ? 0x3a873e : 0xe85d75);
          const armMesh = ref.boolBarrierArm.children[0] as THREE.Mesh | undefined;
          if (armMesh) {
            (armMesh.material as THREE.MeshStandardMaterial).color.setHex(
              active ? 0x3a873e : 0xe85d75
            );
          }
        }
      }

      const textureKey = `${slot.name}:${slot.value}:${isSelected}`;
      if (ref.lastTextureKey !== textureKey) {
        ref.lastTextureKey = textureKey;
        const newTex = createCapsuleLabelTexture(slot, isSelected, maxAnisotropy);
        const prevTex = activeLabelTextures.get(slotId);
        if (prevTex) {
          prevTex.dispose();
        }
        activeLabelTextures.set(slotId, newTex);
        const labelMat = ref.labelBoard.material as THREE.MeshBasicMaterial;
        labelMat.map = newTex;
        labelMat.needsUpdate = true;
      }
    });
  };

  syncWithSlots(initialSlots, initialSelectedId);

  const updateAnimation = (elapsedTime: number, delta: number) => {
    // 1. int tower column height damping
    const scoreRef = stationRefs.score;
    scoreRef.currentFillRatio = THREE.MathUtils.damp(
      scoreRef.currentFillRatio,
      scoreRef.targetFillRatio,
      8,
      delta
    );
    if (scoreRef.intTowerColumn) {
      scoreRef.intTowerColumn.scale.y = scoreRef.currentFillRatio;
    }

    // 2. float carousel rotation proportional to float value
    const speedRef = stationRefs.speed;
    if (speedRef.floatCarouselCanopy) {
      speedRef.floatCarouselCanopy.rotation.y += delta * speedRef.floatSpinSpeed * 1.3;
    }

    // 3. string blocks scale & playful rotation
    const strRef = stationRefs.playerName;
    strRef.currentFillRatio = THREE.MathUtils.damp(
      strRef.currentFillRatio,
      strRef.targetFillRatio,
      8,
      delta
    );
    if (strRef.stringBlocksGroup) {
      const s = strRef.currentFillRatio;
      strRef.stringBlocksGroup.scale.set(s, s, s);
      strRef.stringBlocksGroup.rotation.y = elapsedTime * 0.9;
    }

    // 4. bool park gate barrier arm swings open (70 deg) when true, horizontal (0 deg) when false
    const boolRef = stationRefs.isPortalReady;
    if (boolRef.boolBarrierArm && boolRef.boolSignalOrb) {
      const targetAngle = boolRef.boolState ? Math.PI * 0.38 : 0;
      boolRef.boolBarrierArm.rotation.z = THREE.MathUtils.damp(
        boolRef.boolBarrierArm.rotation.z,
        targetAngle,
        7,
        delta
      );
      boolRef.boolSignalOrb.rotation.y = elapsedTime * (boolRef.boolState ? 2.0 : 0.4);
    }
  };

  const dispose = () => {
    disposableGeometries.forEach((g) => g.dispose());
    disposableMaterials.forEach((m) => m.dispose());
    disposableTextures.forEach((t) => t.dispose());
    activeLabelTextures.forEach((t) => t.dispose());
    activeLabelTextures.clear();
  };

  return {
    group,
    clickables,
    syncWithSlots,
    updateAnimation,
    dispose,
  };
}
