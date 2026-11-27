import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ChevronRight } from 'lucide-react';
import { useAppStore } from '../../store/appStore';

interface AIArrangeButtonProps {
  productCount: number;
  onClick: () => void;
}

export function AIArrangeButton({ productCount, onClick }: AIArrangeButtonProps) {
  const [showLabel, setShowLabel] = useState(true);
  const { t } = useAppStore();

  // Collapse label after 5s to save space, but keep pulsing
  useEffect(() => {
    const tmr = setTimeout(() => setShowLabel(false), 5000);
    return () => clearTimeout(tmr);
  }, []);

  return (
    <motion.div
      className="absolute z-20 bottom-16 end-4"
      initial={{ scale: 0, opacity: 0, y: 40 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0, opacity: 0, y: 40 }}
      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
    >
      {/* Outer glow ring — attention pulse */}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background: 'radial-gradient(circle, rgba(255,181,49,0.6) 0%, transparent 70%)',
          transform: 'scale(1.6)',
        }}
        animate={{ opacity: [0.6, 1, 0.6], scale: [1.4, 1.9, 1.4] }}
        transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
      />

      <motion.button
        onClick={onClick}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.96 }}
        className="relative flex items-center gap-2 px-4 py-3 rounded-full shadow-2xl text-white font-bold text-sm select-none overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #FFB531 0%, #EC6B1F 100%)',
          boxShadow: '0 8px 32px rgba(236,107,31,0.55), 0 2px 8px rgba(0,0,0,0.18)',
          minHeight: 52,
        }}
      >
        {/* Shimmer overlay */}
        <motion.div
          className="absolute inset-0 opacity-30"
          style={{
            background: 'linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.7) 50%, transparent 70%)',
            backgroundSize: '200% 100%',
          }}
          animate={{ backgroundPosition: ['-100% 0', '200% 0'] }}
          transition={{ repeat: Infinity, duration: 2.4, ease: 'linear' }}
        />

        {/* Sparkle icon with bounce */}
        <motion.div
          animate={{ rotate: [0, 20, -20, 0], scale: [1, 1.25, 1] }}
          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
        >
          <Sparkles className="w-5 h-5 text-white drop-shadow" />
        </motion.div>

        <AnimatePresence>
          {showLabel && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              className="whitespace-nowrap overflow-hidden"
              style={{ fontSize: 13 }}
            >
              {t('editor.aiAutoArrange')}
            </motion.span>
          )}
        </AnimatePresence>

        {/* Product count badge */}
        {productCount > 0 && (
          <motion.span
            key={productCount}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex items-center justify-center w-5 h-5 rounded-full text-xs font-black"
            style={{
              background: 'rgba(255,255,255,0.28)',
              border: '1.5px solid rgba(255,255,255,0.5)',
              minWidth: 20,
            }}
          >
            {productCount}
          </motion.span>
        )}

        {!showLabel && <ChevronRight className="w-3.5 h-3.5 opacity-70 rtl:rotate-180" />}
      </motion.button>

      {/* Tooltip */}
      <AnimatePresence>
        {!showLabel && (
          <motion.div
            initial={{ opacity: 0, y: 4, x: 10 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0 }}
            className="hidden sm:block absolute end-full me-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ whiteSpace: 'nowrap' }}
          >
            <div className="bg-gray-900/90 text-white text-xs font-semibold px-3 py-1.5 rounded-xl shadow-lg">
              ✨ {t('editor.aiAutoArrange')} ({productCount})
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
