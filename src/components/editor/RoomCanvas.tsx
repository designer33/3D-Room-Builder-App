import React, { useRef, useCallback, useEffect, useState, useLayoutEffect } from 'react';
import { Stage, Layer, Image as KonvaImage, Transformer, Rect, Line, Group } from 'react-konva';
import Konva from 'konva';
import { ZoomIn, ZoomOut, RotateCcw, Move, Maximize2, SlidersHorizontal } from 'lucide-react';
import { useEditorStore } from '../../store/editorStore';
import { useToastStore } from '../../store/toastStore';
import { useAppStore } from '../../store/appStore';
import { PRODUCTS } from '../../data/products';
import { FLOOR_TYPES } from '../../data/roomTemplates';
import type { CanvasObject } from '../../types';

// ─── Skew handle geometry helpers ────────────────────────────────────────────
/**
 * Compute the 4 bounding-box corners and 4 mid-side points (in stage/world coords)
 * accounting for the node's position, size, rotation, scale signs, and existing skew.
 */
function getBoundingBoxPoints(node: Konva.Image | Konva.Rect) {
  const w = node.width() * node.scaleX();
  const h = node.height() * node.scaleY();
  const sx = node.skewX();
  const sy = node.skewY();
  const rot = (node.rotation() * Math.PI) / 180;
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);

  // Local-space skewed corners (Konva's skew transform: x' = x + y*skewX, y' = y + x*skewY)
  const tl = { x: 0,           y: 0 };
  const tr = { x: w,           y: w * sy };
  const bl = { x: h * sx,      y: h };
  const br = { x: w + h * sx,  y: h + w * sy };

  const midTop    = { x: (tl.x + tr.x) / 2, y: (tl.y + tr.y) / 2 };
  const midBottom = { x: (bl.x + br.x) / 2, y: (bl.y + br.y) / 2 };
  const midLeft   = { x: (tl.x + bl.x) / 2, y: (tl.y + bl.y) / 2 };
  const midRight  = { x: (tr.x + br.x) / 2, y: (tr.y + br.y) / 2 };

  const ox = node.x();
  const oy = node.y();

  const toWorld = (p: { x: number; y: number }) => ({
    x: ox + p.x * cos - p.y * sin,
    y: oy + p.x * sin + p.y * cos,
  });

  return {
    tl: toWorld(tl),
    tr: toWorld(tr),
    bl: toWorld(bl),
    br: toWorld(br),
    top: toWorld(midTop),
    bottom: toWorld(midBottom),
    left: toWorld(midLeft),
    right: toWorld(midRight),
  };
}

const clampSkew = (v: number) => Math.max(-1.5, Math.min(1.5, v));

function useImage(src: string) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    if (!src) return;
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.src = src;
    img.onload = () => setImage(img);
    img.onerror = () => {
      const img2 = new window.Image();
      img2.src = src;
      img2.onload = () => setImage(img2);
    };
  }, [src]);
  return image;
}

// ─── Skew handle components ───────────────────────────────────────────────────
/**
 * A single Photoshop-style mid-side skew handle (diamond).
 * axis='x' → dragging left/right changes skewX
 * axis='y' → dragging up/down changes skewY
 */
