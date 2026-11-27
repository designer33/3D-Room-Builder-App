import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft, Download, ShoppingCart, QrCode,
  Package, Smartphone, Check, Box, Layers
} from 'lucide-react';
import { Room3DView } from '../components/editor/Room3DView';
import { useEditorStore } from '../store/editorStore';
import { useCartStore } from '../store/cartStore';
import { useAppStore } from '../store/appStore';
import { useToastStore } from '../store/toastStore';
import { exportService } from '../services/exportService';
import { qrService } from '../services/qrService';

export function PreviewPage() {
  const navigate = useNavigate();
  const { t } = useAppStore();
  const { projectName, roomBackground, objects, wallColor, lighting } = useEditorStore();
  const { cart, checkout } = useCartStore();
  const { addToast } = useToastStore();
  const [showCart, setShowCart] = useState(false);
  const [showQR, setShowQR] = useState(false);
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkedOut, setCheckedOut] = useState(false);

  // Non-sensitive session URL for QR
  const sessionUrl = qrService.generateSessionUrl(cart.items);

  const handleCheckout = async () => {
    setCheckingOut(true);
    const result = await checkout();
    setCheckingOut(false);
    if (result.success) {
      setCheckedOut(true);
      addToast(t('cart.cartAdded'), 'success');
    }
  };

  const handleExport = async () => {
    addToast(t('notifications.exportStarted'), 'info');
    try {
      const dataUrl = await exportService.exportRoomToPng({
        projectName,
        roomBackground,
        wallColor,
        lighting,
        objects,
      });
      const safeName = (projectName || 'mdc-room-design').toLowerCase().replace(/[^a-z0-9]+/g, '-');
      exportService.triggerDownload(dataUrl, `${safeName}.png`);
      addToast('Design exported as high-res PNG!', 'success');
    } catch {
      addToast(t('common.error'), 'error');
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-gray-900">
      {/* Top bar */}
      <div className="bg-black/80 backdrop-blur px-4 sm:px-6 py-3 sm:py-4 flex flex-wrap items-center justify-between gap-2 flex-shrink-0 z-10">
        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg" style={{ background: 'linear-gradient(135deg, #FFB531, #EC6B1F)' }} />
            <span className="text-white font-black text-sm">MDC</span>
          </div>
          <div className="w-px h-6 bg-white/20" />
          <div>
            <p className="text-white/60 text-xs">{t('preview.previewMode')}</p>
            <p className="text-white font-bold text-sm truncate max-w-[140px] sm:max-w-none">{projectName}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center bg-white/10 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('2d')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === '2d' ? 'bg-white text-gray-900' : 'text-white/80 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              2D
            </button>
            <button
              onClick={() => setViewMode('3d')}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                viewMode === '3d' ? 'bg-amber-400 text-gray-900' : 'text-white/80 hover:text-white'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              3D
            </button>
          </div>
          <div className="hidden md:block bg-white/10 rounded-xl px-4 py-2 text-white text-sm font-semibold">
            <span className="text-white/60 me-1">{t('preview.totalItems')}:</span>
            {cart.itemCount}
          </div>
          <div className="hidden sm:block bg-white/10 rounded-xl px-3 sm:px-4 py-2 text-white text-xs sm:text-sm font-semibold">
            <span className="text-white/60 me-1">{t('preview.totalPrice')}:</span>
            SAR {cart.total.toLocaleString()}
          </div>
          <button
            onClick={() => navigate('/editor')}
            className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-white/10 text-white text-xs sm:text-sm font-semibold hover:bg-white/20 transition-all"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span className="hidden sm:inline">{t('preview.continueEditing')}</span>
          </button>
        </div>
      </div>

      {/* Preview area */}
      <div className="flex-1 relative overflow-hidden flex items-center justify-center p-3 sm:p-8">
        {viewMode === '3d' ? (
          <div className="max-w-5xl w-full rounded-3xl overflow-hidden shadow-2xl" style={{ aspectRatio: '16/9' }}>
            <Room3DView />
          </div>
        ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative max-w-5xl w-full rounded-3xl overflow-hidden shadow-2xl"
          style={{ aspectRatio: '16/9', background: wallColor }}
        >
          {roomBackground && (
            <img
              src={roomBackground}
              alt="Room"
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}

          {/* Product overlays */}
          {objects.map((obj) => (
            <div
              key={obj.objectId}
              className="absolute"
              style={{
                left: `${(obj.x / 1000) * 100}%`,
                top: `${(obj.y / 700) * 100}%`,
                width: `${(obj.width / 1000) * 100}%`,
                transform: `rotate(${obj.rotation}deg)`,
              }}
            >
              <img src={obj.image} alt={obj.productName} className="w-full h-auto object-contain" />
            </div>
          ))}

          {/* MDC branding overlay */}
          <div className="absolute bottom-4 right-4 flex items-center gap-2 bg-black/30 backdrop-blur px-3 py-2 rounded-xl">
            <div className="w-5 h-5 rounded" style={{ background: '#FFB531' }} />
            <span className="text-white text-xs font-bold">MDC Home Furnishings</span>
          </div>

          {/* Empty state */}
          {!roomBackground && objects.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="text-white/40 text-lg font-medium">Your room design will appear here</p>
            </div>
          )}
        </motion.div>
        )}
      </div>

      {/* Bottom action bar */}
      <div className="bg-black/80 backdrop-blur px-6 py-4 flex items-center justify-between gap-4 flex-shrink-0">
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition-all"
        >
          <Download className="w-4 h-4" />
          {t('preview.downloadDesign')}
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowCart(!showCart)}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition-all"
          >
            <Package className="w-4 h-4" />
            {t('preview.viewProducts')} ({cart.items.length})
          </button>

          <button
            onClick={() => setShowQR(true)}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition-all"
          >
            <Smartphone className="w-4 h-4" />
            {t('preview.shareOnPhone')}
          </button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleCheckout}
            disabled={checkingOut || checkedOut || cart.items.length === 0}
            className="flex items-center gap-2 px-7 py-3 rounded-xl text-sm font-bold text-gray-900 transition-all disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, #FFB531, #FFC547)', boxShadow: '0 4px 20px rgba(255,181,49,0.4)' }}
          >
            {checkedOut ? (
              <><Check className="w-4 h-4" /> Added!</>
            ) : (
              <><ShoppingCart className="w-4 h-4" /> {t('preview.addAllToCart')}</>
            )}
          </motion.button>
        </div>
      </div>

      {/* Product list panel */}
      <AnimatePresence>
        {showCart && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed inset-x-0 bottom-0 z-50 bg-white rounded-t-3xl shadow-2xl max-h-[60vh] flex flex-col"
          >
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
              <h3 className="font-black text-gray-900">Selected Products ({cart.items.length})</h3>
              <button onClick={() => setShowCart(false)} className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-all text-gray-600">✕</button>
            </div>
            <div className="overflow-y-auto p-4 space-y-3">
              {cart.items.map((item) => (
                <div key={item.productId} className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl">
                  <img src={item.image} alt={item.name} className="w-14 h-14 rounded-xl object-cover" />
                  <div className="flex-1">
                    <p className="text-xs text-gray-400">{item.sku}</p>
                    <p className="text-sm font-bold text-gray-900">{item.name}</p>
                    <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <p className="font-black text-gray-900">SAR {item.subtotal.toLocaleString()}</p>
                </div>
              ))}
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
              <span className="font-bold text-gray-900">Total: SAR {cart.total.toLocaleString()}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* QR Code Modal */}
      <AnimatePresence>
        {showQR && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
            onClick={() => setShowQR(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-14 h-14 rounded-2xl bg-amber-50 flex items-center justify-center mx-auto mb-4">
                <QrCode className="w-7 h-7 text-amber-600" />
              </div>
              <h3 className="text-xl font-black text-gray-900 mb-2">{t('preview.shareOnPhone')}</h3>
              <p className="text-sm text-gray-500 mb-6 leading-relaxed">{t('preview.qrInstruction')}</p>
              <div className="flex items-center justify-center p-4 bg-gray-50 rounded-2xl mb-6">
                <QRCodeSVG
                  value={sessionUrl}
                  size={200}
                  level="M"
                  includeMargin
                  fgColor="#242424"
                  bgColor="#FAFAF8"
                />
              </div>
              <p className="text-xs text-gray-400 mb-4">
                {cart.items.length} items · SAR {cart.total.toLocaleString()}
              </p>
              <button
                onClick={() => setShowQR(false)}
                className="w-full py-3.5 rounded-2xl font-bold text-gray-900 transition-all"
                style={{ background: 'linear-gradient(135deg, #FFB531, #FFC547)' }}
              >
                Done
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
