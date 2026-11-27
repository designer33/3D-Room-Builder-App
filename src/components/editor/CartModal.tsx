import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, Plus, Minus, ShoppingCart, Check, Loader2 } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import { useAppStore } from '../../store/appStore';
import { useToastStore } from '../../store/toastStore';

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CartModal({ isOpen, onClose }: CartModalProps) {
  const { cart, removeItem, updateQuantity, checkout } = useCartStore();
  const { t } = useAppStore();
  const { addToast } = useToastStore();
  const [checking, setChecking] = useState(false);
  const [done, setDone] = useState(false);

  const handleCheckout = async () => {
    setChecking(true);
    const result = await checkout();
    setChecking(false);
    if (result.success) {
      setDone(true);
      addToast(t('cart.cartAdded'), 'success');
      setTimeout(() => { setDone(false); onClose(); }, 2000);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-end bg-black/40 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="w-full max-w-lg h-full bg-white shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-gray-900">{t('cart.cartSummary')}</h2>
                <p className="text-sm text-gray-500">{cart.itemCount} items in your design</p>
              </div>
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-all"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cart.items.length === 0 ? (
                <div className="py-16 text-center">
                  <ShoppingCart className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p className="text-sm text-gray-500 font-medium">{t('cart.emptyCart')}</p>
                </div>
              ) : (
                cart.items.map((item) => (
                  <motion.div
                    key={`${item.productId}-${item.variantId}`}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-100"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 rounded-xl object-cover border border-gray-100"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-400 font-medium">{item.sku}</p>
                      <p className="text-sm font-bold text-gray-900 leading-tight">{item.name}</p>
                      {item.variantName && (
                        <p className="text-xs text-gray-500 mt-0.5">{item.variantName}</p>
                      )}
                      <p className="text-sm font-black text-gray-900 mt-1">
                        SAR {item.subtotal.toLocaleString()}
                      </p>
                    </div>

                    {/* Quantity */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity - 1, item.variantId)}
                        className="w-7 h-7 rounded-lg bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-100 transition-all"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center text-sm font-bold">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1, item.variantId)}
                        className="w-7 h-7 rounded-lg bg-white border border-gray-200 flex items-center justify-center hover:bg-gray-100 transition-all"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(item.productId, item.variantId)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-red-400 hover:bg-red-50 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer */}
            {cart.items.length > 0 && (
              <div className="px-6 py-5 border-t border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-semibold text-gray-600">{t('cart.grandTotal')}</span>
                  <span className="text-xl font-black text-gray-900">SAR {cart.total.toLocaleString()}</span>
                </div>
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={handleCheckout}
                  disabled={checking || done}
                  className="w-full py-4 rounded-2xl font-bold text-gray-900 flex items-center justify-center gap-2 transition-all disabled:opacity-70"
                  style={{ background: 'linear-gradient(135deg, #FFB531, #FFC547)', boxShadow: '0 4px 20px rgba(255,181,49,0.4)' }}
                >
                  {done ? (
                    <><Check className="w-5 h-5" /> {t('cart.cartAdded')}</>
                  ) : checking ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
                  ) : (
                    <><ShoppingCart className="w-5 h-5" /> {t('cart.addAllToCart')}</>
                  )}
                </motion.button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
