import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useEditorStore } from '../../store/editorStore';

const WARN_TIMEOUT = 2 * 60 * 1000;   // 2 minutes
const RESET_TIMEOUT = 5 * 60 * 1000;  // 5 minutes

export function InactivityManager() {
  const navigate = useNavigate();
  const { resetCanvas } = useEditorStore();
  const [showWarning, setShowWarning] = useState(false);
  const warnTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const resetTimers = () => {
    setShowWarning(false);
    clearTimeout(warnTimer.current);
    clearTimeout(resetTimer.current);
    warnTimer.current = setTimeout(() => setShowWarning(true), WARN_TIMEOUT);
    resetTimer.current = setTimeout(() => {
      resetCanvas();
      navigate('/');
    }, RESET_TIMEOUT);
  };

  useEffect(() => {
    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart', 'scroll'];
    events.forEach(e => window.addEventListener(e, resetTimers, { passive: true }));
    resetTimers();
    return () => {
      events.forEach(e => window.removeEventListener(e, resetTimers));
      clearTimeout(warnTimer.current);
      clearTimeout(resetTimer.current);
    };
  }, []);

  return (
    <AnimatePresence>
      {showWarning && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="fixed inset-0 z-[9000] flex items-center justify-center bg-black/50 backdrop-blur-sm"
        >
          <motion.div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl mx-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 flex items-center justify-center mx-auto mb-4">
              <Clock className="w-8 h-8 text-amber-500" />
            </div>
            <h3 className="text-xl font-black text-gray-900 mb-2">Still designing your dream room?</h3>
            <p className="text-gray-500 text-sm mb-6 leading-relaxed">
              Your session will reset in a few minutes due to inactivity. Tap anywhere to continue.
            </p>
            <button
              onClick={resetTimers}
              className="w-full py-4 rounded-2xl font-bold text-gray-900 transition-all"
              style={{ background: 'linear-gradient(135deg, #FFB531, #FFC547)', boxShadow: '0 4px 16px rgba(255,181,49,0.3)' }}
            >
              Continue Designing
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
