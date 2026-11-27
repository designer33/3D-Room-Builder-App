import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft, ChevronRight, Eye, LayoutGrid, Sofa, BedDouble,
  Utensils, Laptop, Baby, DoorOpen, Trees
} from 'lucide-react';
import { useAppStore } from '../store/appStore';
import { useEditorStore } from '../store/editorStore';
import { ROOM_TEMPLATES, ROOM_CATEGORIES } from '../data/roomTemplates';
import type { RoomTemplate } from '../types';

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  all: <LayoutGrid className="w-4 h-4" />,
  'Living Room': <Sofa className="w-4 h-4" />,
  Bedroom: <BedDouble className="w-4 h-4" />,
  'Dining Room': <Utensils className="w-4 h-4" />,
  'Home Office': <Laptop className="w-4 h-4" />,
  'Kids Room': <Baby className="w-4 h-4" />,
  Entryway: <DoorOpen className="w-4 h-4" />,
  'Outdoor Space': <Trees className="w-4 h-4" />,
};

export function RoomTemplatesPage() {
  const navigate = useNavigate();
  const { t, language } = useAppStore();
  const { setBackground, setRoomType } = useEditorStore();
  const [activeCategory, setActiveCategory] = useState('all');
  const [previewTemplate, setPreviewTemplate] = useState<RoomTemplate | null>(null);

  const filtered = activeCategory === 'all'
    ? ROOM_TEMPLATES
    : ROOM_TEMPLATES.filter(r => r.category === activeCategory);

  const handleSelect = (template: RoomTemplate) => {
    setBackground(template.image);
    setRoomType(template.category.toLowerCase().replace(' ', '-'));
    navigate('/editor');
  };

  const styleBadge = (style: string) => {
    const map: Record<string, { label: string; color: string }> = {
      empty: { label: t('templates.styleEmpty'), color: 'bg-gray-100 text-gray-600' },
      partial: { label: t('templates.stylePartial'), color: 'bg-amber-50 text-amber-700' },
      decorated: { label: t('templates.styleDecorated'), color: 'bg-green-50 text-green-700' },
    };
    return map[style] || map.partial;
  };

  return (
    <div className="w-full h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-4 sm:px-8 py-4 sm:py-5 flex items-center justify-between shadow-sm gap-3">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl text-gray-600 hover:bg-gray-100 transition-all font-medium text-sm flex-shrink-0"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span className="hidden sm:inline">{t('common.back')}</span>
          </button>
          <div className="w-px h-6 bg-gray-200 flex-shrink-0" />
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-gray-900 truncate">{t('templates.title')}</h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5 truncate">{t('templates.subtitle')}</p>
          </div>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <span className="text-xs sm:text-sm text-gray-500 font-medium">{filtered.length} {t('templates.roomsCount')}</span>
        </div>
      </div>

      {/* Category Filters */}
      <div className="bg-white border-b border-gray-100 px-4 sm:px-8 py-3 sm:py-4">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {ROOM_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex-shrink-0 flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all min-h-[44px] sm:min-h-[48px] ${
                activeCategory === cat.id
                  ? 'text-gray-900 shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
              style={activeCategory === cat.id ? { background: '#FFB531' } : {}}
            >
              {CATEGORY_ICONS[cat.id] ?? <LayoutGrid className="w-4 h-4" />}
              <span>{language === 'ar' ? cat.nameAr : cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-8">
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 max-w-7xl mx-auto"
        >
          <AnimatePresence>
            {filtered.map((template) => {
              const badge = styleBadge(template.style);
              return (
                <motion.div
                  key={template.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all group border border-gray-100"
                >
                  {/* Image */}
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={template.thumbnail}
                      alt={template.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    {/* Preview button */}
                    <button
                      onClick={() => setPreviewTemplate(template)}
                      className="absolute top-3 end-3 w-9 h-9 bg-white/90 backdrop-blur rounded-lg flex items-center justify-center sm:opacity-0 group-hover:opacity-100 transition-opacity shadow-sm hover:bg-white"
                    >
                      <Eye className="w-4 h-4 text-gray-700" />
                    </button>
                    {/* Style badge */}
                    <span className={`absolute top-3 start-3 px-2.5 py-1 rounded-lg text-xs font-semibold ${badge.color}`}>
                      {badge.label}
                    </span>
                  </div>

                  {/* Info */}
                  <div className="p-4 sm:p-5">
                    <span className="text-xs font-semibold text-amber-600 uppercase tracking-wider">
                      {language === 'ar' ? template.categoryAr : template.category}
                    </span>
                    <h3 className="font-bold text-gray-900 text-base sm:text-lg mt-1 mb-1.5">
                      {language === 'ar' ? template.nameAr : template.name}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-500 leading-relaxed mb-4 sm:mb-5">
                      {language === 'ar' ? template.descriptionAr : template.description}
                    </p>
                    <button
                      onClick={() => handleSelect(template)}
                      className="w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all text-gray-900 hover:brightness-105 active:scale-95"
                      style={{ background: 'linear-gradient(135deg, #FFB531 0%, #FFC547 100%)', boxShadow: '0 4px 16px rgba(255,181,49,0.3)' }}
                    >
                      {t('templates.selectRoom')}
                      <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Preview Modal */}
      <AnimatePresence>
        {previewTemplate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm"
            onClick={() => setPreviewTemplate(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="bg-white rounded-3xl overflow-hidden shadow-2xl max-w-4xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative">
                <img src={previewTemplate.image} alt={previewTemplate.name} className="w-full h-96 object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-6 left-6 text-white">
                  <span className="text-sm font-semibold opacity-80">
                    {language === 'ar' ? previewTemplate.categoryAr : previewTemplate.category}
                  </span>
                  <h2 className="text-3xl font-black mt-1">
                    {language === 'ar' ? previewTemplate.nameAr : previewTemplate.name}
                  </h2>
                </div>
              </div>
              <div className="p-6 flex gap-3">
                <button
                  onClick={() => setPreviewTemplate(null)}
                  className="flex-1 py-3.5 rounded-xl font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200 transition-all"
                >
                  {t('common.cancel')}
                </button>
                <button
                  onClick={() => { handleSelect(previewTemplate); setPreviewTemplate(null); }}
                  className="flex-1 py-3.5 rounded-xl font-semibold text-gray-900 transition-all"
                  style={{ background: 'linear-gradient(135deg, #FFB531, #FFC547)', boxShadow: '0 4px 16px rgba(255,181,49,0.3)' }}
                >
                  {t('templates.selectRoom')}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
