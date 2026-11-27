import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Download, RefreshCw, Undo2, CheckCircle, Loader2, X, ImageIcon, Wand2 } from 'lucide-react';
import { useEditorStore } from '../../store/editorStore';
import { useAppStore } from '../../store/appStore';
import { aiArrangeProducts } from '../../services/aiArrangeService';
import { exportService } from '../../services/exportService';
import type { ExportOptions } from '../../services/exportService';
import { generateAIRoomImage } from '../../services/aiImageService';

type Step = 'loading' | 'generating' | 'done';

interface AIArrangeModalProps {
  isOpen: boolean;
  onClose: () => void;
  canvasRef?: React.RefObject<HTMLDivElement | null>;
}

const ARRANGE_MESSAGES = [
  'Analysing room dimensions…',
  'Detecting furniture categories…',
  'Applying interior design principles…',
  'Calculating optimal flow…',
  'Polishing the arrangement…',
];

const GEN_MESSAGES = [
  'Composing professional layout…',
  'Generating AI design render…',
  'Adding lighting & finishing touches…',
  'Colour-grading the scene…',
  'Almost there…',
];

export function AIArrangeModal({ isOpen, onClose, canvasRef }: AIArrangeModalProps) {
  const [step, setStep] = useState<Step>('loading');
  const [msgIdx, setMsgIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [genMethod, setGenMethod] = useState<'gemini' | 'canvas-composite'>('canvas-composite');
  const intervalRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  const { objects, roomType, updateObject, undo, saveHistory } = useEditorStore();
  const { t } = useAppStore();

  const getCanvasSize = () => {
    const el = canvasRef?.current;
    if (el) return { width: el.offsetWidth, height: el.offsetHeight };
    return { width: 900, height: 650 };
  };

  /** Capture the Konva canvas as a data URL */
  const captureStage = (): string | null => {
    try {
      const container = canvasRef?.current;
      const canvas = container?.querySelector('canvas') as HTMLCanvasElement | null;
      return canvas ? canvas.toDataURL('image/png') : null;
    } catch {
      return null;
    }
  };

  const runArrangement = () => {
    setStep('loading');
    setMsgIdx(0);
    setProgress(0);
    setGeneratedImageUrl(null);

    clearInterval(intervalRef.current);
    const totalArrangeMs = 1800;
    const steps = ARRANGE_MESSAGES.length;
    const stepMs = totalArrangeMs / steps;

    intervalRef.current = setInterval(() => {
      setMsgIdx(prev => Math.min(prev + 1, steps - 1));
      setProgress(prev => Math.min(prev + 50 / steps, 50)); // first 50% = arrange phase
    }, stepMs);

    setTimeout(async () => {
      clearInterval(intervalRef.current);
      // ── 1. Algorithmic arrange ────────────────────────────────────────────
      const { width, height } = getCanvasSize();
      const arranged = aiArrangeProducts(objects, width, height, roomType ?? 'living-room');
      arranged.forEach(obj => updateObject(obj.objectId, obj));
      setProgress(50);

      // Give React a tick to repaint the canvas before we capture it
      await new Promise(r => setTimeout(r, 300));

      // ── 2. AI image generation phase ──────────────────────────────────────
      setStep('generating');
      setMsgIdx(0);

      let genMsgI = 0;
      intervalRef.current = setInterval(() => {
        genMsgI = Math.min(genMsgI + 1, GEN_MESSAGES.length - 1);
        setMsgIdx(genMsgI);
        setProgress(prev => Math.min(prev + 10, 95));
      }, 900);

      try {
        const stageDataUrl = captureStage() ?? '';
        const result = await generateAIRoomImage(stageDataUrl, objects, roomType ?? 'living-room');
        setGeneratedImageUrl(result.imageUrl);
        setGenMethod(result.method);
      } catch {
        // silent — still show done without generated image
      }

      clearInterval(intervalRef.current);
      setProgress(100);
      setStep('done');
    }, totalArrangeMs + 200);
  };

  useEffect(() => {
    if (isOpen) {
      saveHistory();
      runArrangement();
    }
    return () => clearInterval(intervalRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleReArrange = () => runArrangement();

  const handleUndo = () => {
    undo();
    onClose();
  };

  const handleDownload = async () => {
    setExporting(true);
    try {
      // If we have a generated image URL, download that directly
      if (generatedImageUrl) {
        exportService.triggerDownload(generatedImageUrl, 'MDC-AI-Room-Design.png');
        setExporting(false);
        return;
      }
      // Otherwise export the canvas
      const { roomBackground, wallColor, lighting, projectName } = useEditorStore.getState();
      const { width, height } = getCanvasSize();
      const opts: ExportOptions = {
        projectName: projectName ?? 'MDC Room',
        roomBackground,
        wallColor,
        lighting,
        objects,
        width,
        height,
      };
      const dataUrl = await exportService.exportRoomToPng(opts);
      exportService.triggerDownload(dataUrl, 'MDC-Room-Design.png');
    } catch {
      alert('Export failed. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const currentMessages = step === 'generating' ? GEN_MESSAGES : ARRANGE_MESSAGES;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={step === 'done' ? onClose : undefined}
          />

          {/* Modal */}
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="pointer-events-auto w-full max-w-md rounded-3xl overflow-hidden shadow-2xl"
              style={{ background: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 100%)' }}
              initial={{ scale: 0.85, y: 40, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.85, y: 40, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            >
              {/* Header gradient bar */}
              <div
                className="h-1.5 w-full"
                style={{ background: 'linear-gradient(90deg, #FFB531, #EC6B1F, #FFB531)', backgroundSize: '200% 100%' }}
              />

              <div className="p-7">
                {/* ── Loading / Generating State ── */}
                {(step === 'loading' || step === 'generating') && (
                  <div className="text-center">
                    {/* Spinning orb */}
                    <div className="relative mx-auto mb-6 w-24 h-24">
                      <motion.div
                        className="absolute inset-0 rounded-full"
                        style={{ background: 'radial-gradient(circle at 40% 40%, #FFB531, #EC6B1F)' }}
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
                      />
                      <motion.div
                        className="absolute inset-2 rounded-full bg-gray-900 flex items-center justify-center"
                        animate={{ scale: [1, 1.04, 1] }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                      >
                        {step === 'generating' ? (
                          <Wand2 className="w-8 h-8 text-yellow-400" />
                        ) : (
                          <Sparkles className="w-8 h-8 text-yellow-400" />
                        )}
                      </motion.div>
                    </div>

                    <h2 className="text-xl font-bold text-white mb-2">
                      {step === 'generating' ? t('editor.aiGenerating') : t('editor.aiDesigning')}
                    </h2>
                    <p className="text-gray-400 text-sm mb-6">
                      {step === 'generating' ? t('editor.aiGeneratingDesc') : t('editor.aiDesigningDesc')}
                    </p>

                    {/* Two-phase progress bar */}
                    <div className="rounded-full overflow-hidden h-2 bg-gray-700 mb-1">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: 'linear-gradient(90deg, #FFB531, #EC6B1F)' }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.4, ease: 'easeOut' }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-gray-500 mb-3">
                      <span>Arrange</span>
                      <span>AI Render</span>
                    </div>

                    {/* Status message */}
                    <AnimatePresence mode="wait">
                      <motion.p
                        key={`${step}-${msgIdx}`}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className="text-xs text-yellow-400 font-medium"
                      >
                        {currentMessages[msgIdx]}
                      </motion.p>
                    </AnimatePresence>
                  </div>
                )}

                {/* ── Done State ── */}
                {step === 'done' && (
                  <div className="text-center">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                      className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                      style={{ background: 'linear-gradient(135deg, #FFB531, #EC6B1F)' }}
                    >
                      <CheckCircle className="w-8 h-8 text-white" />
                    </motion.div>

                    <h2 className="text-xl font-bold text-white mb-1">
                      {t('editor.aiDoneTitle')} 🎉
                    </h2>
                    <p className="text-gray-400 text-sm mb-4">
                      {t('editor.aiDoneDesc')}
                    </p>

                    {/* AI Generated Preview */}
                    {generatedImageUrl && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="mb-5"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                            <ImageIcon className="w-3 h-3" />
                            {t('editor.aiGeneratedPreview')}
                          </p>
                          {genMethod === 'gemini' && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-900/50 text-purple-300 font-semibold">
                              ✨ Gemini AI
                            </span>
                          )}
                          {genMethod === 'canvas-composite' && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-900/40 text-amber-400 font-semibold">
                              Enhanced Render
                            </span>
                          )}
                        </div>
                        <div className="rounded-2xl overflow-hidden border border-white/10 shadow-xl">
                          <img
                            src={generatedImageUrl}
                            alt="AI Generated Room Design"
                            className="w-full object-cover max-h-52"
                          />
                        </div>
                      </motion.div>
                    )}

                    {/* Action buttons */}
                    <div className="flex flex-col gap-3">
                      {/* Primary: Download */}
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={handleDownload}
                        disabled={exporting}
                        className="w-full flex items-center justify-center gap-2.5 py-3.5 rounded-2xl font-bold text-sm text-white transition-opacity disabled:opacity-70"
                        style={{ background: 'linear-gradient(135deg, #FFB531, #EC6B1F)', boxShadow: '0 4px 20px rgba(236,107,31,0.4)' }}
                      >
                        {exporting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Download className="w-4 h-4" />
                        )}
                        {exporting ? t('common.loading') : t('editor.downloadPng')}
                      </motion.button>

                      {/* Secondary: Continue */}
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={onClose}
                        className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl font-semibold text-sm border transition-all"
                        style={{ borderColor: 'rgba(255,255,255,0.15)', color: '#e2e8f0', background: 'rgba(255,255,255,0.06)' }}
                      >
                        <CheckCircle className="w-4 h-4 text-green-400" />
                        {t('editor.continueEditing')}
                      </motion.button>

                      <div className="flex gap-2">
                        {/* Re-arrange */}
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={handleReArrange}
                          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-2xl font-semibold text-xs border transition-all"
                          style={{ borderColor: 'rgba(255,181,49,0.3)', color: '#FFB531', background: 'rgba(255,181,49,0.08)' }}
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          {t('editor.reArrange')}
                        </motion.button>

                        {/* Undo */}
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.97 }}
                          onClick={handleUndo}
                          className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-2xl font-semibold text-xs border transition-all"
                          style={{ borderColor: 'rgba(255,255,255,0.1)', color: '#94a3b8', background: 'rgba(255,255,255,0.04)' }}
                        >
                          <Undo2 className="w-3.5 h-3.5 rtl:rotate-180" />
                          {t('editor.undoArrange')}
                        </motion.button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Close button — only when done */}
              {step === 'done' && (
                <button
                  onClick={onClose}
                  className="absolute top-4 end-4 w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
