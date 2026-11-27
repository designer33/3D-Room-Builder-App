import React, { useState, useEffect, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Package, Settings2, LayoutGrid, X } from 'lucide-react';
import { useEditorStore } from '../store/editorStore';
import { useCartStore } from '../store/cartStore';
import { useAppStore } from '../store/appStore';
import { PRODUCTS } from '../data/products';
import { EditorToolbar } from '../components/editor/EditorToolbar';
import { ProductLibrary } from '../components/editor/ProductLibrary';
import { PropertiesPanel } from '../components/editor/PropertiesPanel';
import { RoomCanvas } from '../components/editor/RoomCanvas';
import { Room3DView } from '../components/editor/Room3DView';
import { CartBar } from '../components/editor/CartBar';
import { CartModal } from '../components/editor/CartModal';
import { InactivityManager } from '../components/editor/InactivityManager';
import { AIArrangeButton } from '../components/editor/AIArrangeButton';
import { AIArrangeModal } from '../components/editor/AIArrangeModal';

type MobileDrawer = 'none' | 'products' | 'properties';

export function RoomEditorPage() {
  const [cartOpen, setCartOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [mobileDrawer, setMobileDrawer] = useState<MobileDrawer>('none');
  const canvasContainerRef = useRef<HTMLDivElement>(null);

  const { objects } = useEditorStore();
  const { syncFromObjects } = useCartStore();
  const { t } = useAppStore();

  // Keep cart in sync with canvas objects
  useEffect(() => {
    syncFromObjects(objects, PRODUCTS);
  }, [objects, syncFromObjects]);

  return (
    <div className="w-full h-full flex flex-col bg-gray-100 overflow-hidden">
      {/* Toolbar */}
      <EditorToolbar viewMode={viewMode} onViewModeChange={setViewMode} />

      {/* Main area */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Desktop Left sidebar - Product Library */}
        <div className="hidden lg:block w-80 flex-shrink-0 h-full border-e border-gray-200 shadow-md bg-white">
          <ProductLibrary />
        </div>

        {/* Center - 2D Canvas or 3D Interactive Room */}
        <div ref={canvasContainerRef} className="flex-1 relative overflow-hidden bg-gray-200">
          {viewMode === '2d' ? <RoomCanvas /> : <Room3DView />}

          {/* AI Auto-Arrange floating button — visible when objects exist in 2D mode */}
          <AnimatePresence>
            {objects.length > 0 && viewMode === '2d' && (
              <AIArrangeButton
                productCount={objects.length}
                onClick={() => setAiModalOpen(true)}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Desktop Right sidebar - Properties */}
        <div className="hidden lg:block w-72 flex-shrink-0 h-full border-s border-gray-200 shadow-md bg-white">
          <PropertiesPanel />
        </div>

        {/* Mobile/Tablet Slide-over Drawer */}
        <AnimatePresence>
          {mobileDrawer !== 'none' && (
            <div className="lg:hidden fixed inset-0 z-40 flex">
              <div
                className="fixed inset-0 bg-black/40 backdrop-blur-xs"
                onClick={() => setMobileDrawer('none')}
              />
              <div
                className={`relative z-10 w-80 max-w-[85vw] h-full bg-white shadow-2xl flex flex-col ${
                  mobileDrawer === 'properties' ? 'ms-auto' : ''
                }`}
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                  <span className="font-bold text-sm text-gray-900">
                    {mobileDrawer === 'products' ? t('editor.products') : t('editor.properties')}
                  </span>
                  <button
                    onClick={() => setMobileDrawer('none')}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-500 hover:bg-gray-100"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex-1 overflow-hidden">
                  {mobileDrawer === 'products' ? <ProductLibrary /> : <PropertiesPanel />}
                </div>
              </div>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile / Tablet Quick Switcher Bar */}
      <div className="lg:hidden bg-white border-t border-gray-200 px-3 py-1.5 flex items-center justify-around gap-2 flex-shrink-0">
        <button
          onClick={() => setMobileDrawer(mobileDrawer === 'products' ? 'none' : 'products')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all ${
            mobileDrawer === 'products' ? 'bg-amber-400 text-gray-900' : 'bg-gray-100 text-gray-700'
          }`}
        >
          <Package className="w-4 h-4" />
          {t('editor.products')}
        </button>
        <button
          onClick={() => setMobileDrawer('none')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all ${
            mobileDrawer === 'none' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-700'
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
          {t('editor.canvasTab')}
        </button>
        <button
          onClick={() => setMobileDrawer(mobileDrawer === 'properties' ? 'none' : 'properties')}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all ${
            mobileDrawer === 'properties' ? 'bg-amber-400 text-gray-900' : 'bg-gray-100 text-gray-700'
          }`}
        >
          <Settings2 className="w-4 h-4" />
          {t('editor.properties')}
        </button>
      </div>

      {/* Bottom bar */}
      <CartBar onViewProducts={() => setCartOpen(true)} />

      {/* Cart Modal */}
      <CartModal isOpen={cartOpen} onClose={() => setCartOpen(false)} />

      {/* AI Arrange Modal */}
      <AIArrangeModal
        isOpen={aiModalOpen}
        onClose={() => setAiModalOpen(false)}
        canvasRef={canvasContainerRef}
      />

      {/* Inactivity Manager */}
      <InactivityManager />
    </div>
  );
}