function SkewHandle({
  x, y, axis, currentSkew, nodeW, nodeH, zoom, rotation,
  onSkewChange,
  onSkewEnd,
}: {
  x: number;
  y: number;
  axis: 'x' | 'y';
  currentSkew: number;
  nodeW: number;
  nodeH: number;
  zoom: number;
  rotation: number;
  onSkewChange: (val: number) => void;
  onSkewEnd: (val: number) => void;
}) {
  const SIZE = 8 / zoom;
  const OUTER = SIZE * 2;
  const dragStart = useRef<{ px: number; py: number; skew: number } | null>(null);
  const latestSkew = useRef(currentSkew);

  return (
    <Group x={x} y={y}>
      <Rect
        x={-OUTER}
        y={-OUTER}
        width={OUTER * 2}
        height={OUTER * 2}
        fill="transparent"
        draggable
        onMouseEnter={(e) => {
          const stage = e.target.getStage();
          if (stage) stage.container().style.cursor = axis === 'x' ? 'ew-resize' : 'ns-resize';
        }}
        onMouseLeave={(e) => {
          const stage = e.target.getStage();
          if (stage) stage.container().style.cursor = '';
        }}
        onDragStart={(e) => {
          const stage = e.target.getStage();
          const ptr = stage?.getPointerPosition();
          if (!ptr) return;
          dragStart.current = { px: ptr.x, py: ptr.y, skew: currentSkew };
          latestSkew.current = currentSkew;
        }}
        onDragMove={(e) => {
          const node = e.target;
          node.position({ x: -OUTER, y: -OUTER });
          const stage = node.getStage();
          const ptr = stage?.getPointerPosition();
          if (!ptr || !dragStart.current) return;

          const dxWorld = (ptr.x - dragStart.current.px) / zoom;
          const dyWorld = (ptr.y - dragStart.current.py) / zoom;
          const rot = (-rotation * Math.PI) / 180;
          const dx = dxWorld * Math.cos(rot) - dyWorld * Math.sin(rot);
          const dy = dxWorld * Math.sin(rot) + dyWorld * Math.cos(rot);

          const next = axis === 'x'
            ? clampSkew(dragStart.current.skew + dx / Math.max(1, nodeH))
            : clampSkew(dragStart.current.skew + dy / Math.max(1, nodeW));
          latestSkew.current = next;
          onSkewChange(next);
        }}
        onDragEnd={() => {
          dragStart.current = null;
          onSkewEnd(latestSkew.current);
        }}
      />
      <Rect
        x={-SIZE}
        y={-SIZE}
        width={SIZE * 2}
        height={SIZE * 2}
        rotation={45}
        fill="#ffffff"
        stroke="#EC6B1F"
        strokeWidth={2 / zoom}
        listening={false}
        shadowColor="rgba(0,0,0,0.3)"
        shadowBlur={4 / zoom}
        shadowOffsetY={1 / zoom}
      />
      {axis === 'x' ? (
        <Line
          points={[-SIZE * 1.4, 0, SIZE * 1.4, 0]}
          stroke="#EC6B1F"
          strokeWidth={1.5 / zoom}
          listening={false}
        />
      ) : (
        <Line
          points={[0, -SIZE * 1.4, 0, SIZE * 1.4]}
          stroke="#EC6B1F"
          strokeWidth={1.5 / zoom}
          listening={false}
        />
      )}
    </Group>
  );
}

type CornerType = 'tl' | 'tr' | 'bl' | 'br';

/**
 * Photoshop-style corner skew handle:
 * Dragging any corner bends/skews that corner in 2D (adjusting skewX, skewY, and anchor origin).
 */
