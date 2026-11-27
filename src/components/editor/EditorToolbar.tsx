import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Undo2, Redo2, ZoomIn, ZoomOut, Maximize2, Save, Eye, Download,
  Globe, LogOut, Edit3, Box, Layers
} from 'lucide-react';
import { useEditorStore } from '../../store/editorStore';
import { useAppStore } from '../../store/appStore';
import { useToastStore } from '../../store/toastStore';

interface EditorToolbarProps {
  viewMode: '2d' | '3d';
  onViewModeChange: (mode: '2d' | '3d') => void;
}

export function EditorToolbar({ viewMode, onViewModeChange }: EditorToolbarProps) {
  const navigate = useNavigate();
  const { undo, redo, canUndo, canRedo, zoom, setZoom, projectName, setProjectName } = useEditorStore();
  const { language, setLanguage, t } = useAppStore();
  const { addToast } = useToastStore();
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState(projectName);

  const handleSave = () => {
    addToast(t('notifications.designSaved'), 'success');
    localStorage.setItem('mdc-last-save', new Date().toISOString());
  };

  const handleExport = () => {
    addToast(t('notifications.exportStarted'), 'info');
    // Export handled in PreviewPage
    navigate('/preview');
  };

  const handleExit = () => {
    if (confirm('Exit the editor? Your work is auto-saved.')) navigate('/');
  };

  const commitName = () => {
    setProjectName(nameValue);
    setEditingName(false);
  };

  return (
    <div className="bg-white border-b border-gray-200 px-3 sm:px-4 py-2 sm:py-2.5 flex items-center gap-1.5 sm:gap-2 shadow-sm z-10 flex-shrink-0 overflow-x-auto">
      {/* Logo */}
      <div className="flex items-center gap-2 me-1 sm:me-3 flex-shrink-0">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #FFB531, #EC6B1F)' }}>
          <span className="text-white font-black text-xs">MDC</span>
        </div>
      </div>

      {/* Project name */}
      <div className="hidden md:flex items-center gap-1.5 me-3 flex-shrink-0">
        {editingName ? (
          <input
            autoFocus
            value={nameValue}
            onChange={(e) => setNameValue(e.target.value)}
            onBlur={commitName}
            onKeyDown={(e) => { if (e.key === 'Enter') commitName(); if (e.key === 'Escape') setEditingName(false); }}
            className="text-sm font-semibold border-b-2 border-amber-400 bg-transparent outline-none px-1 w-40"
          />
        ) : (
          <button
            onClick={() => setEditingName(true)}
            className="flex items-center gap-1.5 text-sm font-semibold text-gray-800 hover:text-gray-900 group"
          >
            {projectName}
            <Edit3 className="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        )}
      </div>

      <div className="hidden md:block w-px h-6 bg-gray-200 me-1" />

      {/* History */}
      <ToolbarButton
        icon={<Undo2 className="w-4 h-4 rtl:rotate-180" />}
        tooltip={t('editor.undo')}
        onClick={undo}
        disabled={!canUndo()}
      />
      <ToolbarButton
        icon={<Redo2 className="w-4 h-4 rtl:rotate-180" />}
        tooltip={t('editor.redo')}
        onClick={redo}
        disabled={!canRedo()}
      />

      <div className="hidden sm:block w-px h-6 bg-gray-200 mx-1" />

      {/* Zoom */}
      <div className="hidden sm:flex items-center gap-1 flex-shrink-0">
        <ToolbarButton icon={<ZoomOut className="w-4 h-4" />} tooltip={t('editor.zoomOut')} onClick={() => setZoom(zoom - 0.15)} />
        <span className="text-xs font-bold text-gray-600 w-10 text-center tabular-nums">
          {Math.round(zoom * 100)}%
        </span>
        <ToolbarButton icon={<ZoomIn className="w-4 h-4" />} tooltip={t('editor.zoomIn')} onClick={() => setZoom(zoom + 0.15)} />
        <ToolbarButton icon={<Maximize2 className="w-4 h-4" />} tooltip={t('editor.resetView')} onClick={() => setZoom(1)} />
      </div>

      <div className="w-px h-6 bg-gray-200 mx-0.5 sm:mx-1" />

      {/* 2D / 3D View Toggle */}
      <div className="flex items-center bg-gray-100 p-1 rounded-xl flex-shrink-0">
        <button
          onClick={() => onViewModeChange('2d')}
          className={`flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
            viewMode === '2d' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t('editor.view2d')}</span>
          <span className="sm:hidden">2D</span>
        </button>
        <button
          onClick={() => onViewModeChange('3d')}
          className={`flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
            viewMode === '3d' ? 'bg-amber-400 text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          <Box className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{t('editor.view3d')}</span>
          <span className="sm:hidden">3D</span>
        </button>
      </div>

      <div className="flex-1 min-w-[8px]" />

      {/* Actions */}
      <ToolbarButton icon={<Save className="w-4 h-4" />} tooltip={t('editor.saveDesign')} onClick={handleSave} />

      <button
        onClick={() => navigate('/preview')}
        className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold text-gray-700 border border-gray-200 hover:bg-gray-50 transition-all flex-shrink-0"
        title={t('editor.preview')}
      >
        <Eye className="w-4 h-4" />
        <span className="hidden lg:inline">{t('editor.preview')}</span>
      </button>

      <button
        onClick={handleExport}
        className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all flex-shrink-0"
        style={{ background: 'linear-gradient(135deg, #FFB531, #FFC547)', color: '#1a1a1a' }}
        title={t('editor.exportImage')}
      >
        <Download className="w-4 h-4" />
        <span className="hidden lg:inline">{t('editor.exportImage')}</span>
      </button>

      <div className="w-px h-6 bg-gray-200 mx-0.5 sm:mx-1" />

      {/* Language */}
      <button
        onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
        className="flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs sm:text-sm font-medium text-gray-600 hover:bg-gray-100 transition-all flex-shrink-0"
      >
        <Globe className="w-4 h-4" />
        {language === 'en' ? 'AR' : 'EN'}
      </button>

      <ToolbarButton icon={<LogOut className="w-4 h-4 rtl:rotate-180" />} tooltip={t('editor.exit')} onClick={handleExit} />
    </div>
  );
}

function ToolbarButton({ icon, tooltip, onClick, disabled = false }: {
  icon: React.ReactNode;
  tooltip: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      title={tooltip}
      onClick={onClick}
      disabled={disabled}
      className={`w-9 h-9 flex items-center justify-center rounded-lg transition-all ${
        disabled
          ? 'text-gray-300 cursor-not-allowed'
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
      }`}
    >
      {icon}
    </motion.button>
  );
}
