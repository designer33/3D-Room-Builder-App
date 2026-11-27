import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trash2, Copy, ChevronUp, ChevronDown, Lock, Unlock, FlipHorizontal2,
  Settings2, LayoutGrid, AlignLeft, AlignCenter, AlignRight
} from 'lucide-react';
import { useEditorStore } from '../../store/editorStore';
import { useAppStore } from '../../store/appStore';
import { PRODUCTS } from '../../data/products';
import { WALL_COLORS, FLOOR_TYPES, LIGHTING_OPTIONS } from '../../data/roomTemplates';

type Tab = 'properties' | 'room';

export function PropertiesPanel() {
  const { t, language } = useAppStore();
  const {
    selectedObjectId, objects, getSelectedObject,
    updateObject, removeObject, duplicateObject,
    bringForward, sendBackward,
    wallColor, setWallColor, floorType, setFloorType,
    lighting, setLighting, setBackground,
  } = useEditorStore();

  const [tab, setTab] = useState<Tab>('properties');
  const selected = getSelectedObject();
  const product = selected ? PRODUCTS.find(p => p.id === selected.productId) : null;

  const handleVariantChange = (variantId: string) => {
    if (!selected || !product) return;
    const variant = product.variants.find(v => v.id === variantId);
    if (!variant) return;
    updateObject(selected.objectId, {
      variantId,
      image: variant.image || product.image,
    });
  };

  return (
    <div className="h-full flex flex-col">
      {/* Tabs */}
      <div className="flex border-b border-gray-100">
        {(['properties', 'room'] as Tab[]).map((t_) => (
          <button
            key={t_}
            onClick={() => setTab(t_)}
            className={`flex-1 py-3.5 text-xs font-bold flex items-center justify-center gap-1.5 transition-all border-b-2 ${
              tab === t_
                ? 'text-amber-600 border-amber-400'
                : 'text-gray-500 border-transparent hover:text-gray-700'
            }`}
          >
            {t_ === 'properties' ? <Settings2 className="w-3.5 h-3.5" /> : <LayoutGrid className="w-3.5 h-3.5" />}
            {t_ === 'properties' ? t('editor.properties') : t('editor.roomSettings')}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {tab === 'properties' ? (
            <motion.div
              key="properties"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="p-4"
            >
              {selected && product ? (
                <div className="space-y-4">
                  {/* Product info */}
                  <div className="bg-gray-50 rounded-2xl p-4">
                    <div className="flex items-start gap-3">
                      <img
                        src={product.thumbnail}
                        alt={product.name}
                        className="w-16 h-16 rounded-xl object-cover border border-gray-100"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs text-amber-600 font-semibold">{product.sku}</p>
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                            {t('editor.quantity')}: {objects.filter((o) => o.productId === product.id).length}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-gray-900 leading-tight mt-0.5">
                          {language === 'ar' ? product.nameAr : product.name}
                        </p>
                        <p className="text-sm font-black text-gray-900 mt-1">
                          SAR {product.price.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Variants */}
                  {product.variants.length > 0 && (
                    <Section title={t('editor.variants')}>
                      <div className="space-y-2">
                        {product.variants.map((v) => (
                          <button
                            key={v.id}
                            onClick={() => handleVariantChange(v.id)}
                            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-all ${
                              selected.variantId === v.id
                                ? 'bg-amber-50 border-2 border-amber-400'
                                : 'border-2 border-gray-100 hover:border-gray-200'
                            }`}
                          >
                            {v.color && (
                              <div
                                className="w-5 h-5 rounded-full border border-gray-200 flex-shrink-0"
                                style={{ background: v.color }}
                              />
                            )}
                            <span className="font-medium text-gray-700">{v.name}</span>
                            {selected.variantId === v.id && (
                              <span className="ms-auto text-amber-500">✓</span>
                            )}
                          </button>
                        ))}
                      </div>
                    </Section>
                  )}

                  {/* Transform (Proportions strictly locked) */}
                  <Section title={t('editor.transform')}>
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2.5 py-1.5 rounded-lg mb-2">
                      <Lock className="w-3 h-3 flex-shrink-0" />
                      <span>{t('editor.proportionsLocked')}</span>
                    </div>

                    {/* Proportional Size Slider */}
                    <div className="mb-3">
                      <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                        <span className="font-semibold">{t('editor.sizeScale')}</span>
                        <span className="font-bold text-gray-900 tabular-nums">
                          {Math.round((selected.width / Math.max(1, product.width)) * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={40}
                        max={220}
                        value={Math.round((selected.width / Math.max(1, product.width)) * 100)}
                        onChange={(e) => {
                          const pct = Number(e.target.value) / 100;
                          const aspect = selected.width / Math.max(1, selected.height);
                          const w = Math.max(40, Math.round(product.width * pct));
                          const h = Math.max(40, Math.round(w / aspect));
                          updateObject(selected.objectId, { width: w, height: h });
                        }}
                        className="w-full accent-amber-400"
                      />
                    </div>

                    {/* 3D / Rotation Slider */}
                    <div className="mb-3">
                      <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                        <span className="font-semibold">{t('editor.rotate3d')}</span>
                        <span className="font-bold text-gray-900 tabular-nums">
                          {Math.round(selected.rotation)}°
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={360}
                        value={Math.round(((selected.rotation % 360) + 360) % 360)}
                        onChange={(e) => updateObject(selected.objectId, { rotation: Number(e.target.value) })}
                        className="w-full accent-amber-400"
                      />
                    </div>

                    {/* Skew info badge — skew is set via bounding-box handles on canvas */}
                    {((selected.skewX ?? 0) !== 0 || (selected.skewY ?? 0) !== 0) && (
                      <div className="mb-3 flex items-center justify-between bg-orange-50 border border-orange-200 rounded-xl px-3 py-2">
                        <span className="text-[11px] font-semibold text-orange-700">
                          Skew active ({(selected.skewX ?? 0).toFixed(2)}, {(selected.skewY ?? 0).toFixed(2)})
                        </span>
                        <button
                          onClick={() => updateObject(selected.objectId, { skewX: 0, skewY: 0 })}
                          className="text-[10px] font-bold text-orange-600 hover:text-orange-800 ml-2"
                        >
                          Reset
                        </button>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      <NumberInput
                        label={t('editor.width')}
                        value={Math.round(selected.width)}
                        onChange={(v) => {
                          const aspect = selected.width / Math.max(1, selected.height);
                          const w = Math.max(40, v);
                          updateObject(selected.objectId, { width: w, height: Math.max(40, Math.round(w / aspect)) });
                        }}
                      />
                      <NumberInput
                        label={t('editor.height')}
                        value={Math.round(selected.height)}
                        onChange={(v) => {
                          const aspect = selected.width / Math.max(1, selected.height);
                          const h = Math.max(40, v);
                          updateObject(selected.objectId, { width: Math.max(40, Math.round(h * aspect)), height: h });
                        }}
                      />
                      <NumberInput
                        label={t('editor.posX')}
                        value={Math.round(selected.x)}
                        onChange={(v) => updateObject(selected.objectId, { x: v })}
                      />
                      <NumberInput
                        label={t('editor.posY')}
                        value={Math.round(selected.y)}
                        onChange={(v) => updateObject(selected.objectId, { y: v })}
                      />
                    </div>
                  </Section>

                  {/* Actions */}
                  <Section title={t('editor.actions')}>
                    <div className="grid grid-cols-2 gap-2">
                      <ActionBtn
                        icon={<Copy className="w-4 h-4" />}
                        label={t('editor.duplicate')}
                        onClick={() => duplicateObject(selected.objectId)}
                      />
                      <ActionBtn
                        icon={<Trash2 className="w-4 h-4" />}
                        label={t('editor.delete')}
                        onClick={() => removeObject(selected.objectId)}
                        danger
                      />
                      <ActionBtn
                        icon={<ChevronUp className="w-4 h-4" />}
                        label={t('editor.bringForward')}
                        onClick={() => bringForward(selected.objectId)}
                      />
                      <ActionBtn
                        icon={<ChevronDown className="w-4 h-4" />}
                        label={t('editor.sendBackward')}
                        onClick={() => sendBackward(selected.objectId)}
                      />
                      <ActionBtn
                        icon={selected.locked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                        label={selected.locked ? t('editor.unlock') : t('editor.lock')}
                        onClick={() => updateObject(selected.objectId, { locked: !selected.locked })}
                      />
                      <ActionBtn
                        icon={<FlipHorizontal2 className="w-4 h-4" />}
                        label={t('editor.flipH')}
                        onClick={() => updateObject(selected.objectId, { scaleX: -1 * (selected.scaleX || 1) })}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-2">
                      <ActionBtn
                        icon={<AlignLeft className="w-4 h-4" />}
                        label={t('editor.alignLeft')}
                        onClick={() => updateObject(selected.objectId, { x: 40 })}
                      />
                      <ActionBtn
                        icon={<AlignCenter className="w-4 h-4" />}
                        label={t('editor.alignCenter')}
                        onClick={() => updateObject(selected.objectId, { x: Math.max(0, 400 - selected.width / 2) })}
                      />
                      <ActionBtn
                        icon={<AlignRight className="w-4 h-4" />}
                        label={t('editor.alignRight')}
                        onClick={() => updateObject(selected.objectId, { x: Math.max(0, 760 - selected.width) })}
                      />
                    </div>
                  </Section>
                </div>
              ) : (
                <div className="py-16 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-3">
                    <Settings2 className="w-6 h-6 text-gray-400" />
                  </div>
                  <p className="text-sm font-medium text-gray-500 max-w-[180px] mx-auto leading-relaxed">
                    {t('editor.selectItem')}
                  </p>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="room"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="p-4 space-y-5"
            >
              {/* Wall Color */}
              <Section title={t('editor.walls')}>
                <div className="flex gap-2 flex-wrap">
                  {WALL_COLORS.map((w) => (
                    <button
                      key={w.id}
                      title={language === 'ar' ? w.nameAr : w.name}
                      onClick={() => setWallColor(w.hex)}
                      className={`w-9 h-9 rounded-xl border-2 transition-all shadow-sm ${
                        wallColor === w.hex ? 'border-amber-400 scale-110' : 'border-gray-200 hover:border-gray-400'
                      }`}
                      style={{ background: w.hex }}
                    />
                  ))}
                </div>
              </Section>

              {/* Floor */}
              <Section title={t('editor.flooring')}>
                <div className="space-y-2">
                  {FLOOR_TYPES.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setFloorType(f.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-all border-2 ${
                        floorType === f.id ? 'border-amber-400 bg-amber-50' : 'border-gray-100 hover:border-gray-200'
                      }`}
                    >
                      <div className="w-6 h-6 rounded-lg" style={{ background: f.color }} />
                      {language === 'ar' ? f.nameAr : f.name}
                      {floorType === f.id && <span className="ml-auto text-amber-500 text-xs">✓</span>}
                    </button>
                  ))}
                </div>
              </Section>

              {/* Lighting */}
              <Section title={t('editor.lighting')}>
                <div className="grid grid-cols-3 gap-2">
                  {LIGHTING_OPTIONS.map((l) => (
                    <button
                      key={l.id}
                      onClick={() => setLighting(l.id)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold transition-all border-2 ${
                        lighting === l.id ? 'border-amber-400 bg-amber-50 text-amber-700' : 'border-gray-100 text-gray-600 hover:border-gray-200'
                      }`}
                    >
                      {language === 'ar' ? l.nameAr : l.name}
                    </button>
                  ))}
                </div>
              </Section>

              {/* Background */}
              <Section title={t('editor.background')}>
                <div className="space-y-2">
                  <button
                    onClick={() => document.getElementById('bg-upload')?.click()}
                    className="w-full py-2.5 px-3 rounded-xl text-xs font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all text-left"
                  >
                    📁 {t('editor.replaceBackground')}
                  </button>
                  <input
                    id="bg-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = (ev) => setBackground(ev.target?.result as string);
                      reader.readAsDataURL(file);
                    }}
                  />
                  <button
                    onClick={() => setBackground(null)}
                    className="w-full py-2.5 px-3 rounded-xl text-xs font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all text-left"
                  >
                    🔄 {t('editor.resetBackground')}
                  </button>
                </div>
              </Section>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">{title}</p>
      {children}
    </div>
  );
}

function NumberInput({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div>
      <label className="text-xs text-gray-500 font-medium block mb-1">{label}</label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full px-2 py-2 text-xs bg-gray-100 rounded-lg border-2 border-transparent focus:border-amber-400 outline-none font-medium"
      />
    </div>
  );
}

function ActionBtn({ icon, label, onClick, danger = false }: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all border ${
        danger
          ? 'border-red-100 bg-red-50 text-red-600 hover:bg-red-100'
          : 'border-gray-100 bg-gray-50 text-gray-700 hover:bg-gray-100'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
