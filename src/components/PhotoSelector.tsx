/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Check, Film, RefreshCw, Sparkles, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { CapturedPhoto } from '../types';

interface PhotoSelectorProps {
  photos: CapturedPhoto[];
  onPhotosSelected: (selected: CapturedPhoto[]) => void;
  onRetake: () => void;
}

export default function PhotoSelector({ photos, onPhotosSelected, onRetake }: PhotoSelectorProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const handleToggleSelect = (photoId: string) => {
    setSelectedIds(prev => {
      if (prev.includes(photoId)) {
        // Remove from selection
        return prev.filter(id => id !== photoId);
      } else {
        // Add to selection (only up to 4)
        if (prev.length >= 4) {
          // Replace the last one or do nothing? Usually do nothing, or show message.
          // Let's do nothing but let them know 4 is max
          return prev;
        }
        return [...prev, photoId];
      }
    });
  };

  // Get ordered selection list
  const selectedPhotos = selectedIds
    .map(id => photos.find(p => p.id === id))
    .filter((p): p is CapturedPhoto => !!p);

  const isComplete = selectedIds.length === 4;

  const handleSubmit = () => {
    if (isComplete) {
      onPhotosSelected(selectedPhotos);
    }
  };

  return (
    <div id="photo-selector-container" className="w-full max-w-5xl mx-auto px-4 py-8">
      {/* Title */}
      <div className="text-center mb-8">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-600 mb-2 border border-rose-100">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" /> PHOTO SELECTION
        </span>
        <h2 className="text-3xl font-display font-bold text-gray-800 tracking-tight">
          인생 컷 선택하기
        </h2>
        <p className="text-sm text-gray-500 mt-2">
          촬영된 6장의 사진 중 네컷 프레임에 담을 <strong className="text-rose-500 font-semibold">4장의 사진을 순서대로</strong> 선택해주세요!
        </p>
      </div>

      {/* Grid of 6 captured photos */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-10">
        {photos.map((photo, index) => {
          const selectionIndex = selectedIds.indexOf(photo.id);
          const isSelected = selectionIndex !== -1;
          const isHovered = hoveredId === photo.id;

          return (
            <motion.div
              key={photo.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              className={`relative aspect-video md:aspect-[4/3] rounded-2xl overflow-hidden cursor-pointer shadow-md transition-all duration-300 border-3 ${
                isSelected 
                  ? 'border-rose-500 shadow-rose-100 ring-4 ring-rose-500/20' 
                  : 'border-white hover:border-zinc-300 hover:scale-102'
              }`}
              onClick={() => handleToggleSelect(photo.id)}
              onMouseEnter={() => setHoveredId(photo.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              {/* Image or Hover Live Video */}
              <div className="w-full h-full bg-zinc-900 relative">
                {isHovered && photo.videoUrl ? (
                  <video
                    src={photo.videoUrl}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="w-full h-full object-cover scale-x-[-1]"
                  />
                ) : (
                  <img
                    src={photo.photoUrl}
                    alt={`Shot ${index + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                )}

                {/* Live Badge overlay */}
                {photo.videoUrl && (
                  <div className="absolute top-2.5 left-2.5 bg-black/50 backdrop-blur-md text-[10px] text-white py-1 px-2 rounded-full flex items-center gap-1 border border-white/10">
                    <Film className="w-3 h-3 text-rose-400" />
                    <span>LIVE {isHovered ? '재생중' : '마우스 오버'}</span>
                  </div>
                )}

                {/* Index in captured array */}
                <div className="absolute bottom-2.5 left-2.5 bg-black/60 text-[11px] text-zinc-300 py-0.5 px-2 rounded-md font-mono">
                  SHOT #{index + 1}
                </div>

                {/* Darken Overlay if already 4 selected and this is not one of them */}
                {!isSelected && selectedIds.length >= 4 && (
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]" />
                )}

                {/* Selection Badge */}
                {isSelected && (
                  <div className="absolute inset-0 bg-rose-500/10 flex items-center justify-center">
                    <motion.div
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="w-12 h-12 rounded-full bg-rose-500 text-white flex flex-col items-center justify-center font-display font-bold shadow-lg border-2 border-white"
                    >
                      <Check className="w-4 h-4" />
                      <span className="text-[11px] leading-none mt-0.5">{selectionIndex + 1}번째</span>
                    </motion.div>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Progress Footer */}
      <div className="bg-zinc-50 border border-zinc-200 rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="flex -space-x-3 overflow-hidden">
            {[0, 1, 2, 3].map((slotIdx) => {
              const photo = selectedPhotos[slotIdx];
              return (
                <div 
                  key={slotIdx} 
                  className={`w-14 h-14 rounded-xl border-2 border-white bg-zinc-200 overflow-hidden shadow-md flex items-center justify-center shrink-0 ${
                    !photo ? 'border-dashed border-zinc-300' : ''
                  }`}
                >
                  {photo ? (
                    <img 
                      src={photo.photoUrl} 
                      alt="Selected preview" 
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <span className="text-zinc-400 text-sm font-semibold">{slotIdx + 1}</span>
                  )}
                </div>
              );
            })}
          </div>
          <div>
            <h4 className="font-semibold text-zinc-800 text-sm">
              선택 진행 상황: <span className="text-rose-500">{selectedIds.length} / 4</span>
            </h4>
            <p className="text-xs text-zinc-500 mt-0.5">
              {selectedIds.length === 4 
                ? '원하는 순서대로 모두 골랐습니다! 다음 단계로 넘어가 프레임을 꾸며보세요.' 
                : `${4 - selectedIds.length}장의 사진을 더 선택해 주세요.`}
            </p>
          </div>
        </div>

        <div className="flex gap-3 w-full md:w-auto">
          <button
            id="btn-retake-photos"
            onClick={onRetake}
            className="flex-1 md:flex-initial px-5 py-3 border border-zinc-300 hover:border-zinc-400 text-zinc-700 bg-white hover:bg-zinc-50 font-semibold rounded-2xl transition-all duration-200 flex items-center justify-center gap-2 text-sm"
          >
            <RefreshCw className="w-4 h-4" />
            다시 촬영하기
          </button>
          
          <button
            id="btn-confirm-selection"
            disabled={!isComplete}
            onClick={handleSubmit}
            className={`flex-1 md:flex-initial px-6 py-3 font-semibold rounded-2xl transition-all duration-300 flex items-center justify-center gap-2 text-sm ${
              isComplete
                ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/20 hover:scale-102'
                : 'bg-zinc-200 text-zinc-400 cursor-not-allowed'
            }`}
          >
            프레임 꾸미러 가기
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
