/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { LayoutGrid, Check, Paintbrush, ShieldCheck, HelpCircle, Film, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { FrameLayout, FrameTheme, PhotoFilter } from '../types';

interface BoothSetupProps {
  onComplete: (config: {
    layout: FrameLayout;
    themeId: string;
    filter: PhotoFilter;
  }) => void;
}

const FRAME_THEMES_PRESETS: FrameTheme[] = [
  { id: 'white', name: '클래식 화이트', bgColor: '#ffffff', textColor: '#111827', borderColor: '#e5e7eb' },
  { id: 'black', name: '모던 블랙', bgColor: '#18181b', textColor: '#ffffff', borderColor: '#27272a' },
  { id: 'pink', name: '러블리 핑크', bgColor: '#fdf2f8', textColor: '#db2777', borderColor: '#fbcfe8' },
  { id: 'lavender', name: '소프트 라벤더', bgColor: '#faf5ff', textColor: '#7c3aed', borderColor: '#e9d5ff' },
  { id: 'mint', name: '프레시 민트', bgColor: '#f0fdf4', textColor: '#16a34a', borderColor: '#bbf7d0' },
  { id: 'cream', name: '레트로 크림', bgColor: '#fdf6e2', textColor: '#854d0e', borderColor: '#fef08a' },
  { id: 'cyber', name: '사이버 네온', bgColor: '#020617', textColor: '#38bdf8', borderColor: '#0f172a' },
  { id: 'wood', name: '어텀 베이지', bgColor: '#f5efe6', textColor: '#634832', borderColor: '#e4d3c2' },
];

const FILTER_PRESETS: { id: PhotoFilter; name: string; desc: string; previewColor: string }[] = [
  { id: 'normal', name: '원본', desc: '자연스러운 렌즈 색감 그대로', previewColor: 'bg-zinc-300' },
  { id: 'grayscale', name: '감성 흑백', desc: '클래식하고 깊이 있는 아날로그 감성', previewColor: 'bg-zinc-600 grayscale' },
  { id: 'sepia', name: '세피아', desc: '부드러운 빛바랜 황갈색 톤', previewColor: 'bg-amber-800 sepia contrast-95' },
  { id: 'vintage', name: '레트로 필름', desc: '90년대 필름 카메라 빈티지 톤', previewColor: 'bg-orange-700 sepia-45 saturate-85' },
  { id: 'bright', name: '화사한 햇살', desc: '뽀얗고 밝아 얼굴이 사는 톤', previewColor: 'bg-yellow-100 brightness-110' },
  { id: 'warm', name: '따뜻한 온기', desc: '부드럽고 포근한 피치 웜 톤', previewColor: 'bg-rose-200/80 saturate-110' },
];

export default function BoothSetup({ onComplete }: BoothSetupProps) {
  const [layout, setLayout] = useState<FrameLayout>('1x4');
  const [themeId, setThemeId] = useState<string>('white');
  const [filter, setFilter] = useState<PhotoFilter>('normal');

  const selectedTheme = FRAME_THEMES_PRESETS.find(t => t.id === themeId) || FRAME_THEMES_PRESETS[0];

  const handleStart = () => {
    onComplete({
      layout,
      themeId,
      filter
    });
  };

  return (
    <div id="booth-setup-container" className="w-full max-w-4xl mx-auto px-4 py-8">
      {/* Intro Greetings */}
      <div className="text-center mb-8">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-50 border border-rose-100 text-rose-500 mb-3"
        >
          <Sparkles className="w-3.5 h-3.5 fill-rose-500/10" />
          <span>하루필름 프리미엄 인생네컷 스튜디오</span>
        </motion.div>
        <h2 className="text-3xl md:text-4xl font-display font-extrabold text-zinc-900 tracking-tight">
          포토부스 설정하기
        </h2>
        <p className="text-sm text-zinc-500 mt-2">
          촬영하기 전, 원하시는 인생네컷 프레임 레이아웃과 배경 색상, 초기 필터를 미리 정해주세요.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Side: Live visual layout preview of chosen configuration */}
        <div className="lg:col-span-5 flex flex-col items-center justify-center bg-zinc-100/50 rounded-3xl border border-zinc-200 p-6 shadow-xs">
          <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest mb-4 block">설정 미리보기</span>
          
          <div 
            style={{ 
              backgroundColor: selectedTheme.bgColor, 
              color: selectedTheme.textColor,
              borderColor: selectedTheme.borderColor
            }}
            className={`border shadow-xl photo-frame-shadow select-none overflow-hidden transition-all duration-300 flex flex-col justify-between ${
              layout === '1x4' 
                ? 'w-[160px] h-[450px] p-2.5 rounded-xs' 
                : 'w-[280px] h-[220px] p-4 rounded-lg'
            }`}
          >
            {layout === '1x4' ? (
              <div className="flex flex-col gap-2 h-full justify-between">
                {[0, 1, 2, 3].map((i) => (
                  <div 
                    key={i} 
                    style={{ borderColor: selectedTheme.borderColor }}
                    className="flex-1 bg-zinc-200/50 border flex items-center justify-center text-xs text-zinc-400 font-semibold"
                  >
                    컷 {i + 1}
                  </div>
                ))}
                <div className="text-[10px] text-center font-bold tracking-tight py-0.5 opacity-80">
                  LIFE STUDIO
                </div>
              </div>
            ) : (
              <div className="flex flex-col h-full justify-between gap-3">
                <div className="grid grid-cols-2 gap-2 flex-1">
                  {[0, 1, 2, 3].map((i) => (
                    <div 
                      key={i} 
                      style={{ borderColor: selectedTheme.borderColor }}
                      className="bg-zinc-200/50 border flex items-center justify-center text-xs text-zinc-400 font-semibold"
                    >
                      컷 {i + 1}
                    </div>
                  ))}
                </div>
                <div className="text-[10px] text-center font-bold tracking-tight opacity-80">
                  LIFE STUDIO
                </div>
              </div>
            )}
          </div>
          
          <div className="mt-4 text-center">
            <span className="text-xs font-semibold text-zinc-600">
              {layout === '1x4' ? '클래식 세로 네컷' : '와이드 가로 네컷'}
            </span>
            <span className="mx-1 text-zinc-300">•</span>
            <span className="text-xs text-zinc-500 font-medium">
              {selectedTheme.name}
            </span>
          </div>
        </div>

        {/* Right Side: Options Customizer selectors */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* 1. Choose Layout */}
          <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-xs space-y-3">
            <h3 className="font-bold text-zinc-800 text-sm flex items-center gap-2">
              <LayoutGrid className="w-4.5 h-4.5 text-rose-500" />
              1. 프레임 레이아웃 선택
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {/* 1x4 Button */}
              <button
                id="setup-layout-1x4"
                onClick={() => setLayout('1x4')}
                className={`p-4 border rounded-2xl text-left transition-all relative ${
                  layout === '1x4' 
                    ? 'border-rose-500 bg-rose-50/20 ring-1 ring-rose-500' 
                    : 'border-zinc-200 hover:bg-zinc-50'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-sm text-zinc-800">클래식 세로 네컷</span>
                  {layout === '1x4' && <Check className="w-4 h-4 text-rose-500" />}
                </div>
                <p className="text-xs text-zinc-400">네모반듯한 4칸의 사진이 세로로 이쁘게 쌓이는 전통적인 네컷 레이아웃입니다.</p>
              </button>

              {/* 2x2 Button */}
              <button
                id="setup-layout-2x2"
                onClick={() => setLayout('2x2')}
                className={`p-4 border rounded-2xl text-left transition-all relative ${
                  layout === '2x2' 
                    ? 'border-rose-500 bg-rose-50/20 ring-1 ring-rose-500' 
                    : 'border-zinc-200 hover:bg-zinc-50'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-sm text-zinc-800">와이드 가로 네컷</span>
                  {layout === '2x2' && <Check className="w-4 h-4 text-rose-500" />}
                </div>
                <p className="text-xs text-zinc-400">좌우 2칸, 상하 2칸의 가로형 그리드로 단체 사진이나 넓게 찍기에 안성맞춤입니다.</p>
              </button>
            </div>
          </div>

          {/* 2. Choose Theme / Color Swatches */}
          <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-xs space-y-3">
            <h3 className="font-bold text-zinc-800 text-sm flex items-center gap-2">
              <Paintbrush className="w-4.5 h-4.5 text-rose-500" />
              2. 프레임 배경 색상 선택
            </h3>
            <div className="grid grid-cols-4 gap-2">
              {FRAME_THEMES_PRESETS.map((t) => {
                const isSelected = themeId === t.id;
                return (
                  <button
                    id={`setup-theme-${t.id}`}
                    key={t.id}
                    onClick={() => setThemeId(t.id)}
                    className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-center transition-all ${
                      isSelected 
                        ? 'border-rose-500 bg-rose-50/25 ring-1 ring-rose-500 font-semibold' 
                        : 'border-zinc-200 hover:bg-zinc-50'
                    }`}
                  >
                    <div 
                      style={{ backgroundColor: t.bgColor }}
                      className="w-7 h-7 rounded-full border border-zinc-300 shadow-xs mb-1.5 flex items-center justify-center"
                    >
                      {isSelected && (
                        <Check className={`w-3.5 h-3.5 ${t.id === 'white' ? 'text-zinc-800' : 'text-white'}`} />
                      )}
                    </div>
                    <span className="text-[11px] text-zinc-600 truncate max-w-full">
                      {t.name.split(' ')[1]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Choose Initial Filter */}
          <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-xs space-y-3">
            <h3 className="font-bold text-zinc-800 text-sm flex items-center gap-2">
              <Film className="w-4.5 h-4.5 text-rose-500" />
              3. 촬영 필터 선택
            </h3>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              이 필터는 촬영 중 실시간 카메라 렌즈에도 즉시 반영되어 보입니다. (촬영 후 편집 단계에서 변경 가능)
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {FILTER_PRESETS.map((f) => {
                const isSelected = filter === f.id;
                return (
                  <button
                    id={`setup-filter-${f.id}`}
                    key={f.id}
                    onClick={() => setFilter(f.id)}
                    className={`flex items-center gap-2.5 p-2 border rounded-xl text-left transition-all ${
                      isSelected 
                        ? 'border-rose-500 bg-rose-50/20 ring-1 ring-rose-500' 
                        : 'border-zinc-200 hover:bg-zinc-50'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg shrink-0 border border-zinc-200 ${f.previewColor}`} />
                    <div className="truncate">
                      <div className="text-[11px] font-bold text-zinc-800 leading-none mb-0.5">{f.name}</div>
                      <div className="text-[9px] text-zinc-400 truncate max-w-[120px]">{f.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Start Shoot button */}
          <button
            id="btn-complete-setup"
            onClick={handleStart}
            className="w-full py-4 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-2xl shadow-lg shadow-rose-500/20 hover:shadow-rose-500/30 transition-all text-sm flex items-center justify-center gap-2 group"
          >
            선택 완료하고 촬영 룸 입장하기
            <span className="transition-transform group-hover:translate-x-1 font-mono">→</span>
          </button>
        </div>

      </div>

      {/* Trust Badge */}
      <div className="mt-8 flex justify-center items-center gap-6 text-zinc-400 text-xs py-4 border-t border-zinc-200">
        <div className="flex items-center gap-1">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>안전한 웹 브라우저 카메라 활용</span>
        </div>
        <div>•</div>
        <div className="flex items-center gap-1">
          <HelpCircle className="w-4 h-4 text-zinc-300" />
          <span>모바일 및 PC 반응형 레이아웃 대응</span>
        </div>
      </div>
    </div>
  );
}
