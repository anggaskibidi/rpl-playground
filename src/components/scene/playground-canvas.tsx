import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { detectWebGLCapability } from '@/lib/webgl/webgl-detector';
import { usePlaygroundStore } from '@/hooks/use-playground-store';
import { buildMainHubScene } from '@/features/main-hub/scene/main-hub-builder';
import { createBackdropGradientTexture } from '@/components/scene/procedural-textures';
import {
  buildVariableLabScene,
  CAPSULE_WORLD_POSITIONS,
  VariableLabSceneRig,
} from '@/features/variable-lab/scene/variable-capsule-builder';
import {
  buildLogicLabScene,
  LogicLabSceneRig,
} from '@/features/logic-lab/scene/logic-lab-builder';
import { VariableSlotId } from '@/types/learning';

// Pre-allocated math helpers outside render loop to guarantee zero GC allocations per frame
const _targetCameraPos = new THREE.Vector3(14.0, 12.2, 16.0);
const _targetLookAt = new THREE.Vector3(-0.3, 0.85, -0.4);
const _currentLookAt = new THREE.Vector3(-0.3, 0.85, -0.4);
const _ndcPointer = new THREE.Vector2();
const BASE_FRUSTUM_SIZE = 16.2;

export const PlaygroundCanvas: React.FC<{
  onLockedPortalClick: (portalTitle: string) => void;
}> = ({ onLockedPortalClick }) => {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const [isContextLost, setIsContextLost] = useState<boolean>(false);

  const activeZone = usePlaygroundStore((s) => s.activeZone);
  const slots = usePlaygroundStore((s) => s.slots);
  const selectedSlotId = usePlaygroundStore((s) => s.selectedSlotId);
  const logicState = usePlaygroundStore((s) => s.logicState);
  const logicLaunchTick = usePlaygroundStore((s) => s.logicLaunchTick);
  const setActiveZone = usePlaygroundStore((s) => s.setActiveZone);
  const selectSlot = usePlaygroundStore((s) => s.selectSlot);
  const updateLogicState = usePlaygroundStore((s) => s.updateLogicState);

  const activeZoneRef = useRef(activeZone);
  activeZoneRef.current = activeZone;

  const setActiveZoneRef = useRef(setActiveZone);
  setActiveZoneRef.current = setActiveZone;

  const selectSlotRef = useRef(selectSlot);
  selectSlotRef.current = selectSlot;

  const updateLogicStateRef = useRef(updateLogicState);
  updateLogicStateRef.current = updateLogicState;

  const onLockedPortalClickRef = useRef(onLockedPortalClick);
  onLockedPortalClickRef.current = onLockedPortalClick;

  const variableLabRigRef = useRef<VariableLabSceneRig | null>(null);
  const logicLabRigRef = useRef<LogicLabSceneRig | null>(null);
  const hubGroupRef = useRef<THREE.Group | null>(null);
  const labGroupRef = useRef<THREE.Group | null>(null);
  const logicGroupRef = useRef<THREE.Group | null>(null);
  const isCameraTransitioningRef = useRef<boolean>(true);
  const targetZoomRef = useRef<number>(1.04);

  // Sync isometric-angle camera target whenever zone or selected variable station changes
  useEffect(() => {
    if (activeZone === 'main-hub') {
      // True isometric 3/4 diorama angle matching the reference illustration
      _targetCameraPos.set(14.0, 12.2, 16.0);
      _targetLookAt.set(-0.3, 0.85, -0.4);
      targetZoomRef.current = 1.04;
      if (hubGroupRef.current) hubGroupRef.current.visible = true;
      if (labGroupRef.current) labGroupRef.current.visible = false;
      if (logicGroupRef.current) logicGroupRef.current.visible = false;
    } else if (activeZone === 'variable-lab') {
      const [capX, , capZ] = CAPSULE_WORLD_POSITIONS[selectedSlotId] || [0, 0, -0.5];
      _targetCameraPos.set(capX * 0.65 + 6.5, 9.2, 14.5);
      _targetLookAt.set(capX * 0.75, 1.6, capZ);
      targetZoomRef.current = 1.5;
      if (hubGroupRef.current) hubGroupRef.current.visible = false;
      if (labGroupRef.current) labGroupRef.current.visible = true;
      if (logicGroupRef.current) logicGroupRef.current.visible = false;
    } else {
      // 02. Logic Lab: crisp front-isometric framing of Twin-Slide Bridge + 3 Grounded Pedestals
      _targetCameraPos.set(6.2, 11.4, 16.5);
      _targetLookAt.set(0.0, 1.85, 0.45);
      targetZoomRef.current = 0.94;
      if (hubGroupRef.current) hubGroupRef.current.visible = false;
      if (labGroupRef.current) labGroupRef.current.visible = false;
      if (logicGroupRef.current) logicGroupRef.current.visible = true;
    }
    isCameraTransitioningRef.current = true;
  }, [activeZone, selectedSlotId]);

  useEffect(() => {
    if (variableLabRigRef.current) {
      variableLabRigRef.current.syncWithSlots(slots, selectedSlotId);
    }
  }, [slots, selectedSlotId]);

  useEffect(() => {
    if (logicLabRigRef.current) {
      logicLabRigRef.current.syncWithLogicState(logicState);
    }
  }, [logicState]);

  useEffect(() => {
    if (logicLaunchTick > 0 && logicLabRigRef.current) {
      logicLabRigRef.current.triggerMarbleLaunch();
    }
  }, [logicLaunchTick]);

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const capability = detectWebGLCapability();
    const isSoftwareGl = capability.isSoftwareRenderer;

    const scene = new THREE.Scene();
    // Diagonal sage-teal to warm golden-peach sunlit sky/water backdrop
    const backdropTex = createBackdropGradientTexture();
    scene.background = backdropTex;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const computeFrustum = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      const effectiveH =
        aspect < 1.05 ? BASE_FRUSTUM_SIZE * (1.05 / Math.max(aspect, 0.55)) : BASE_FRUSTUM_SIZE;
      return {
        left: (-effectiveH * aspect) / 2,
        right: (effectiveH * aspect) / 2,
        top: effectiveH / 2,
        bottom: -effectiveH / 2,
      };
    };

    const frustum = computeFrustum(width, height);
    const camera = new THREE.OrthographicCamera(
      frustum.left,
      frustum.right,
      frustum.top,
      frustum.bottom,
      0.1,
      140
    );
    camera.position.copy(_targetCameraPos);
    camera.zoom = targetZoomRef.current;
    camera.lookAt(_currentLookAt);
    camera.updateProjectionMatrix();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Studio Environment Reflection (RoomEnvironment + PMREMGenerator)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.55;
    pmremGenerator.dispose();

    // Warm Golden-Hour Sunlight from Left-Back casting crisp long shadows to Bottom-Right
    const hemiLight = new THREE.HemisphereLight(0xfff4da, 0x7c6f89, 1.05);
    scene.add(hemiLight);

    const sunKeyLight = new THREE.DirectionalLight(0xffe8bf, 2.45);
    sunKeyLight.position.set(-13.5, 11.5, 3.5);
    sunKeyLight.castShadow = !isSoftwareGl;
    sunKeyLight.shadow.mapSize.width = 1024;
    sunKeyLight.shadow.mapSize.height = 1024;
    sunKeyLight.shadow.camera.near = 1;
    sunKeyLight.shadow.camera.far = 45;
    const d = 13.5;
    sunKeyLight.shadow.camera.left = -d;
    sunKeyLight.shadow.camera.right = d;
    sunKeyLight.shadow.camera.top = d;
    sunKeyLight.shadow.camera.bottom = -d;
    sunKeyLight.shadow.radius = 2.8;
    sunKeyLight.shadow.bias = -0.0003;
    sunKeyLight.shadow.normalBias = 0.02;
    scene.add(sunKeyLight);

    // Soft Mint-Sky Fill from front-right so shaded facets stay pastel & readable
    const fillLight = new THREE.DirectionalLight(0xd4ebe4, 0.55);
    fillLight.position.set(11, 7, 10);
    scene.add(fillLight);

    // Warm Golden Rim / Backlight
    const rimLight = new THREE.DirectionalLight(0xffdc91, 0.7);
    rimLight.position.set(-6, 9, -12);
    scene.add(rimLight);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const initialStore = usePlaygroundStore.getState();
    const mainHubRig = buildMainHubScene(maxAnisotropy);
    const variableLabRig = buildVariableLabScene(
      initialStore.slots,
      initialStore.selectedSlotId,
      isSoftwareGl,
      maxAnisotropy
    );
    const logicLabRig = buildLogicLabScene(initialStore.logicState, maxAnisotropy);

    mainHubRig.group.visible = initialStore.activeZone === 'main-hub';
    variableLabRig.group.visible = initialStore.activeZone === 'variable-lab';
    logicLabRig.group.visible = initialStore.activeZone === 'logic-lab';

    scene.add(mainHubRig.group);
    scene.add(variableLabRig.group);
    scene.add(logicLabRig.group);

    hubGroupRef.current = mainHubRig.group;
    labGroupRef.current = variableLabRig.group;
    logicGroupRef.current = logicLabRig.group;
    variableLabRigRef.current = variableLabRig;
    logicLabRigRef.current = logicLabRig;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2 - 0.12;
    controls.minPolarAngle = 0.25;
    controls.minZoom = 0.65;
    controls.maxZoom = 2.6;
    controls.target.copy(_currentLookAt);

    const onControlStart = () => {
      isCameraTransitioningRef.current = false;
    };
    controls.addEventListener('start', onControlStart);

    // Post-processing pipeline (subtle warm sunlight bloom + ACES tone mapping) on GPU devices
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      composer.setSize(width, height);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        0.18, // subtle warm glow strength
        0.65, // soft spread radius
        0.88  // highlight-only threshold
      );
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    let lastHoverCheck = 0;

    const getActiveClickables = () => {
      if (activeZoneRef.current === 'main-hub') return mainHubRig.clickables;
      if (activeZoneRef.current === 'variable-lab') return variableLabRig.clickables;
      return logicLabRig.clickables;
    };

    const updateNdcPointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _ndcPointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      _ndcPointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;

      updateNdcPointer(e.clientX, e.clientY);
      raycaster.setFromCamera(_ndcPointer, camera);
      const hits = raycaster.intersectObjects(getActiveClickables(), false);

      if (hits.length > 0) {
        const data = hits[0].object.userData;
        renderer.domElement.style.cursor = 'pointer';
        if (data.interactiveType === 'hub-portal') {
          setHoveredLabel(
            data.isUnlocked
              ? `Klik wahana untuk masuk ke ${data.title}`
              : `${data.title} (Segera Hadir di Roadmap)`
          );
        } else if (data.interactiveType === 'variable-capsule') {
          setHoveredLabel(`Klik untuk memilih wahana variabel: ${data.slotId}`);
        } else if (data.interactiveType === 'logic-control') {
          setHoveredLabel(String(data.label || 'Klik untuk mengubah kondisi logika'));
        }
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoveredLabel(null);
      }
    };

    let pointerDownPos = { x: 0, y: 0 };
    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 8) return;

      updateNdcPointer(e.clientX, e.clientY);
      raycaster.setFromCamera(_ndcPointer, camera);
      const hits = raycaster.intersectObjects(getActiveClickables(), false);

      if (hits.length > 0) {
        const data = hits[0].object.userData;
        if (data.interactiveType === 'hub-portal') {
          if (data.isUnlocked && data.actionId === 'enter-variable-lab') {
            setActiveZoneRef.current('variable-lab');
          } else if (data.isUnlocked && data.actionId === 'enter-logic-lab') {
            setActiveZoneRef.current('logic-lab');
          } else {
            onLockedPortalClickRef.current(data.title);
          }
        } else if (data.interactiveType === 'variable-capsule') {
          selectSlotRef.current(data.slotId as VariableSlotId);
          isCameraTransitioningRef.current = true;
        } else if (data.interactiveType === 'logic-control') {
          const currentLogic = usePlaygroundStore.getState().logicState;
          if (data.controlId === 'height') {
            const nextH = currentLogic.tinggiBadan + 15 > 155 ? 95 : currentLogic.tinggiBadan + 15;
            updateLogicStateRef.current({ tinggiBadan: nextH });
          } else if (data.controlId === 'operator') {
            updateLogicStateRef.current({
              logicalOp: currentLogic.logicalOp === '&&' ? '||' : '&&',
            });
          } else if (data.controlId === 'ticket') {
            updateLogicStateRef.current({ punyaTiket: !currentLogic.punyaTiket });
          }
        }
      }
    };

    const domElem = renderer.domElement;
    domElem.addEventListener('pointermove', handlePointerMove);
    domElem.addEventListener('pointerdown', handlePointerDown);
    domElem.addEventListener('pointerup', handlePointerUp);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      if (w <= 0 || h <= 0) return;
      const f = computeFrustum(w, h);
      camera.left = f.left;
      camera.right = f.right;
      camera.top = f.top;
      camera.bottom = f.bottom;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (composer && bloomPass) {
        composer.setSize(w, h);
        bloomPass.resolution.set(w, h);
      }
    };
    window.addEventListener('resize', handleResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(container);

    const clock = new THREE.Clock();
    let frameId = 0;
    let isDisposed = false;
    let isPaused = document.hidden;

    const scheduleNextFrame = () => {
      if (isDisposed || isPaused) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        isPaused = true;
        stopLoop();
      } else if (!isDisposed) {
        isPaused = false;
        clock.getDelta(); // Flush huge delta accumulated while hidden
        tick();
      }
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      isPaused = true;
      stopLoop();
      setIsContextLost(true);
    };

    const handleContextRestored = () => {
      if (isDisposed) return;
      setIsContextLost(false);
      isPaused = false;
      clock.getDelta();
      tick();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    domElem.addEventListener('webglcontextlost', handleContextLost);
    domElem.addEventListener('webglcontextrestored', handleContextRestored);

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isDisposed || isPaused) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (isDisposed || isPaused) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      if (isCameraTransitioningRef.current) {
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          _targetCameraPos.x,
          5,
          delta
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          _targetCameraPos.y,
          5,
          delta
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          _targetCameraPos.z,
          5,
          delta
        );

        _currentLookAt.x = THREE.MathUtils.damp(
          _currentLookAt.x,
          _targetLookAt.x,
          6,
          delta
        );
        _currentLookAt.y = THREE.MathUtils.damp(
          _currentLookAt.y,
          _targetLookAt.y,
          6,
          delta
        );
        _currentLookAt.z = THREE.MathUtils.damp(
          _currentLookAt.z,
          _targetLookAt.z,
          6,
          delta
        );
        controls.target.copy(_currentLookAt);

        camera.zoom = THREE.MathUtils.damp(
          camera.zoom,
          targetZoomRef.current,
          5,
          delta
        );
        camera.updateProjectionMatrix();

        if (
          camera.position.distanceToSquared(_targetCameraPos) < 0.01 &&
          Math.abs(camera.zoom - targetZoomRef.current) < 0.005
        ) {
          isCameraTransitioningRef.current = false;
        }
      }

      controls.update();

      if (activeZoneRef.current === 'main-hub') {
        mainHubRig.updateAnimation(elapsed);
      } else if (activeZoneRef.current === 'variable-lab') {
        variableLabRig.updateAnimation(elapsed, delta);
      } else {
        logicLabRig.updateAnimation(elapsed, delta);
      }

      if (composer && !isSoftwareGl) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      scheduleNextFrame();
    }

    if (!isPaused) {
      tick();
    }

    return () => {
      isDisposed = true;
      stopLoop();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      domElem.removeEventListener('webglcontextlost', handleContextLost);
      domElem.removeEventListener('webglcontextrestored', handleContextRestored);
      window.removeEventListener('resize', handleResize);
      resizeObserver?.disconnect();
      controls.removeEventListener('start', onControlStart);
      domElem.removeEventListener('pointermove', handlePointerMove);
      domElem.removeEventListener('pointerdown', handlePointerDown);
      domElem.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();
      composer?.dispose();
      mainHubRig.dispose();
      variableLabRig.dispose();
      logicLabRig.dispose();
      backdropTex.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      data-testid="playground-canvas"
      className="relative w-full h-full overflow-hidden bg-[#99c0b8]"
    >
      <div ref={canvasMountRef} className="w-full h-full" />

      {/* Warm Tactile Park Signpost Context HUD */}
      <div className="pointer-events-none absolute top-4 left-4 z-10 flex flex-col gap-1 bg-[#FAF5EC] border-2 border-[#3D2E24] shadow-[3px_3px_0px_#3D2E24] px-4 py-2.5 rounded-xl">
        <div className="flex items-center gap-2 text-xs text-[#6B5344] font-semibold">
          <span className="font-mono text-[#D94E64]">
            {activeZone === 'main-hub'
              ? 'TAMAN UTAMA'
              : activeZone === 'variable-lab'
              ? 'WAHANA 01'
              : 'WAHANA 02'}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {activeZone === 'main-hub'
              ? 'Main Hub — Taman Bermain Pemrograman'
              : activeZone === 'variable-lab'
              ? 'Variable Lab — Taman Variabel C++'
              : 'Logic Lab — Jembatan Percabangan If-Else'}
          </span>
        </div>
        <p className="text-xs text-[#251D18]">
          {activeZone === 'main-hub'
            ? 'Klik Rumah Pohon "01. VARIABLE LAB" atau Jembatan "02. LOGIC LAB" untuk mulai bermain.'
            : activeZone === 'variable-lab'
            ? 'Klik salah satu dari 4 wahana taman untuk mengubah nilai variabel C++.'
            : 'Klik 3 totem logika di depan jembatan atau ubah kontrol di kanan untuk membelokkan bola.'}
        </p>
      </div>

      {/* Tactile Hover Prompt */}
      {hoveredLabel && (
        <div className="pointer-events-none absolute top-4 right-4 z-10 bg-[#FFF8E7] border-2 border-[#3D2E24] shadow-[3px_3px_0px_#3D2E24] px-4 py-2 rounded-xl text-xs font-bold text-[#251D18]">
          {hoveredLabel}
        </div>
      )}

      {/* Calm WebGL Context Recovery Notice */}
      {isContextLost && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#FAF5EC]/85 p-4">
          <div className="max-w-sm bg-[#FFF8E7] border-2 border-[#3D2E24] shadow-[4px_4px_0px_#3D2E24] rounded-2xl p-4 text-center flex flex-col gap-2">
            <p className="text-sm font-bold text-[#251D18]">Memulihkan Tampilan 3D...</p>
            <p className="text-xs text-[#5C4738]">
              Grafis WebGL sedang beristirahat sejenak. Progres dan posisimu tetap aman tersimpan!
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
