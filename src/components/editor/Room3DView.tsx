import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RotateCcw, Compass, ArrowDownToLine, Eye, RotateCw, ZoomIn, ZoomOut, Trash2 } from 'lucide-react';
import { useEditorStore } from '../../store/editorStore';
import { useAppStore } from '../../store/appStore';
import { PRODUCTS } from '../../data/products';
import { FLOOR_TYPES } from '../../data/roomTemplates';

/**
 * Builds a proportional 3D furniture mesh with canonical dimensions and applies
 * a UNIFORM scale factor so original proportions are strictly preserved (never stretched/compressed).
 */
function createFurnitureMesh(sku: string, colorHex: string, widthPx: number): THREE.Group {
  const group = new THREE.Group();
  const color = new THREE.Color(colorHex || '#D4B896');
  const mainMat = new THREE.MeshStandardMaterial({ color, roughness: 0.65, metalness: 0.08 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.6 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x242424, roughness: 0.5, metalness: 0.2 });

  // Uniform proportional scale based on canvas width
  const uniformScale = Math.max(0.55, Math.min(2.2, widthPx / 150));

  if (sku.startsWith('SOF-')) {
    const w = 2.0, d = 0.92;
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.35, d), mainMat);
    base.position.y = 0.25;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    const back = new THREE.Mesh(new THREE.BoxGeometry(w, 0.55, 0.22), mainMat);
    back.position.set(0, 0.6, -d / 2 + 0.11);
    back.castShadow = true;
    group.add(back);

    const armL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, d), mainMat);
    armL.position.set(-w / 2 + 0.09, 0.42, 0);
    armL.castShadow = true;
    group.add(armL);

    const armR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, d), mainMat);
    armR.position.set(w / 2 - 0.09, 0.42, 0);
    armR.castShadow = true;
    group.add(armR);

    [[-w / 2 + 0.12, -d / 2 + 0.12], [w / 2 - 0.12, -d / 2 + 0.12], [-w / 2 + 0.12, d / 2 - 0.12], [w / 2 - 0.12, d / 2 - 0.12]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.12, 8), woodMat);
      leg.position.set(lx, 0.06, lz);
      group.add(leg);
    });
  } else if (sku.startsWith('CHR-') || sku.startsWith('DCH-')) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.72), mainMat);
    seat.position.y = 0.44;
    seat.castShadow = true;
    group.add(seat);

    const back = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.54, 0.14), mainMat);
    back.position.set(0, 0.74, -0.29);
    back.castShadow = true;
    group.add(back);

    [[-0.3, -0.28], [0.3, -0.28], [-0.3, 0.28], [0.3, 0.28]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.02, 0.38, 8), woodMat);
      leg.position.set(lx, 0.19, lz);
      leg.castShadow = true;
      group.add(leg);
    });
  } else if (sku.startsWith('TBL-') || sku.startsWith('SID-') || sku.startsWith('DIN-')) {
    const isDin = sku.startsWith('DIN-');
    const isSid = sku.startsWith('SID-');
    const w = isDin ? 1.8 : isSid ? 0.65 : 1.25;
    const d = isDin ? 1.0 : isSid ? 0.65 : 0.75;
    const h = isDin ? 0.76 : 0.46;
    const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), mainMat);
    top.position.y = h;
    top.castShadow = true;
    top.receiveShadow = true;
    group.add(top);

    [[-w / 2 + 0.08, -d / 2 + 0.08], [w / 2 - 0.08, -d / 2 + 0.08], [-w / 2 + 0.08, d / 2 - 0.08], [w / 2 - 0.08, d / 2 - 0.08]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.028, h, 8), darkMat);
      leg.position.set(lx, h / 2, lz);
      leg.castShadow = true;
      group.add(leg);
    });
  } else if (sku.startsWith('BED-')) {
    const w = 1.9, d = 2.15;
    const mattress = new THREE.Mesh(new THREE.BoxGeometry(w, 0.42, d), mainMat);
    mattress.position.y = 0.26;
    mattress.castShadow = true;
    mattress.receiveShadow = true;
    group.add(mattress);

    const head = new THREE.Mesh(new THREE.BoxGeometry(w, 1.05, 0.16), darkMat);
    head.position.set(0, 0.55, -d / 2 + 0.08);
    head.castShadow = true;
    group.add(head);

    const pillowMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8 });
    [-w / 4, w / 4].forEach((px) => {
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(w * 0.36, 0.14, 0.36), pillowMat);
      pillow.position.set(px, 0.52, -d / 2 + 0.36);
      group.add(pillow);
    });
  } else if (sku.startsWith('RUG-')) {
    const rug = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.02, 1.65), mainMat);
    rug.position.y = 0.015;
    rug.receiveShadow = true;
    group.add(rug);
  } else if (sku.startsWith('LMP-')) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.5, 10), darkMat);
    pole.position.y = 0.75;
    pole.castShadow = true;
    group.add(pole);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.05, 16), darkMat);
    base.position.y = 0.025;
    group.add(base);

    const shadeMat = new THREE.MeshStandardMaterial({
      color: 0xfff3d1,
      emissive: 0xffd275,
      emissiveIntensity: 0.45,
      roughness: 0.4,
    });
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.36, 16, 1, true), shadeMat);
    shade.position.y = 1.52;
    group.add(shade);

    const light = new THREE.PointLight(0xffdca0, 0.7, 4);
    light.position.set(0, 1.4, 0);
    group.add(light);
  } else if (sku.startsWith('WRD-') || sku.startsWith('TVU-')) {
    const isWrd = sku.startsWith('WRD-');
    const h = isWrd ? 2.1 : 0.62;
    const w = isWrd ? 1.4 : 1.7;
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.55), mainMat);
    box.position.y = h / 2;
    box.castShadow = true;
    box.receiveShadow = true;
    group.add(box);
  } else {
    const box = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.55, 16), mainMat);
    box.position.y = 0.28;
    box.castShadow = true;
    group.add(box);
    if (sku === 'ACC-001') {
      const leafMat = new THREE.MeshStandardMaterial({ color: 0x4d7c52, roughness: 0.7 });
      const leaves = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 12), leafMat);
      leaves.position.y = 0.95;
      leaves.castShadow = true;
      group.add(leaves);
    }
  }

  // Apply uniform proportional scale (never stretches or compresses!)
  group.scale.set(uniformScale, uniformScale, uniformScale);
  return group;
}

