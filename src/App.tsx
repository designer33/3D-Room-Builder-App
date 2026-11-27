import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { WelcomePage } from './pages/WelcomePage';
import { RoomTemplatesPage } from './pages/RoomTemplatesPage';
import { UploadRoomPage } from './pages/UploadRoomPage';
import { RoomEditorPage } from './pages/RoomEditorPage';
import { PreviewPage } from './pages/PreviewPage';
import { ToastContainer } from './components/common/ToastContainer';
import { useAppStore } from './store/appStore';
import './index.css';

function AppInit() {
  const { language } = useAppStore();
  // Apply direction on mount
  React.useEffect(() => {
    document.documentElement.setAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', language);
  }, [language]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <AppInit />
      <div className="w-screen h-screen overflow-hidden">
        <Routes>
          <Route path="/" element={<WelcomePage />} />
          <Route path="/templates" element={<RoomTemplatesPage />} />
          <Route path="/upload" element={<UploadRoomPage />} />
          <Route path="/editor" element={<RoomEditorPage />} />
          <Route path="/preview" element={<PreviewPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <ToastContainer />
    </BrowserRouter>
  );
}
