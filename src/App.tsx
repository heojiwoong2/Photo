/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Camera, Sparkles, Image, Check, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CapturedPhoto, FrameLayout, PhotoFilter } from './types';
import BoothSetup from './components/BoothSetup';
import CameraView from './components/CameraView';
import PhotoSelector from './components/PhotoSelector';
import FrameEditor from './components/FrameEditor';

type AppStep = 'setup' | 'capture' | 'select' | 'edit';

export default function App() {
  const [step, setStep] = useState<AppStep>('setup');
  const [capturedPhotos, setCapturedPhotos] = useState<CapturedPhoto[]>([]);
  const [selectedPhotos, setSelectedPhotos] = useState<CapturedPhoto[]>([]);
  const [layout, setLayout] = useState<FrameLayout>('1x4');
  const [themeId, setThemeId] = useState<string>('white');
  const [filter, setFilter] = useState<PhotoFilter>('normal');

  // Setup completes
  const handleSetupComplete = (config: { layout: FrameLayout; themeId: string; filter: PhotoFilter }) => {
    setLayout(config.layout);
    setThemeId(config.themeId);
    setFilter(config.filter);
    setStep('capture');
  };

  // Camera capture completes
  const handlePhotosCaptured = (photos: CapturedPhoto[]) => {
    setCapturedPhotos(photos);
    setStep('select');
  };

  // Photo selection completes
  const handlePhotosSelected = (selected: CapturedPhoto[]) => {
    setSelectedPhotos(selected);
    setStep('edit');
  };

  // Return to photo selection
  const handleBackToSelection = () => {
    setStep('select');
  };

  // Reset entire application back to start
  const handleReset = () => {
    // Revoke object URLs to avoid memory leaks
    capturedPhotos.forEach(p => {
      if (p.videoUrl) URL.revokeObjectURL(p.videoUrl);
    });
    setCapturedPhotos([]);
    setSelectedPhotos([]);
    setStep('setup');
  };

  return (
    <div id="main-app-container" className="min-h-screen bg-neutral-100 text-zinc-800 font-sans antialiased flex flex-col justify-between">
      
      {/* Dynamic Header */}
      <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-zinc-200/80 z-40 px-4 py-3 shadow-xs">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer select-none" onClick={handleReset}>
            <div className="w-9 h-9 bg-rose-500 rounded-xl flex items-center justify-center text-white shadow-md shadow-rose-500/20">
              <Camera className="w-5 h-5 fill-white/10" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg text-zinc-900 tracking-tight leading-none flex items-center gap-1.5">
                인생네컷 포토부스 <span className="text-[10px] font-mono font-normal border border-zinc-200 px-1.5 py-0.5 rounded-md text-zinc-400 bg-zinc-50">v1.3</span>
              </h1>
              <p className="text-[10px] text-zinc-400 mt-1">Life Four-Cut Live Video Booth</p>
            </div>
          </div>

          {/* Stepper progress indicator */}
          <nav className="flex items-center gap-1 bg-zinc-100 border border-zinc-200 p-1 rounded-full text-[10px] sm:text-xs font-semibold text-zinc-500 select-none overflow-x-auto max-w-full">
            <div className={`px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0 transition-all ${
              step === 'setup' 
                ? 'bg-white text-rose-500 shadow-sm font-bold' 
                : 'text-zinc-500 cursor-pointer'
            }`}
              onClick={() => {
                if (step !== 'setup') setStep('setup');
              }}
            >
              <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] ${
                step === 'setup' ? 'bg-rose-500 text-white' : 'bg-zinc-200 text-zinc-400'
              }`}>1</span>
              <span>설정하기</span>
            </div>
            
            <ChevronRight className="w-3 h-3 text-zinc-300 shrink-0" />

            <div className={`px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0 transition-all ${
              step === 'capture' 
                ? 'bg-white text-rose-500 shadow-sm font-bold' 
                : 'text-zinc-400'
            }`}>
              <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] ${
                step === 'capture' ? 'bg-rose-500 text-white' : 'bg-zinc-200 text-zinc-400'
              }`}>2</span>
              <span>촬영하기</span>
            </div>
            
            <ChevronRight className="w-3 h-3 text-zinc-300 shrink-0" />

            <div className={`px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0 transition-all ${
              step === 'select' 
                ? 'bg-white text-rose-500 shadow-sm font-bold' 
                : capturedPhotos.length > 0 
                  ? 'text-zinc-700 cursor-pointer' 
                  : 'text-zinc-400'
            }`}
              onClick={() => capturedPhotos.length > 0 && setStep('select')}
            >
              <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] ${
                step === 'select' ? 'bg-rose-500 text-white' : 'bg-zinc-200 text-zinc-400'
              }`}>3</span>
              <span>선택하기</span>
            </div>

            <ChevronRight className="w-3 h-3 text-zinc-300 shrink-0" />

            <div className={`px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0 transition-all ${
              step === 'edit' 
                ? 'bg-white text-rose-500 shadow-sm font-bold' 
                : selectedPhotos.length === 4 
                  ? 'text-zinc-700 cursor-pointer' 
                  : 'text-zinc-400'
            }`}
              onClick={() => selectedPhotos.length === 4 && setStep('edit')}
            >
              <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] ${
                step === 'edit' ? 'bg-rose-500 text-white' : 'bg-zinc-200 text-zinc-400'
              }`}>4</span>
              <span>꾸미기</span>
            </div>
          </nav>
        </div>
      </header>

      {/* Main Flow Section */}
      <main className="flex-1 w-full bg-neutral-50 flex items-center justify-center">
        <AnimatePresence mode="wait">
          {step === 'setup' && (
            <motion.div
              key="step-setup"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="w-full"
            >
              <BoothSetup onComplete={handleSetupComplete} />
            </motion.div>
          )}

          {step === 'capture' && (
            <motion.div
              key="step-capture"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.3 }}
              className="w-full"
            >
              <CameraView 
                onPhotosCaptured={handlePhotosCaptured} 
                initialFilter={filter}
              />
            </motion.div>
          )}

          {step === 'select' && (
            <motion.div
              key="step-select"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="w-full"
            >
              <PhotoSelector
                photos={capturedPhotos}
                onPhotosSelected={handlePhotosSelected}
                onRetake={handleReset}
              />
            </motion.div>
          )}

          {step === 'edit' && (
            <motion.div
              key="step-edit"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="w-full"
            >
              <FrameEditor
                selectedPhotos={selectedPhotos}
                onBack={handleBackToSelection}
                onReset={handleReset}
                initialLayout={layout}
                initialThemeId={themeId}
                initialFilter={filter}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Polished Footer */}
      <footer className="bg-white border-t border-zinc-200 px-4 py-6 text-center select-none">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
          <div className="flex items-center gap-1.5 font-display">
            <Sparkles className="w-3.5 h-3.5 text-rose-500 fill-rose-500/10" />
            <span>나만의 소중한 하루를 기록하는 인생네컷 포토부스</span>
          </div>
          <div className="flex gap-4">
            <span className="hover:text-zinc-600 transition-colors cursor-pointer">이용약관</span>
            <span>•</span>
            <span className="hover:text-zinc-600 transition-colors cursor-pointer">개인정보 처리방침</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
