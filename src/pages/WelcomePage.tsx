import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Home, Upload, ArrowRight, Globe, Sparkles } from 'lucide-react';
import { useAppStore } from '../store/appStore';

const bgPattern = `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23FFB531' fill-opacity='0.06'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`;

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.15, delayChildren: 0.2 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 300, damping: 25 } },
};

export function WelcomePage() {
  const navigate = useNavigate();
  const { language, setLanguage, t } = useAppStore();
  const [selected, setSelected] = useState<'template' | 'upload' | null>(null);

  const handleStart = () => {
    if (selected === 'template') navigate('/templates');
    else if (selected === 'upload') navigate('/upload');
    else navigate('/templates');
  };

  return (
    <div
      className="relative w-full h-full flex flex-col items-center justify-center overflow-y-auto overflow-x-hidden py-20 sm:py-0"
      style={{ background: `linear-gradient(135deg, #FAFAF8 0%, #FFF8E7 50%, #FFF3D4 100%)`, backgroundImage: bgPattern }}
    >
      {/* Background decorative elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-10%] right-[-5%] w-96 h-96 rounded-full bg-gradient-to-br from-yellow-200/40 to-orange-100/20 blur-3xl" />
        <div className="absolute bottom-[-10%] left-[-5%] w-96 h-96 rounded-full bg-gradient-to-tr from-amber-100/40 to-yellow-50/20 blur-3xl" />
        <div className="absolute top-[20%] left-[10%] w-48 h-48 rounded-full bg-orange-100/30 blur-2xl" />
      </div>

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 sm:px-10 py-4 sm:py-6 z-10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl" style={{ background: 'linear-gradient(135deg, #FFB531, #EC6B1F)' }} />
          <span className="font-bold text-base sm:text-lg text-gray-900 tracking-tight">MDC</span>
        </div>
        {/* Language Toggle */}
        <button
          onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
          className="flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-white/80 backdrop-blur-sm rounded-xl border border-gray-200 shadow-sm text-sm font-medium text-gray-700 hover:bg-white transition-all"
        >
          <Globe className="w-4 h-4" />
          {language === 'en' ? 'العربية' : 'English'}
        </button>
      </div>

      {/* Main content */}
      <motion.div
        className="relative z-10 flex flex-col items-center text-center px-4 sm:px-6 max-w-4xl w-full"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Badge */}
        <motion.div variants={itemVariants} className="mb-4 sm:mb-6">
          <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/90 border border-amber-200 rounded-full text-xs sm:text-sm font-semibold text-amber-700 shadow-sm">
            <Sparkles className="w-4 h-4" />
            {t('welcome.title')}
          </span>
        </motion.div>

        {/* Headline */}
        <motion.h1
          variants={itemVariants}
          className="text-3xl sm:text-5xl md:text-6xl font-black text-gray-900 mb-3 sm:mb-4 leading-tight tracking-tight"
          style={{ fontFamily: language === 'ar' ? 'Noto Sans Arabic, sans-serif' : 'Inter, sans-serif' }}
        >
          {t('welcome.headline')}
        </motion.h1>

        {/* Subheading */}
        <motion.p
          variants={itemVariants}
          className="text-base sm:text-xl text-gray-500 font-medium max-w-2xl mb-8 sm:mb-12 leading-relaxed"
        >
          {t('welcome.subheading')}
        </motion.p>

        {/* Selection Cards */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 w-full max-w-2xl mb-8 sm:mb-10">
          <SelectionCard
            icon={<Home className="w-7 h-7 sm:w-8 sm:h-8" />}
            title={t('welcome.startWithRoom')}
            description={t('welcome.startWithRoomDesc')}
            isSelected={selected === 'template'}
            onClick={() => setSelected('template')}
            accent="#FFB531"
          />
          <SelectionCard
            icon={<Upload className="w-7 h-7 sm:w-8 sm:h-8" />}
            title={t('welcome.uploadMyRoom')}
            description={t('welcome.uploadMyRoomDesc')}
            isSelected={selected === 'upload'}
            onClick={() => setSelected('upload')}
            accent="#EC6B1F"
          />
        </motion.div>

        {/* CTA Button */}
        <motion.button
          variants={itemVariants}
          onClick={handleStart}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="flex items-center gap-3 px-8 sm:px-10 py-4 sm:py-5 rounded-2xl text-base sm:text-lg font-bold text-gray-900 shadow-lg transition-all"
          style={{
            background: 'linear-gradient(135deg, #FFB531 0%, #FFC547 100%)',
            boxShadow: '0 8px 32px rgba(255,181,49,0.4)',
          }}
        >
          {t('welcome.startDesigning')}
          <ArrowRight className="w-5 h-5 rtl:rotate-180" />
        </motion.button>
      </motion.div>

      {/* Bottom decor - abstract furniture silhouettes */}
      <div className="hidden sm:block absolute bottom-0 left-0 right-0 h-32 pointer-events-none overflow-hidden">
        <svg viewBox="0 0 1440 120" xmlns="http://www.w3.org/2000/svg" className="w-full">
          <path d="M0,60 Q360,20 720,60 T1440,60 L1440,120 L0,120 Z" fill="rgba(255,181,49,0.08)" />
          <path d="M0,80 Q360,40 720,80 T1440,80 L1440,120 L0,120 Z" fill="rgba(255,181,49,0.06)" />
        </svg>
      </div>

      {/* Empty room preview thumbnails at bottom */}
      <div className="hidden md:flex absolute bottom-6 left-1/2 -translate-x-1/2 gap-3 pointer-events-none">
        {[
          '/rooms/living-1.jpg',
          '/rooms/living-2.jpg',
          '/rooms/bedroom-1.jpg',
          '/rooms/dining-1.jpg',
        ].map((src, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 0.75, y: 0 }}
            transition={{ delay: 0.6 + i * 0.1 }}
            className="w-28 h-20 rounded-xl overflow-hidden border-2 border-white shadow-md"
          >
            <img src={src} alt="" className="w-full h-full object-cover" />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

interface SelectionCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  isSelected: boolean;
  onClick: () => void;
  accent: string;
}

function SelectionCard({ icon, title, description, isSelected, onClick, accent }: SelectionCardProps) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      className={`relative p-7 rounded-2xl text-left border-2 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-lg ${
        isSelected
          ? 'bg-white border-transparent shadow-lg'
          : 'bg-white/70 border-gray-200 hover:border-gray-300'
      }`}
      style={isSelected ? { borderColor: accent, boxShadow: `0 8px 32px ${accent}30` } : {}}
    >
      {isSelected && (
        <div
          className="absolute top-4 right-4 w-6 h-6 rounded-full flex items-center justify-center"
          style={{ background: accent }}
        >
          <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
        </div>
      )}
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 transition-all"
        style={{ background: isSelected ? accent : '#F3F3F3', color: isSelected ? '#fff' : '#6B7280' }}
      >
        {icon}
      </div>
      <h3 className="font-bold text-lg text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
    </motion.button>
  );
}