function CornerSkewHandle({
  corner,
  x,
  y,
  obj,
  zoom,
  onLiveTransform,
  onCommitTransform,
}: {
  corner: CornerType;
  x: number;
  y: number;
  obj: CanvasObject;
  zoom: number;
  onLiveTransform: (t: { x: number; y: number; skewX: number; skewY: number }) => void;
  onCommitTransform: (t: { x: number; y: number; skewX: number; skewY: number }) => void;
}) {
  const SIZE = 9 / zoom;
  const OUTER = SIZE * 2;
  const dragStart = useRef<{
    px: number;
    py: number;
    ox: number;
    oy: number;
    sx: number;
    sy: number;
  } | null>(null);
  const latest = useRef({
    x: obj.x,
    y: obj.y,
    skewX: obj.skewX ?? 0,
    skewY: obj.skewY ?? 0,
  });

  return (
    <Group x={x} y={y}>
      <Rect
        x={-OUTER}
        y={-OUTER}
        width={OUTER * 2}
        height={OUTER * 2}
        fill="transparent"
        draggable
        onMouseEnter={(e) => {
          const stage = e.target.getStage();
          if (stage) stage.container().style.cursor = 'move';
        }}
        onMouseLeave={(e) => {
          const stage = e.target.getStage();
          if (stage) stage.container().style.cursor = '';
        }}
        onDragStart={(e) => {
          const stage = e.target.getStage();
          const ptr = stage?.getPointerPosition();
          if (!ptr) return;
          dragStart.current = {
            px: ptr.x,
            py: ptr.y,
            ox: obj.x,
            oy: obj.y,
            sx: obj.skewX ?? 0,
            sy: obj.skewY ?? 0,
          };
          latest.current = {
            x: obj.x,
            y: obj.y,
            skewX: obj.skewX ?? 0,
            skewY: obj.skewY ?? 0,
          };
        }}
        onDragMove={(e) => {
          const node = e.target;
          node.position({ x: -OUTER, y: -OUTER });
          const stage = node.getStage();
          const ptr = stage?.getPointerPosition();
          if (!ptr || !dragStart.current) return;

          const s = dragStart.current;
          const dxWorld = (ptr.x - s.px) / zoom;
          const dyWorld = (ptr.y - s.py) / zoom;

          const rotRad = (obj.rotation * Math.PI) / 180;
          const cos = Math.cos(rotRad);
          const sin = Math.sin(rotRad);

          // Rotate world delta into object's local unrotated space
          const dx = dxWorld * cos + dyWorld * sin;
          const dy = -dxWorld * sin + dyWorld * cos;

          const w = Math.max(1, obj.width * (obj.scaleX || 1));
          const h = Math.max(1, obj.height * (obj.scaleY || 1));

          let nextSx = s.sx;
          let nextSy = s.sy;
          let shiftLocalX = 0;
          let shiftLocalY = 0;

          if (corner === 'br') {
            nextSx = clampSkew(s.sx + dx / h);
            nextSy = clampSkew(s.sy + dy / w);
          } else if (corner === 'tr') {
            nextSx = clampSkew(s.sx - dx / h);
            nextSy = clampSkew(s.sy + dy / w);
            shiftLocalX = dx;
          } else if (corner === 'bl') {
            nextSx = clampSkew(s.sx + dx / h);
            nextSy = clampSkew(s.sy - dy / w);
            shiftLocalY = dy;
          } else if (corner === 'tl') {
            nextSx = clampSkew(s.sx - dx / h);
            nextSy = clampSkew(s.sy - dy / w);
            shiftLocalX = dx;
            shiftLocalY = dy;
          }

          const nextX = s.ox + shiftLocalX * cos - shiftLocalY * sin;
          const nextY = s.oy + shiftLocalX * sin + shiftLocalY * cos;

          latest.current = { x: nextX, y: nextY, skewX: nextSx, skewY: nextSy };
          onLiveTransform(latest.current);
        }}
        onDragEnd={() => {
          dragStart.current = null;
          onCommitTransform(latest.current);
        }}
      />
      {/* Corner skew diamond */}
      <Rect
        x={-SIZE}
        y={-SIZE}
        width={SIZE * 2}
        height={SIZE * 2}
        rotation={45}
        fill="#FFB531"
        stroke="#ffffff"
        strokeWidth={2 / zoom}
        listening={false}
        shadowColor="rgba(0,0,0,0.35)"
        shadowBlur={5 / zoom}
      />
    </Group>
  );
}

