import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { ArrowLeft, Upload, Image, X, ZoomIn, ZoomOut, RotateCcw, Check } from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { useEditorStore } from '../store/editorStore';

export function UploadRoomPage() {
  const navigate = useNavigate();
  const { t } = useAppStore();
  const { setBackground } = useEditorStore();
  const [preview, setPreview] = useState<string | null>(null);
  const [brightness, setBrightness] = useState(100);
  const [isDragOver, setIsDragOver] = useState(false);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);
  }, []);

  const { getRootProps, getInputProps, open } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
    maxSize: 20 * 1024 * 1024,
    noClick: true,
    onDragEnter: () => setIsDragOver(true),
    onDragLeave: () => setIsDragOver(false),
    onDropAccepted: () => setIsDragOver(false),
  });

  const handleContinue = () => {
    if (preview) {
      setBackground(preview);
      navigate('/editor');
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-4 sm:px-8 py-4 sm:py-5 flex items-center gap-3 sm:gap-4 shadow-sm">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-gray-600 hover:bg-gray-100 transition-all font-medium text-sm"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span className="hidden sm:inline">{t('common.back')}</span>
        </button>
        <div className="w-px h-6 bg-gray-200" />
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-bold text-gray-900 truncate">{t('upload.title')}</h1>
          <p className="text-xs sm:text-sm text-gray-500 truncate">{t('upload.subtitle')}</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 sm:p-8">
        <div className="max-w-3xl mx-auto">
          <AnimatePresence mode="wait">
            {!preview ? (
              <motion.div
                key="dropzone"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
              >
                {/* Instruction */}
                <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 mb-6 flex items-start gap-3">
                  <Image className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-800 leading-relaxed">{t('upload.instruction')}</p>
                </div>

                {/* Dropzone */}
                <div
                  {...getRootProps()}
                  className={`relative border-2 border-dashed rounded-3xl p-16 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
                    isDragOver
                      ? 'border-amber-400 bg-amber-50'
                      : 'border-gray-300 bg-white hover:border-amber-300 hover:bg-amber-50/30'
                  }`}
                  style={{ minHeight: '340px' }}
                >
                  <input {...getInputProps()} />
                  <motion.div
                    animate={isDragOver ? { scale: 1.1 } : { scale: 1 }}
                    className="w-20 h-20 rounded-2xl bg-gray-100 flex items-center justify-center mb-5"
                    style={isDragOver ? { background: '#FFB531' } : {}}
                  >
                    <Upload className={`w-9 h-9 ${isDragOver ? 'text-white' : 'text-gray-400'}`} />
                  </motion.div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">{t('upload.dragDrop')}</h3>
                  <p className="text-gray-500 mb-6">{t('upload.orClick')}</p>
                  <button
                    onClick={open}
                    className="px-7 py-3.5 rounded-xl font-semibold text-gray-900 transition-all hover:brightness-105 active:scale-95"
                    style={{ background: 'linear-gradient(135deg, #FFB531, #FFC547)', boxShadow: '0 4px 16px rgba(255,181,49,0.3)' }}
                  >
                    Browse Files
                  </button>
                  <p className="text-xs text-gray-400 mt-5">{t('upload.supported')} · {t('upload.maxSize')}</p>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="preview"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
              >
                {/* Image Preview */}
                <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 mb-6">
                  <div className="relative h-96 overflow-hidden">
                    <img
                      src={preview}
                      alt="Room preview"
                      className="w-full h-full object-cover"
                      style={{ filter: `brightness(${brightness}%)` }}
                    />
                    {/* Success overlay */}
                    <div className="absolute top-4 right-4 flex items-center gap-2 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-xl border border-green-200">
                      <Check className="w-4 h-4 text-green-500" />
                      <span className="text-sm font-medium text-green-700">Room photo loaded</span>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="p-5">
                    <div className="flex items-center gap-4">
                      <label className="text-sm font-semibold text-gray-700 w-24">Brightness</label>
                      <div className="flex-1 flex items-center gap-3">
                        <ZoomOut className="w-4 h-4 text-gray-400" />
                        <input
                          type="range"
                          min="60"
                          max="140"
                          value={brightness}
                          onChange={(e) => setBrightness(Number(e.target.value))}
                          className="flex-1 accent-amber-400"
                        />
                        <ZoomIn className="w-4 h-4 text-gray-400" />
                        <span className="text-sm font-medium text-gray-500 w-12 text-right">{brightness}%</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <button
                    onClick={() => setPreview(null)}
                    className="flex items-center gap-2 px-5 py-3.5 rounded-xl font-semibold bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition-all shadow-sm"
                  >
                    <X className="w-4 h-4" />
                    {t('upload.remove')}
                  </button>
                  <button
                    onClick={open}
                    className="flex items-center gap-2 px-5 py-3.5 rounded-xl font-semibold bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition-all shadow-sm"
                  >
                    <RotateCcw className="w-4 h-4" />
                    {t('upload.replace')}
                  </button>
                  <button
                    onClick={handleContinue}
                    className="flex-1 py-3.5 rounded-xl font-bold text-gray-900 flex items-center justify-center gap-2 transition-all hover:brightness-105 active:scale-95"
                    style={{ background: 'linear-gradient(135deg, #FFB531, #FFC547)', boxShadow: '0 4px 16px rgba(255,181,49,0.3)' }}
                  >
                    {t('upload.continue')}
                    <ArrowLeft className="w-4 h-4 rotate-180" />
                  </button>
                </div>
                <input {...getInputProps()} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
