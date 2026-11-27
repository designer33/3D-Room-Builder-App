import React from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Package } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import { useAppStore } from '../../store/appStore';

interface CartBarProps {
  onViewProducts: () => void;
}

export function CartBar({ onViewProducts }: CartBarProps) {
  const { cart } = useCartStore();
  const { t } = useAppStore();

  return (
    <div className="bg-white border-t border-gray-200 px-3 sm:px-6 py-2.5 sm:py-3 flex items-center gap-2 sm:gap-4 shadow-toolbar flex-shrink-0">
      {/* Summary info */}
      <div className="flex items-center gap-3 sm:gap-6 flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-shrink-0">
          <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center">
            <Package className="w-4 h-4 text-amber-600" />
          </div>
          <div>
            <p className="text-[10px] sm:text-xs text-gray-500">{t('cart.selectedItems')}</p>
            <p className="text-xs sm:text-sm font-black text-gray-900">{cart.items.length}</p>
          </div>
        </div>

        <div className="w-px h-8 bg-gray-100 flex-shrink-0" />

        <div className="flex-shrink-0">
          <p className="text-[10px] sm:text-xs text-gray-500">{t('cart.total')}</p>
          <p className="text-xs sm:text-sm font-black text-gray-900">
            {t('cart.currency')} {cart.total.toLocaleString()}
          </p>
        </div>

        {/* Item preview pills */}
        <div className="hidden lg:flex gap-1.5 flex-1 overflow-hidden">
          {cart.items.slice(0, 4).map((item) => (
            <div key={item.productId} className="flex items-center gap-1.5 bg-gray-100 rounded-lg px-2.5 py-1.5 flex-shrink-0">
              <img src={item.image} alt={item.name} className="w-5 h-5 rounded object-cover" />
              <span className="text-xs font-medium text-gray-700 max-w-[80px] truncate">{item.name}</span>
              {item.quantity > 1 && (
                <span className="text-xs font-bold text-amber-600">×{item.quantity}</span>
              )}
            </div>
          ))}
          {cart.items.length > 4 && (
            <div className="bg-gray-100 rounded-lg px-2.5 py-1.5 flex-shrink-0">
              <span className="text-xs font-semibold text-gray-500">+{cart.items.length - 4}</span>
            </div>
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
        <button
          onClick={onViewProducts}
          className="hidden sm:block px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all min-h-[40px] sm:min-h-[44px]"
        >
          {t('cart.viewProducts')}
        </button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onViewProducts}
          className="flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-gray-900 transition-all min-h-[40px] sm:min-h-[44px]"
          style={{ background: 'linear-gradient(135deg, #FFB531, #FFC547)', boxShadow: '0 4px 16px rgba(255,181,49,0.3)' }}
        >
          <ShoppingCart className="w-4 h-4" />
          <span>{t('cart.addAllToCart')}</span>
        </motion.button>
      </div>
    </div>
  );
}