function ProductObject({
  obj,
  stackIndex,
  isSelected,
  skewMode,
  stageSize,
  zoom,
  onSelect,
  onChange,
  onGuidesChange,
}: {
  obj: CanvasObject;
  stackIndex: number;
  isSelected: boolean;
  skewMode: boolean;
  stageSize: { width: number; height: number };
  zoom: number;
  onSelect: () => void;
  onChange: (changes: Partial<CanvasObject>) => void;
  onGuidesChange: (guides: { v: number | null; h: number | null }) => void;
}) {
  const shapeRef = useRef<Konva.Image>(null);
  const trRef = useRef<Konva.Transformer>(null);
  const skewGroupRef = useRef<Konva.Group>(null);
  const image = useImage(obj.image);

  // Live transform state while dragging skew/corner handles
  const [liveTransform, setLiveTransform] = useState({
    x: obj.x,
    y: obj.y,
    skewX: obj.skewX ?? 0,
    skewY: obj.skewY ?? 0,
  });

  // Keep liveTransform in sync when store changes (e.g., drag, resize, undo)
  useEffect(() => {
    setLiveTransform({
      x: obj.x,
      y: obj.y,
      skewX: obj.skewX ?? 0,
      skewY: obj.skewY ?? 0,
    });
  }, [obj.x, obj.y, obj.skewX, obj.skewY]);

  // Attach transformer & sync Konva zIndex stack order
  useLayoutEffect(() => {
    if (shapeRef.current) {
      const layer = shapeRef.current.getLayer();
      const maxIdx = layer ? Math.max(0, layer.getChildren().length - 1) : stackIndex;
      shapeRef.current.zIndex(Math.min(stackIndex, maxIdx));
    }
    if (isSelected && trRef.current && shapeRef.current) {
      trRef.current.nodes([shapeRef.current]);
      trRef.current.moveToTop();
      skewGroupRef.current?.moveToTop();
      trRef.current.getLayer()?.batchDraw();
    } else if (!isSelected && trRef.current) {
      trRef.current.nodes([]);
      trRef.current.getLayer()?.batchDraw();
    } else {
      shapeRef.current?.getLayer()?.batchDraw();
    }
  }, [isSelected, image, stackIndex, skewMode]);

  if (!obj.visible) return null;

  const centerStageX = stageSize.width / 2;
  const centerStageY = stageSize.height / 2;

  const handlePositions = isSelected && shapeRef.current
    ? getBoundingBoxPoints(shapeRef.current)
    : null;

  const applyLiveToNode = (next: { x?: number; y?: number; skewX?: number; skewY?: number }) => {
    if (!shapeRef.current) return;
    if (next.x !== undefined) shapeRef.current.x(next.x);
    if (next.y !== undefined) shapeRef.current.y(next.y);
    if (next.skewX !== undefined) shapeRef.current.skewX(next.skewX);
    if (next.skewY !== undefined) shapeRef.current.skewY(next.skewY);
    shapeRef.current.getLayer()?.batchDraw();
  };

  return (
    <>
      {/* Placeholder until image loads */}
      {!image && (
        <Rect
          ref={shapeRef as unknown as React.Ref<Konva.Rect>}
          x={liveTransform.x}
          y={liveTransform.y}
          width={obj.width}
          height={obj.height}
          rotation={obj.rotation}
          scaleX={obj.scaleX}
          scaleY={obj.scaleY}
          skewX={liveTransform.skewX}
          skewY={liveTransform.skewY}
          fill="rgba(255,181,49,0.15)"
          stroke="#FFB531"
          strokeWidth={2}
          dash={[6, 3]}
          draggable={!obj.locked}
          onClick={onSelect}
          onTap={onSelect}
          onDragEnd={(e) => onChange({ x: e.target.x(), y: e.target.y() })}
        />
      )}
      {image && (
        <KonvaImage
          ref={shapeRef}
          image={image}
          x={liveTransform.x}
          y={liveTransform.y}
          width={obj.width}
          height={obj.height}
          rotation={obj.rotation}
          scaleX={obj.scaleX}
          scaleY={obj.scaleY}
          skewX={liveTransform.skewX}
          skewY={liveTransform.skewY}
          draggable={!obj.locked}
          onClick={onSelect}
          onTap={onSelect}
          onDragMove={(e) => {
            const node = e.target;
            const objCenterX = node.x() + obj.width / 2;
            const objCenterY = node.y() + obj.height / 2;
            let vGuide: number | null = null;
            let hGuide: number | null = null;
            if (Math.abs(objCenterX - centerStageX) < 12) {
              node.x(centerStageX - obj.width / 2);
              vGuide = centerStageX;
            }
            if (Math.abs(objCenterY - centerStageY) < 12) {
              node.y(centerStageY - obj.height / 2);
              hGuide = centerStageY;
            }
            onGuidesChange({ v: vGuide, h: hGuide });
          }}
          onDragEnd={(e) => {
            onGuidesChange({ v: null, h: null });
            onChange({ x: e.target.x(), y: e.target.y() });
          }}
          onTransformEnd={() => {
            const node = shapeRef.current;
            if (!node) return;
            const uniformScale = Math.max(Math.abs(node.scaleX()), Math.abs(node.scaleY()));
            const newScaleX = node.scaleX() < 0 ? -1 : 1;
            const newScaleY = node.scaleY() < 0 ? -1 : 1;
            const aspect = obj.width / Math.max(1, obj.height);
            const newWidth = Math.max(40, Math.round(node.width() * uniformScale));
            const newHeight = Math.max(40, Math.round(newWidth / aspect));
            onChange({
              x: node.x(),
              y: node.y(),
              width: newWidth,
              height: newHeight,
              rotation: node.rotation(),
              scaleX: newScaleX,
              scaleY: newScaleY,
              skewX: liveTransform.skewX,
              skewY: liveTransform.skewY,
            });
            node.scaleX(newScaleX);
            node.scaleY(newScaleY);
          }}
          shadowColor={isSelected ? '#FFB531' : 'rgba(0,0,0,0.18)'}
          shadowBlur={isSelected ? 18 : 6}
          shadowOpacity={isSelected ? 0.7 : 0.2}
        />
      )}
      {isSelected && (
        <Transformer
          ref={trRef}
          anchorSize={16}
          borderDash={[5, 3]}
          borderStroke={skewMode ? '#EC6B1F' : '#FFB531'}
          borderStrokeWidth={2}
          anchorStroke="#EC6B1F"
          anchorFill="white"
          anchorCornerRadius={4}
          rotateEnabled={!skewMode}
          rotateAnchorOffset={28}
          keepRatio={true}
          enabledAnchors={
            skewMode
              ? []
              : ['top-left', 'top-right', 'bottom-left', 'bottom-right']
          }
          boundBoxFunc={(oldBox, newBox) => {
            if (newBox.width < 40 || newBox.height < 40) return oldBox;
            return newBox;
          }}
        />
      )}

      {/* ── Photoshop-style mid-side + corner SKEW handles ── */}
      {isSelected && handlePositions && image && (
        <Group ref={skewGroupRef}>
          {/* 4 Mid-side skew handles (always available) */}
          <SkewHandle
            x={handlePositions.left.x}
            y={handlePositions.left.y}
            axis="x"
            currentSkew={liveTransform.skewX}
            nodeW={obj.width}
            nodeH={obj.height}
            zoom={zoom}
            rotation={obj.rotation}
            onSkewChange={(v) => {
              setLiveTransform((prev) => ({ ...prev, skewX: v }));
              applyLiveToNode({ skewX: v });
            }}
            onSkewEnd={(v) => onChange({ skewX: v })}
          />
          <SkewHandle
            x={handlePositions.right.x}
            y={handlePositions.right.y}
            axis="x"
            currentSkew={liveTransform.skewX}
            nodeW={obj.width}
            nodeH={obj.height}
            zoom={zoom}
            rotation={obj.rotation}
            onSkewChange={(v) => {
              setLiveTransform((prev) => ({ ...prev, skewX: v }));
              applyLiveToNode({ skewX: v });
            }}
            onSkewEnd={(v) => onChange({ skewX: v })}
          />
          <SkewHandle
            x={handlePositions.top.x}
            y={handlePositions.top.y}
            axis="y"
            currentSkew={liveTransform.skewY}
            nodeW={obj.width}
            nodeH={obj.height}
            zoom={zoom}
            rotation={obj.rotation}
            onSkewChange={(v) => {
              setLiveTransform((prev) => ({ ...prev, skewY: v }));
              applyLiveToNode({ skewY: v });
            }}
            onSkewEnd={(v) => onChange({ skewY: v })}
          />
          <SkewHandle
            x={handlePositions.bottom.x}
            y={handlePositions.bottom.y}
            axis="y"
            currentSkew={liveTransform.skewY}
            nodeW={obj.width}
            nodeH={obj.height}
            zoom={zoom}
            rotation={obj.rotation}
            onSkewChange={(v) => {
              setLiveTransform((prev) => ({ ...prev, skewY: v }));
              applyLiveToNode({ skewY: v });
            }}
            onSkewEnd={(v) => onChange({ skewY: v })}
          />

          {/* 4 Photoshop-style Corner Skew Handles (when Skew Mode or Ctrl is held) */}
          {skewMode && (
            <>
              {(['tl', 'tr', 'bl', 'br'] as CornerType[]).map((corner) => (
                <CornerSkewHandle
                  key={corner}
                  corner={corner}
                  x={handlePositions[corner].x}
                  y={handlePositions[corner].y}
                  obj={obj}
                  zoom={zoom}
                  onLiveTransform={(t) => {
                    setLiveTransform(t);
                    applyLiveToNode(t);
                  }}
                  onCommitTransform={(t) => onChange(t)}
                />
              ))}
            </>
          )}
        </Group>
      )}
    </>
  );
}

