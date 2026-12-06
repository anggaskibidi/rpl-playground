import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { detectWebGLCapability } from '@/lib/webgl/webgl-detector';
import { usePlaygroundStore } from '@/hooks/use-playground-store';
import { buildMainHubScene } from '@/features/main-hub/scene/main-hub-builder';
import {
  buildVariableLabScene,
  CAPSULE_WORLD_POSITIONS,
  VariableLabSceneRig,
} from '@/features/variable-lab/scene/variable-capsule-builder';
import { VariableSlotId } from '@/types/learning';

// Pre-allocated math helpers outside render loop to guarantee zero GC allocations per frame
const _targetCameraPos = new THREE.Vector3(10.5, 10.2, 11.8);
const _targetLookAt = new THREE.Vector3(0, 1.2, -0.5);
const _currentLookAt = new THREE.Vector3(0, 1.2, -0.5);
const _ndcPointer = new THREE.Vector2();

export const PlaygroundCanvas: React.FC<{
  onLockedPortalClick: (portalTitle: string) => void;
}> = ({ onLockedPortalClick }) => {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  const activeZone = usePlaygroundStore((s) => s.activeZone);
  const slots = usePlaygroundStore((s) => s.slots);
  const selectedSlotId = usePlaygroundStore((s) => s.selectedSlotId);
  const setActiveZone = usePlaygroundStore((s) => s.setActiveZone);
  const selectSlot = usePlaygroundStore((s) => s.selectSlot);

  const activeZoneRef = useRef(activeZone);
  activeZoneRef.current = activeZone;

  const setActiveZoneRef = useRef(setActiveZone);
  setActiveZoneRef.current = setActiveZone;

  const selectSlotRef = useRef(selectSlot);
  selectSlotRef.current = selectSlot;

  const onLockedPortalClickRef = useRef(onLockedPortalClick);
  onLockedPortalClickRef.current = onLockedPortalClick;

  const variableLabRigRef = useRef<VariableLabSceneRig | null>(null);
  const hubGroupRef = useRef<THREE.Group | null>(null);
  const labGroupRef = useRef<THREE.Group | null>(null);
  const isCameraTransitioningRef = useRef<boolean>(true);

  // Sync isometric-angle camera target whenever zone or selected variable station changes
  useEffect(() => {
    if (activeZone === 'main-hub') {
      // Three-quarter isometric diorama camera matching the illustration angle
      _targetCameraPos.set(10.5, 9.8, 11.8);
      _targetLookAt.set(0, 1.2, -0.5);
      if (hubGroupRef.current) hubGroupRef.current.visible = true;
      if (labGroupRef.current) labGroupRef.current.visible = false;
    } else {
      const [capX, , capZ] = CAPSULE_WORLD_POSITIONS[selectedSlotId] || [0, 0, -0.5];
      _targetCameraPos.set(capX * 0.6 + 3.2, 5.4, 8.8);
      _targetLookAt.set(capX * 0.75, 1.9, capZ);
      if (hubGroupRef.current) hubGroupRef.current.visible = false;
      if (labGroupRef.current) labGroupRef.current.visible = true;
    }
    isCameraTransitioningRef.current = true;
  }, [activeZone, selectedSlotId]);

  useEffect(() => {
    if (variableLabRigRef.current) {
      variableLabRigRef.current.syncWithSlots(slots, selectedSlotId);
    }
  }, [slots, selectedSlotId]);

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const capability = detectWebGLCapability();
    const isSoftwareGl = capability.isSoftwareRenderer;

    const scene = new THREE.Scene();
    // Pastel sage-teal water/sky backdrop matching the reference illustration!
    scene.background = new THREE.Color(0xa9c9be);
    scene.fog = new THREE.FogExp2(0xa9c9be, 0.018);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 140);
    camera.position.copy(_targetCameraPos);
    camera.lookAt(_currentLookAt);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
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
    pmremGenerator.dispose();

    // Sunny Afternoon Golden-Hour Lighting + Cool Sage Hemisphere Fill
    const hemiLight = new THREE.HemisphereLight(0xfffbeb, 0x7aa395, 0.95);
    scene.add(hemiLight);

    const sunKeyLight = new THREE.DirectionalLight(0xfff3d6, 2.2);
    sunKeyLight.position.set(11, 16, 9);
    sunKeyLight.castShadow = !isSoftwareGl;
    sunKeyLight.shadow.mapSize.width = 1024;
    sunKeyLight.shadow.mapSize.height = 1024;
    sunKeyLight.shadow.camera.near = 1;
    sunKeyLight.shadow.camera.far = 42;
    const d = 12;
    sunKeyLight.shadow.camera.left = -d;
    sunKeyLight.shadow.camera.right = d;
    sunKeyLight.shadow.camera.top = d;
    sunKeyLight.shadow.camera.bottom = -d;
    sunKeyLight.shadow.bias = -0.0005;
    sunKeyLight.shadow.normalBias = 0.02;
    scene.add(sunKeyLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.65);
    fillLight.position.set(-10, 8, 6);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xfef08a, 0.55);
    rimLight.position.set(-4, 9, -11);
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

    mainHubRig.group.visible = initialStore.activeZone === 'main-hub';
    variableLabRig.group.visible = initialStore.activeZone === 'variable-lab';

    scene.add(mainHubRig.group);
    scene.add(variableLabRig.group);

    hubGroupRef.current = mainHubRig.group;
    labGroupRef.current = variableLabRig.group;
    variableLabRigRef.current = variableLabRig;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2 - 0.08;
    controls.minPolarAngle = 0.25;
    controls.minDistance = 6;
    controls.maxDistance = 24;
    controls.target.copy(_currentLookAt);

    const onControlStart = () => {
      isCameraTransitioningRef.current = false;
    };
    controls.addEventListener('start', onControlStart);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    let lastHoverCheck = 0;

    const getActiveClickables = () =>
      activeZoneRef.current === 'main-hub'
        ? mainHubRig.clickables
        : variableLabRig.clickables;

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
              ? `Klik Rumah Pohon untuk masuk ke ${data.title}`
              : `${data.title} (Segera Hadir di Roadmap)`
          );
        } else if (data.interactiveType === 'variable-capsule') {
          setHoveredLabel(`Klik untuk memilih wahana variabel: ${data.slotId}`);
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
          } else {
            onLockedPortalClickRef.current(data.title);
          }
        } else if (data.interactiveType === 'variable-capsule') {
          selectSlotRef.current(data.slotId as VariableSlotId);
          isCameraTransitioningRef.current = true;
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
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let isDisposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isDisposed) return;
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
      if (isDisposed) return;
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

        if (camera.position.distanceToSquared(_targetCameraPos) < 0.01) {
          isCameraTransitioningRef.current = false;
        }
      }

      controls.update();

      if (activeZoneRef.current === 'main-hub') {
        mainHubRig.updateAnimation(elapsed);
      } else {
        variableLabRig.updateAnimation(elapsed, delta);
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', onControlStart);
      domElem.removeEventListener('pointermove', handlePointerMove);
      domElem.removeEventListener('pointerdown', handlePointerDown);
      domElem.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();
      mainHubRig.dispose();
      variableLabRig.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#a9c9be]">
      <div ref={canvasMountRef} className="w-full h-full" />

      {/* Warm Tactile Park Signpost Context HUD */}
      <div className="pointer-events-none absolute top-4 left-4 z-10 flex flex-col gap-1 bg-[#FAF5EC] border-2 border-[#3D2E24] shadow-[3px_3px_0px_#3D2E24] px-4 py-2.5 rounded-xl">
        <div className="flex items-center gap-2 text-xs text-[#6B5344] font-semibold">
          <span className="font-mono text-[#D94E64]">
            {activeZone === 'main-hub' ? 'TAMAN UTAMA' : 'WAHANA 01'}
          </span>
          <span aria-hidden="true">·</span>
          <span>
            {activeZone === 'main-hub'
              ? 'Main Hub — Taman Bermain Pemrograman'
              : 'Variable Lab — Taman Variabel C++'}
          </span>
        </div>
        <p className="text-xs text-[#251D18]">
          {activeZone === 'main-hub'
            ? 'Klik Rumah Pohon beratap merah "01. VARIABLE LAB" untuk mulai bermain.'
            : 'Klik salah satu dari 4 wahana taman untuk mengubah nilai variabel C++.'}
        </p>
      </div>

      {/* Tactile Hover Prompt */}
      {hoveredLabel && (
        <div className="pointer-events-none absolute top-4 right-4 z-10 bg-[#FFF8E7] border-2 border-[#3D2E24] shadow-[3px_3px_0px_#3D2E24] px-4 py-2 rounded-xl text-xs font-bold text-[#251D18]">
          {hoveredLabel}
        </div>
      )}
    </div>
  );
};