export function Room3DView() {
  const mountRef = useRef<HTMLDivElement>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  const {
    objects, selectedObjectId, selectObject, updateObject, removeObject, saveHistory,
    wallColor, floorType, lighting, roomBackground,
  } = useEditorStore();
  const { t } = useAppStore();

  const selectedObj = objects.find((o) => o.objectId === selectedObjectId) ?? null;

  const setCameraPreset = (preset: 'corner' | 'front' | 'top') => {
    const cam = cameraRef.current;
    const ctrl = controlsRef.current;
    if (!cam || !ctrl) return;
    if (preset === 'corner') cam.position.set(6.5, 4.6, 7.2);
    if (preset === 'front') cam.position.set(0, 2.8, 8.2);
    if (preset === 'top') cam.position.set(0, 9.5, 0.5);
    ctrl.target.set(0, 0.8, 0);
    ctrl.update();
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#EAE8E3');

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    camera.position.set(6.5, 4.6, 7.2);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.04;
    controls.minDistance = 3;
    controls.maxDistance = 16;
    controls.target.set(0, 0.8, 0);
    controls.update();
    controlsRef.current = controls;

    // Lighting
    const lightTint =
      lighting === 'warm' ? 0xffe4b5 : lighting === 'cool' ? 0xdbeafe : 0xffffff;
    scene.add(new THREE.AmbientLight(lightTint, 0.75));

    const dirLight = new THREE.DirectionalLight(lightTint, 1.15);
    dirLight.position.set(5, 9, 6);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    scene.add(dirLight);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8d8d8d, 0.35));

    // Room Floor
    const floorHex = FLOOR_TYPES.find((f) => f.id === floorType)?.color || '#D4A76A';
    const floorMat = new THREE.MeshStandardMaterial({ color: floorHex, roughness: 0.7 });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.12, 7.5), floorMat);
    floor.position.y = -0.06;
    floor.receiveShadow = true;
    scene.add(floor);

    const grid = new THREE.GridHelper(10, 20, 0x000000, 0x000000);
    (grid.material as THREE.Material).opacity = 0.08;
    (grid.material as THREE.Material).transparent = true;
    grid.position.y = 0.005;
    scene.add(grid);

    // Room Walls
    const wallMat = new THREE.MeshStandardMaterial({
      color: wallColor || '#FFFFFF',
      roughness: 0.85,
    });
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 3.6, 0.12), wallMat);
    backWall.position.set(0, 1.8, -3.75);
    backWall.receiveShadow = true;
    scene.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.6, 7.5), wallMat);
    leftWall.position.set(-5, 1.8, 0);
    leftWall.receiveShadow = true;
    scene.add(leftWall);

    // Optional Room Background photo mapped onto back wall
    if (roomBackground) {
      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin('anonymous');
      loader.load(roomBackground, (tex) => {
        const photoPlane = new THREE.Mesh(
          new THREE.PlaneGeometry(9.8, 3.4),
          new THREE.MeshBasicMaterial({ map: tex })
        );
        photoPlane.position.set(0, 1.8, -3.68);
        scene.add(photoPlane);
      });
    }

    // Map 2D Canvas objects into 3D room space
    const furnitureGroups: THREE.Group[] = [];
    objects.forEach((obj) => {
      if (!obj.visible) return;
      const product = PRODUCTS.find((p) => p.id === obj.productId);
      const variant = product?.variants.find((v) => v.id === obj.variantId);
      const colorHex = variant?.color || product?.variants[0]?.color || '#D4B896';

      const mesh = createFurnitureMesh(obj.sku, colorHex, obj.width);
      mesh.userData.objectId = obj.objectId;
      const normX = ((obj.x + obj.width / 2) / 900 - 0.5) * 8.0;
      const normZ = ((obj.y + obj.height / 2) / 600 - 0.5) * 5.6;
      mesh.position.x = Math.max(-4.2, Math.min(4.2, normX));
      mesh.position.z = Math.max(-3.0, Math.min(3.0, normZ));
      mesh.rotation.y = (-obj.rotation * Math.PI) / 180;
      scene.add(mesh);
      furnitureGroups.push(mesh);

      if (obj.objectId === selectedObjectId) {
        const helper = new THREE.BoxHelper(mesh, 0xffb531);
        scene.add(helper);
      }
    });

    // Raycasting for selecting & dragging furniture directly in 3D
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const intersectPt = new THREE.Vector3();
    let draggingGroup: THREE.Group | null = null;
    let pointerDownPos = { x: 0, y: 0 };

    const getObjectRoot = (obj: THREE.Object3D | null): THREE.Group | null => {
      let cur: THREE.Object3D | null = obj;
      while (cur) {
        if (cur.userData?.objectId) return cur as THREE.Group;
        cur = cur.parent;
      }
      return null;
    };

    const setPointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      setPointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(furnitureGroups, true);
      if (hits.length > 0) {
        const root = getObjectRoot(hits[0].object);
        if (root) {
          const hitId = root.userData.objectId as string;
          if (hitId === selectedObjectId) {
            // Drag already-selected furniture on floor
            draggingGroup = root;
            controls.enabled = false;
          }
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!draggingGroup) return;
      setPointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointer, camera);
      if (raycaster.ray.intersectPlane(floorPlane, intersectPt)) {
        draggingGroup.position.x = Math.max(-4.2, Math.min(4.2, intersectPt.x));
        draggingGroup.position.z = Math.max(-3.0, Math.min(3.0, intersectPt.z));
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (draggingGroup) {
        const objId = draggingGroup.userData.objectId as string;
        const target = objects.find((o) => o.objectId === objId);
        if (target) {
          const newX = (draggingGroup.position.x / 8.0 + 0.5) * 900 - target.width / 2;
          const newY = (draggingGroup.position.z / 5.6 + 0.5) * 600 - target.height / 2;
          saveHistory();
          updateObject(objId, { x: Math.max(0, newX), y: Math.max(0, newY) });
        }
        draggingGroup = null;
        controls.enabled = true;
        return;
      }
      // Click to select if minimal pointer movement
      const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moved < 6) {
        setPointer(e.clientX, e.clientY);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(furnitureGroups, true);
        if (hits.length > 0) {
          const root = getObjectRoot(hits[0].object);
          if (root) selectObject(root.userData.objectId);
        } else {
          selectObject(null);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      renderer.dispose();
    };
  }, [objects, selectedObjectId, wallColor, floorType, lighting, roomBackground, selectObject, updateObject, saveHistory]);

  const handleProportionalScale = (factor: number) => {
    if (!selectedObj) return;
    saveHistory();
    const aspect = selectedObj.width / Math.max(1, selectedObj.height);
    const newWidth = Math.max(50, Math.min(480, Math.round(selectedObj.width * factor)));
    const newHeight = Math.max(50, Math.round(newWidth / aspect));
    updateObject(selectedObj.objectId, { width: newWidth, height: newHeight });
  };

  const handleRotate = (deltaDeg: number) => {
    if (!selectedObj) return;
    saveHistory();
    updateObject(selectedObj.objectId, {
      rotation: (selectedObj.rotation + deltaDeg + 360) % 360,
    });
  };

  return (
    <div className="w-full h-full relative bg-gray-200">
      <div ref={mountRef} className="w-full h-full" />

      {/* Camera Presets */}
      <div className="absolute top-3 start-3 sm:top-4 sm:start-4 flex flex-wrap items-center gap-1 sm:gap-2 bg-white/95 backdrop-blur px-2 py-1.5 sm:px-2.5 sm:py-2 rounded-2xl shadow-lg border border-gray-200 z-10">
        <button
          onClick={() => setCameraPreset('corner')}
          className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl text-xs font-semibold text-gray-700 hover:bg-amber-50 hover:text-amber-700 transition-all"
        >
          <Compass className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t('editor.cornerView')}</span>
        </button>
        <button
          onClick={() => setCameraPreset('front')}
          className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl text-xs font-semibold text-gray-700 hover:bg-amber-50 hover:text-amber-700 transition-all"
        >
          <Eye className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t('editor.frontView')}</span>
        </button>
        <button
          onClick={() => setCameraPreset('top')}
          className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl text-xs font-semibold text-gray-700 hover:bg-amber-50 hover:text-amber-700 transition-all"
        >
          <ArrowDownToLine className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t('editor.topView')}</span>
        </button>
        <button
          onClick={() => setCameraPreset('corner')}
          className="w-8 h-8 rounded-xl flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-all"
          title={t('editor.resetCamera')}
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Selected 3D Product Controls (3D Rotate & Proportional Resize) */}
      {selectedObj && (
        <div className="absolute bottom-12 sm:bottom-14 left-1/2 -translate-x-1/2 flex items-center gap-1.5 sm:gap-2 bg-white/95 backdrop-blur px-3 py-2 rounded-2xl shadow-xl border border-amber-300 z-10 max-w-[95%] overflow-x-auto">
          <span className="text-xs font-bold text-gray-800 truncate max-w-[100px] hidden sm:inline">
            {selectedObj.productName}
          </span>
          <div className="hidden sm:block w-px h-5 bg-gray-200" />
          <button
            onClick={() => handleRotate(-45)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-gray-100 hover:bg-amber-100 text-xs font-bold text-gray-700 transition-all"
            title={t('editor.rotate3d')}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            -45°
          </button>
          <button
            onClick={() => handleRotate(45)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-gray-100 hover:bg-amber-100 text-xs font-bold text-gray-700 transition-all"
            title={t('editor.rotate3d')}
          >
            <RotateCw className="w-3.5 h-3.5" />
            +45°
          </button>
          <div className="w-px h-5 bg-gray-200" />
          <button
            onClick={() => handleProportionalScale(0.9)}
            className="w-8 h-8 rounded-xl bg-gray-100 hover:bg-amber-100 flex items-center justify-center text-gray-700 transition-all"
            title={t('editor.sizeScale')}
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => handleProportionalScale(1.1)}
            className="w-8 h-8 rounded-xl bg-gray-100 hover:bg-amber-100 flex items-center justify-center text-gray-700 transition-all"
            title={t('editor.sizeScale')}
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <div className="w-px h-5 bg-gray-200" />
          <button
            onClick={() => removeObject(selectedObj.objectId)}
            className="w-8 h-8 rounded-xl bg-red-50 hover:bg-red-100 flex items-center justify-center text-red-600 transition-all"
            title={t('editor.delete')}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Orbit Hint */}
      <div className="hidden md:block absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-none">
        <span className="text-xs text-gray-600 font-medium bg-white/90 backdrop-blur px-4 py-1.5 rounded-full shadow-sm whitespace-nowrap">
          {t('editor.orbitHint')}
        </span>
      </div>
    </div>
  );
}