function BackgroundImage({ src, stageWidth, stageHeight }: { src: string; stageWidth: number; stageHeight: number }) {
  const image = useImage(src);
  if (!image) return null;

  const imgAspect = image.width / image.height;
  const stageAspect = stageWidth / stageHeight;
  let w = stageWidth, h = stageHeight, x = 0, y = 0;
  if (imgAspect > stageAspect) {
    h = stageHeight;
    w = h * imgAspect;
    x = (stageWidth - w) / 2;
  } else {
    w = stageWidth;
    h = w / imgAspect;
    y = (stageHeight - h) / 2;
  }

  return <KonvaImage image={image} x={x} y={y} width={w} height={h} listening={false} />;
}

export function RoomCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage>(null);
  const [stageSize, setStageSize] = useState({ width: 800, height: 600 });
  const [guides, setGuides] = useState<{ v: number | null; h: number | null }>({ v: null, h: null });
  const [isPanning, setIsPanning] = useState(false);
  const [skewMode, setSkewMode] = useState(false);
  const [ctrlHeld, setCtrlHeld] = useState(false);
  const lastPointer = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Control' || e.key === 'Meta') setCtrlHeld(true);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'Control' || e.key === 'Meta') setCtrlHeld(false);
    };
    const onBlur = () => setCtrlHeld(false);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  const {
    objects, selectedObjectId, roomBackground, wallColor, floorType, zoom, setZoom,
    panX, panY, setPan, lighting,
    selectObject, updateObject, addObject, removeObject, saveHistory,
  } = useEditorStore();
  const { addToast } = useToastStore();
  const { t } = useAppStore();

  useEffect(() => {
    const update = () => {
      if (containerRef.current) {
        setStageSize({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  const handleStageClick = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    if (e.target === e.target.getStage()) selectObject(null);
  };

  // Smooth pinch-wheel zoom centred on cursor
  const handleWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();
    const stage = stageRef.current;
    if (!stage) return;
    const scaleBy = 1.10;
    const oldZoom = zoom;
    const newZoom = e.evt.deltaY < 0
      ? Math.min(3, oldZoom * scaleBy)
      : Math.max(0.3, oldZoom / scaleBy);

    // Pointer position in stage coords before zoom
    const pointer = stage.getPointerPosition();
    if (!pointer) { setZoom(Number(newZoom.toFixed(2))); return; }

    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldZoom,
      y: (pointer.y - stage.y()) / oldZoom,
    };
    const newPos = {
      x: pointer.x - mousePointTo.x * newZoom,
      y: pointer.y - mousePointTo.y * newZoom,
    };
    setZoom(Number(newZoom.toFixed(2)));
    setPan(newPos.x, newPos.y);
  };

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const productId = e.dataTransfer.getData('productId');
    if (!productId) return;
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    const container = containerRef.current!;
    const rect = container.getBoundingClientRect();
    const screenX = e.clientX - rect.left;
    const screenY = e.clientY - rect.top;
    // Correct for pan & zoom
    const worldX = (screenX - panX) / zoom;
    const worldY = (screenY - panY) / zoom;

    const w = Math.min(product.width, 240);
    const h = Math.min(product.height, 200);

    addObject({
      productId: product.id,
      sku: product.sku,
      x: Math.max(0, worldX - w / 2),
      y: Math.max(0, worldY - h / 2),
      width: w,
      height: h,
      rotation: 0,
      scaleX: 1,
      scaleY: 1,
      zIndex: Date.now(),
      variantId: product.variants[0]?.id,
      image: product.image,
      productName: product.name,
      price: product.price,
      locked: false,
      visible: true,
    });
    addToast(`${product.name} added to room!`, 'success');
  }, [zoom, panX, panY, addObject, addToast]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!selectedObjectId) return;
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
    if (e.key === 'Delete' || e.key === 'Backspace') {
      removeObject(selectedObjectId);
      addToast('Product removed.', 'info');
    }
  }, [selectedObjectId, removeObject, addToast]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Middle-mouse / space panning
  const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (e.evt.button === 1 || e.evt.altKey) {
      setIsPanning(true);
      lastPointer.current = { x: e.evt.clientX, y: e.evt.clientY };
    }
  };
  const handleMouseMove = (e: Konva.KonvaEventObject<MouseEvent>) => {
    if (!isPanning || !lastPointer.current) return;
    const dx = e.evt.clientX - lastPointer.current.x;
    const dy = e.evt.clientY - lastPointer.current.y;
    setPan(panX + dx, panY + dy);
    lastPointer.current = { x: e.evt.clientX, y: e.evt.clientY };
  };
  const handleMouseUp = () => { setIsPanning(false); lastPointer.current = null; };

  const bgFill = wallColor || '#F5F0E8';
  const floorColor = FLOOR_TYPES.find((f) => f.id === floorType)?.color || '#D4A76A';
  const stageW = stageSize.width;
  const stageH = stageSize.height;

  const lightingOverlay =
    lighting === 'warm'
      ? 'rgba(255, 196, 100, 0.08)'
      : lighting === 'cool'
      ? 'rgba(140, 195, 255, 0.08)'
      : 'transparent';

  return (
    <div
      ref={containerRef}
      className="w-full h-full relative select-none overflow-hidden bg-gray-200"
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      style={{ cursor: isPanning ? 'grabbing' : 'default' }}
    >
      <Stage
        ref={stageRef}
        width={stageW}
        height={stageH}
        x={panX}
        y={panY}
        scaleX={zoom}
        scaleY={zoom}
        onClick={handleStageClick}
        onTap={handleStageClick}
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        {/* Layer 1: Room Background & Floor */}
        <Layer listening={false}>
          <Rect x={0} y={0} width={stageW} height={stageH} fill={bgFill} listening={false} />
          {!roomBackground && (
            <Rect
              x={0}
              y={stageH * 0.68}
              width={stageW}
              height={stageH * 0.32}
              fill={floorColor}
              opacity={0.45}
              listening={false}
            />
          )}
          {roomBackground && (
            <BackgroundImage
              src={roomBackground}
              stageWidth={stageW}
              stageHeight={stageH}
            />
          )}
          {lightingOverlay !== 'transparent' && (
            <Rect x={0} y={0} width={stageW} height={stageH} fill={lightingOverlay} listening={false} />
          )}
        </Layer>

        {/* Layer 2: Furniture & Accessories (sorted by zIndex) */}
        <Layer>
          {[...objects]
            .sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0))
            .map((obj, idx) => (
            <ProductObject
              key={obj.objectId}
              obj={obj}
              stackIndex={idx}
              isSelected={selectedObjectId === obj.objectId}
              skewMode={skewMode || ctrlHeld}
              stageSize={stageSize}
              zoom={zoom}
              onSelect={() => selectObject(obj.objectId)}
              onChange={(changes) => {
                saveHistory();
                updateObject(obj.objectId, changes);
              }}
              onGuidesChange={setGuides}
            />
          ))}
        </Layer>

        {/* Layer 3: Alignment Guidelines */}
        <Layer listening={false}>
          {guides.v !== null && (
            <Line
              points={[guides.v, 0, guides.v, stageH]}
              stroke="#FFB531"
              strokeWidth={1.5}
              dash={[6, 4]}
            />
          )}
          {guides.h !== null && (
            <Line
              points={[0, guides.h, stageW, guides.h]}
              stroke="#FFB531"
              strokeWidth={1.5}
              dash={[6, 4]}
            />
          )}
        </Layer>
      </Stage>

      {/* Empty state */}
      {!roomBackground && objects.length === 0 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <div className="text-center p-6 sm:p-8">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/80 flex items-center justify-center mx-auto mb-4 shadow-sm">
              <span className="text-3xl sm:text-4xl">🛋️</span>
            </div>
            <h3 className="text-base sm:text-lg font-bold text-gray-700 mb-2">{t('editor.canvasReady')}</h3>
            <p className="text-gray-500 text-xs sm:text-sm max-w-xs">
              {t('editor.canvasReadyHint')}
            </p>
          </div>
        </div>
      )}

      {/* Floating Transform Mode Bar (when an object is selected) */}
      {selectedObjectId && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-white/95 backdrop-blur px-2 py-1.5 rounded-2xl shadow-lg border border-gray-200 z-10">
          <button
            onClick={() => setSkewMode(false)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              !(skewMode || ctrlHeld)
                ? 'bg-amber-400 text-gray-900 shadow-sm'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Resize</span>
          </button>
          <button
            onClick={() => setSkewMode(true)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
              skewMode || ctrlHeld
                ? 'bg-orange-500 text-white shadow-sm'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
            title="Or hold Ctrl + drag corners (Photoshop style)"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Skew Corners</span>
          </button>
          {(() => {
            const sel = objects.find((o) => o.objectId === selectedObjectId);
            if (!sel || ((sel.skewX ?? 0) === 0 && (sel.skewY ?? 0) === 0)) return null;
            return (
              <>
                <div className="w-px h-4 bg-gray-200 mx-0.5" />
                <button
                  onClick={() => {
                    saveHistory();
                    updateObject(sel.objectId, { skewX: 0, skewY: 0 });
                  }}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-orange-600 hover:bg-orange-50 transition-all"
                >
                  Reset Skew
                </button>
              </>
            );
          })()}
        </div>
      )}

      {/* Floating Zoom + Pan Controls */}
      <div className="absolute bottom-3 end-3 sm:bottom-4 sm:end-4 flex items-center gap-1 bg-white/95 backdrop-blur px-2 py-1.5 rounded-2xl shadow-lg border border-gray-200 z-10">
        <button
          onClick={() => { setZoom(Math.max(0.3, zoom - 0.15)); }}
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center text-gray-700 hover:bg-gray-100 transition-all"
          title={t('editor.zoomOut')}
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <span className="text-xs font-bold text-gray-800 w-10 sm:w-12 text-center tabular-nums">
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={() => { setZoom(Math.min(3, zoom + 0.15)); }}
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center text-gray-700 hover:bg-gray-100 transition-all"
          title={t('editor.zoomIn')}
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <div className="w-px h-5 bg-gray-200 mx-0.5" />
        <button
          onClick={() => { setZoom(1); setPan(0, 0); }}
          className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center text-gray-700 hover:bg-gray-100 transition-all"
          title={t('editor.resetView')}
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => setPan(0, 0)}
          className="hidden sm:flex w-9 h-9 rounded-xl items-center justify-center text-gray-700 hover:bg-gray-100 transition-all"
          title={t('editor.resetView')}
        >
          <Move className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Drop zone hint */}
      <div className="hidden md:block absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-none">
        <span className="text-xs text-gray-500 font-medium bg-white/85 backdrop-blur px-3.5 py-1.5 rounded-full shadow-sm whitespace-nowrap">
          {t('editor.dragHint')}
        </span>
      </div>
    </div>
  );
}
