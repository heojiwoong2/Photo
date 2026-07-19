/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { LayoutGrid, Type, Smile, Sparkles, Download, ArrowLeft, RefreshCw, Film, Image as ImageIcon, Trash2, Plus, Minus, RotateCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CapturedPhoto, FrameLayout, FrameTheme, Sticker, PhotoFilter } from '../types';

interface FrameEditorProps {
  selectedPhotos: CapturedPhoto[];
  onBack: () => void;
  onReset: () => void;
  initialLayout?: FrameLayout;
  initialThemeId?: string;
  initialFilter?: PhotoFilter;
}

const FRAME_THEMES: FrameTheme[] = [
  { id: 'white', name: '클래식 화이트', bgColor: '#ffffff', textColor: '#111827', borderColor: '#e5e7eb' },
  { id: 'black', name: '모던 블랙', bgColor: '#18181b', textColor: '#ffffff', borderColor: '#27272a' },
  { id: 'pink', name: '러블리 핑크', bgColor: '#fdf2f8', textColor: '#db2777', borderColor: '#fbcfe8' },
  { id: 'lavender', name: '소프트 라벤더', bgColor: '#faf5ff', textColor: '#7c3aed', borderColor: '#e9d5ff' },
  { id: 'mint', name: '프레시 민트', bgColor: '#f0fdf4', textColor: '#16a34a', borderColor: '#bbf7d0' },
  { id: 'cream', name: '레트로 크림', bgColor: '#fdf6e2', textColor: '#854d0e', borderColor: '#fef08a' },
  { id: 'cyber', name: '사이버 네온', bgColor: '#020617', textColor: '#38bdf8', borderColor: '#0f172a' },
  { id: 'wood', name: '어텀 베이지', bgColor: '#f5efe6', textColor: '#634832', borderColor: '#e4d3c2' },
];

const STICKER_LIST = [
  '❤️', '💖', '✨', '🌸', '🧸', '🐱', '🐶', '🕶️', 
  '👑', '🎉', '🍀', '⭐️', '🔥', '🎈', '📷', '✌️', 
  '💡', '🍕', '🍰', '🍿', '👽', '🌈', '🍭', '🎀'
];

// Virtual props categorised for the accessory section
const VIRTUAL_PROPS = {
  glasses: ['🕶️', '👓', '🥽', '🥸', '🥽', '❤️‍🔥', '👁️'],
  hair: ['👑', '🎀', '🎩', '👒', '🎓', '🧢', '🧑‍🎄', '🥳', '👼', '👰‍♀️'],
  ears: ['🐱', '🐰', '🐶', '🦊', '🐻', '🐯', '🦁', '🐼', '🐨', '🐷', '🐸', '🐹'],
  fun: ['🪄', '🎈', '📷', '🧸', '🌹', '💐', '🍕', '🍦', '🍩', '🍭', '🍷', '🎤', '💵', '🎁', '✨', '💖', '🌟', '🍀']
};

const TEXT_FONTS = [
  { id: 'Do Hyeon', name: '도현체', class: 'font-dohyeon' },
  { id: 'Gamja Flower', name: '감자꽃체', class: 'font-gamja' },
  { id: 'Jua', name: '주아체', class: 'font-jua' },
  { id: 'Nanum Pen Script', name: '나눔펜체', class: 'font-nanumpen' },
  { id: 'Nanum Gothic', name: '나눔고딕', class: 'font-nanumgothic' },
  { id: 'Song Myung', name: '송명체', class: 'font-songmyung' },
];

const TEXT_COLORS = [
  { name: '레드', value: '#ef4444' },
  { name: '핑크', value: '#ec4899' },
  { name: '오렌지', value: '#f97316' },
  { name: '옐로우', value: '#eab308' },
  { name: '그린', value: '#22c55e' },
  { name: '블루', value: '#3b82f6' },
  { name: '퍼플', value: '#a855f7' },
  { name: '차콜', value: '#27272a' },
  { name: '화이트', value: '#ffffff' },
];

const FILTER_PRESETS: { id: PhotoFilter; name: string }[] = [
  { id: 'normal', name: '원본' },
  { id: 'grayscale', name: '감성 흑백' },
  { id: 'sepia', name: '클래식 세피아' },
  { id: 'vintage', name: '레트로 필름' },
  { id: 'bright', name: '화사한 햇살' },
  { id: 'warm', name: '따뜻한 온기' },
];

export default function FrameEditor({ 
  selectedPhotos, 
  onBack, 
  onReset,
  initialLayout = '1x4',
  initialThemeId = 'white',
  initialFilter = 'normal'
}: FrameEditorProps) {
  // Config state
  const [layout, setLayout] = useState<FrameLayout>(initialLayout);
  const [selectedTheme, setSelectedTheme] = useState<FrameTheme>(
    FRAME_THEMES.find(t => t.id === initialThemeId) || FRAME_THEMES[0]
  );
  const [activeFilter, setActiveFilter] = useState<PhotoFilter>(initialFilter);
  const [signatureText, setSignatureText] = useState('우리들의 특별한 하루');
  const [showDate, setShowDate] = useState(true);
  
  // Stickers state
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);

  // Custom accessory and text state
  const [customText, setCustomText] = useState('');
  const [textFont, setTextFont] = useState('Do Hyeon');
  const [textColor, setTextColor] = useState('#ef4444');
  const [activePropSubTab, setActivePropSubTab] = useState<'glasses' | 'hair' | 'ears' | 'fun'>('glasses');

  // Download & compilation state
  const [activeTab, setActiveTab] = useState<'style' | 'filter' | 'stickers'>('style');
  const [isDownloadingImage, setIsDownloadingImage] = useState(false);
  const [isDownloadingVideo, setIsDownloadingVideo] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);

  const previewFrameRef = useRef<HTMLDivElement | null>(null);
  const offscreenVideoRefs = useRef<HTMLVideoElement[]>([]);

  // Current formatted date
  const currentDateString = new Date().toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).replace(/\. /g, '.').replace(/\.$/, '');

  // Setup video elements for silent pre-caching / recording if needed
  useEffect(() => {
    // Keep reference to object URLs to avoid leaks
    return () => {
      // Cleanup happens when app resets
    };
  }, []);

  // Add a sticker to the center of the frame
  const handleAddSticker = (type: 'emoji' | 'prop' | 'text', content: string, fontFamily?: string, color?: string) => {
    const newSticker: Sticker = {
      id: `sticker-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      type,
      content,
      x: 40 + (Math.random() * 10 - 5), // Centered with slight variance
      y: 35 + (Math.random() * 10 - 5),
      scale: type === 'text' ? 1.5 : 1.2,
      rotation: Math.random() * 20 - 10, // Slight initial tilt
      fontFamily,
      color
    };
    setStickers(prev => [...prev, newSticker]);
    setSelectedStickerId(newSticker.id);
  };

  // Sticker dragging via HTML pointer events
  const handleStickerPointerDown = (e: React.PointerEvent, stickerId: string) => {
    e.preventDefault();
    setSelectedStickerId(stickerId);

    const container = previewFrameRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const sticker = stickers.find(s => s.id === stickerId);
    if (!sticker) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const initialX = sticker.x;
    const initialY = sticker.y;

    const handlePointerMove = (moveEvent: PointerEvent) => {
      // Calculate relative coordinates as percentage of the container size
      const deltaX = ((moveEvent.clientX - startX) / rect.width) * 100;
      const deltaY = ((moveEvent.clientY - startY) / rect.height) * 100;

      setStickers(prev => prev.map(s => {
        if (s.id === stickerId) {
          return {
            ...s,
            x: Math.max(0, Math.min(95, initialX + deltaX)),
            y: Math.max(0, Math.min(95, initialY + deltaY))
          };
        }
        return s;
      }));
    };

    const handlePointerUp = () => {
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerup', handlePointerUp);
    };

    document.addEventListener('pointermove', handlePointerMove);
    document.addEventListener('pointerup', handlePointerUp);
  };

  const handleAdjustStickerScale = (factor: number) => {
    if (!selectedStickerId) return;
    setStickers(prev => prev.map(s => {
      if (s.id === selectedStickerId) {
        return { ...s, scale: Math.max(0.5, Math.min(4, s.scale + factor)) };
      }
      return s;
    }));
  };

  const handleAdjustStickerRotation = (angle: number) => {
    if (!selectedStickerId) return;
    setStickers(prev => prev.map(s => {
      if (s.id === selectedStickerId) {
        return { ...s, rotation: (s.rotation + angle) % 360 };
      }
      return s;
    }));
  };

  const handleDeleteSticker = () => {
    if (!selectedStickerId) return;
    setStickers(prev => prev.filter(s => s.id !== selectedStickerId));
    setSelectedStickerId(null);
  };

  // Helper: Apply canvas filters to context
  const applyFilterToCtx = (ctx: CanvasRenderingContext2D, filter: PhotoFilter) => {
    switch (filter) {
      case 'grayscale':
        ctx.filter = 'grayscale(100%) brightness(102%) contrast(105%)';
        break;
      case 'sepia':
        ctx.filter = 'sepia(100%) contrast(95%) brightness(95%)';
        break;
      case 'vintage':
        ctx.filter = 'sepia(45%) contrast(115%) brightness(90%) saturate(85%) hue-rotate(-10deg)';
        break;
      case 'bright':
        ctx.filter = 'brightness(112%) contrast(103%) saturate(102%)';
        break;
      case 'warm':
        ctx.filter = 'sepia(15%) saturate(115%) brightness(104%)';
        break;
      case 'normal':
      default:
        ctx.filter = 'none';
        break;
    }
  };

  // Static PNG download via full HTML Canvas drawing
  const handleDownloadStaticImage = async () => {
    setIsDownloadingImage(true);
    
    // Create an image element for each photo url to draw onto canvas
    const imagePromises = selectedPhotos.map(photo => {
      return new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = photo.photoUrl;
        img.onload = () => resolve(img);
        img.onerror = reject;
      });
    });

    try {
      const images = await Promise.all(imagePromises);
      
      // Canvas dimensions
      const is1x4 = layout === '1x4';
      const canvas = document.createElement('canvas');
      
      // Beautiful high resolution for printing (approx 300 DPI)
      const width = is1x4 ? 800 : 1200;
      const height = is1x4 ? 2400 : 900;
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Draw Background Theme
      ctx.fillStyle = selectedTheme.bgColor;
      ctx.fillRect(0, 0, width, height);

      // Define grid slots
      const slots: { x: number; y: number; w: number; h: number }[] = [];
      const padding = 35; // margin padding
      const gap = 30; // space between photos

      if (is1x4) {
        // Vertical Strip (1x4)
        // Photos take up the top portion, signature and date at the bottom
        const availableHeight = height - padding * 2 - 220; // 220px for text slot
        const photoHeight = (availableHeight - gap * 3) / 4;
        const photoWidth = width - padding * 2;

        for (let i = 0; i < 4; i++) {
          slots.push({
            x: padding,
            y: padding + i * (photoHeight + gap),
            w: photoWidth,
            h: photoHeight
          });
        }
      } else {
        // Horizontal Grid (2x2)
        // Draw side-by-side: 2 columns, 2 rows, with signature space at the bottom or middle.
        // Let's make it a clean 2x2 grid with bottom border signature strip.
        const availableHeight = height - padding * 2 - 140; // 140px for bottom text slot
        const photoWidth = (width - padding * 2 - gap) / 2;
        const photoHeight = (availableHeight - gap) / 2;

        slots.push(
          { x: padding, y: padding, w: photoWidth, h: photoHeight },
          { x: padding + photoWidth + gap, y: padding, w: photoWidth, h: photoHeight },
          { x: padding, y: padding + photoHeight + gap, w: photoWidth, h: photoHeight },
          { x: padding + photoWidth + gap, y: padding + photoHeight + gap, w: photoWidth, h: photoHeight }
        );
      }

      // Draw each photo with filter
      images.forEach((img, idx) => {
        const slot = slots[idx];
        ctx.save();
        
        // Setup clip rounded corners if desired, or classic sharp photo cut look
        // Let's do elegant sharp photo style
        applyFilterToCtx(ctx, activeFilter);
        
        // Draw image keeping ratio or centered cover
        // Source image is 1280x720 (16:9)
        // We crop it to fit the slot aspect ratio
        const imgAspect = img.width / img.height;
        const slotAspect = slot.w / slot.h;
        
        let sx = 0, sy = 0, sw = img.width, sh = img.height;
        if (imgAspect > slotAspect) {
          sw = img.height * slotAspect;
          sx = (img.width - sw) / 2;
        } else {
          sh = img.width / slotAspect;
          sy = (img.height - sh) / 2;
        }

        ctx.drawImage(img, sx, sy, sw, sh, slot.x, slot.y, slot.w, slot.h);
        ctx.restore();

        // Draw individual inner slot border (optional, matching layout styling)
        ctx.strokeStyle = selectedTheme.borderColor;
        ctx.lineWidth = 4;
        ctx.strokeRect(slot.x, slot.y, slot.w, slot.h);
      });

      // Draw signature text and date
      ctx.fillStyle = selectedTheme.textColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (is1x4) {
        // Text at bottom
        const textY = height - 140;
        ctx.font = 'bold 36px "Inter", sans-serif';
        ctx.fillText(signatureText, width / 2, textY);

        if (showDate) {
          ctx.font = '500 24px "JetBrains Mono", monospace';
          ctx.fillStyle = `${selectedTheme.textColor}bf`; // opacity
          ctx.fillText(currentDateString, width / 2, textY + 60);
        }
      } else {
        // Text at bottom of 2x2
        const textY = height - 80;
        ctx.font = 'bold 34px "Inter", sans-serif';
        ctx.fillText(signatureText, width / 2, textY);

        if (showDate) {
          ctx.font = '500 22px "JetBrains Mono", monospace';
          ctx.fillStyle = `${selectedTheme.textColor}bf`;
          ctx.fillText(currentDateString, width / 2, textY + 45);
        }
      }

      // Draw Stickers (Emoji, Prop, Custom Text)
      stickers.forEach(sticker => {
        ctx.save();
        
        // Map relative percentage coordinate to absolute canvas coordinate
        const absX = (sticker.x / 100) * width;
        const absY = (sticker.y / 100) * height;

        ctx.translate(absX, absY);
        ctx.rotate((sticker.rotation * Math.PI) / 180);
        
        // Font size proportional to canvas scale
        const stickerSize = sticker.scale * 55;
        
        if (sticker.type === 'text') {
          ctx.fillStyle = sticker.color || '#ef4444';
          ctx.font = `bold ${stickerSize * 0.8}px "${sticker.fontFamily || 'Do Hyeon'}", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(sticker.content, 0, 0);
        } else {
          ctx.font = `${stickerSize}px "Inter", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(sticker.content, 0, 0);
        }
        
        ctx.restore();
      });

      // Download trigger
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `FourCut_${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Failed to compile static canvas image:', err);
      alert('이미지 생성에 실패했습니다. 다시 시도해 주세요.');
    } finally {
      setIsDownloadingImage(false);
    }
  };

  // High-Quality MP4/WebM Live Photo Strip Video Recording!
  // Plays all 4 motion clips in their slots simultaneously, drawing onto canvas, and recording.
  const handleDownloadLiveVideo = async () => {
    if (isDownloadingVideo) return;
    setIsDownloadingVideo(true);
    setVideoProgress(5);

    try {
      const is1x4 = layout === '1x4';
      const canvas = document.createElement('canvas');
      
      // Standard video resolution
      const width = is1x4 ? 540 : 800;
      const height = is1x4 ? 1440 : 640;
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error("Could not acquire canvas context");

      // Setup the HTML5 video players for background rendering
      const videoElements: HTMLVideoElement[] = [];
      const loadPromises = selectedPhotos.map((photo, idx) => {
        return new Promise<HTMLVideoElement>((resolve, reject) => {
          const video = document.createElement('video');
          video.src = photo.videoUrl;
          video.crossOrigin = 'anonymous';
          video.muted = true;
          video.playsInline = true;
          video.loop = false; // We want exactly 3 seconds

          video.oncanplaythrough = () => {
            resolve(video);
          };
          video.onerror = (e) => reject(e);
          videoElements.push(video);
        });
      });

      // Wait for all videos to prepare
      await Promise.all(loadPromises);
      setVideoProgress(25);

      // Setup MediaRecorder for the canvas
      const stream = canvas.captureStream(30); // 30 FPS
      let recordedChunks: Blob[] = [];

      let options: MediaRecorderOptions = { mimeType: 'video/webm;codecs=vp8' };
      try {
        if (!MediaRecorder.isTypeSupported(options.mimeType)) {
          options = { mimeType: 'video/webm' };
        }
      } catch (e) {
        options = {};
      }

      const recorder = new MediaRecorder(stream, options);
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          recordedChunks.push(e.data);
        }
      };

      // Define grid slots matching the canvas aspect ratio
      const slots: { x: number; y: number; w: number; h: number }[] = [];
      const padding = 25;
      const gap = 20;

      if (is1x4) {
        const availableHeight = height - padding * 2 - 150; // Text margin
        const photoHeight = (availableHeight - gap * 3) / 4;
        const photoWidth = width - padding * 2;

        for (let i = 0; i < 4; i++) {
          slots.push({
            x: padding,
            y: padding + i * (photoHeight + gap),
            w: photoWidth,
            h: photoHeight
          });
        }
      } else {
        const availableHeight = height - padding * 2 - 100;
        const photoWidth = (width - padding * 2 - gap) / 2;
        const photoHeight = (availableHeight - gap) / 2;

        slots.push(
          { x: padding, y: padding, w: photoWidth, h: photoHeight },
          { x: padding + photoWidth + gap, y: padding, w: photoWidth, h: photoHeight },
          { x: padding, y: padding + photoHeight + gap, w: photoWidth, h: photoHeight },
          { x: padding + photoWidth + gap, y: padding + photoHeight + gap, w: photoWidth, h: photoHeight }
        );
      }

      // Start all videos and the recording
      recorder.start();
      videoElements.forEach(v => {
        v.currentTime = 0;
        v.play().catch(err => console.error("Video play error:", err));
      });
      setVideoProgress(40);

      const durationMs = 3000; // 3 seconds video length
      const startTime = Date.now();
      
      const renderLoop = () => {
        const elapsed = Date.now() - startTime;
        const progressPercent = Math.min(90, 40 + (elapsed / durationMs) * 50);
        setVideoProgress(Math.floor(progressPercent));

        // Draw Background
        ctx.fillStyle = selectedTheme.bgColor;
        ctx.fillRect(0, 0, width, height);

        // Draw each video frame in its slot
        videoElements.forEach((video, idx) => {
          const slot = slots[idx];
          ctx.save();
          
          applyFilterToCtx(ctx, activeFilter);

          // Video frames should be cropped appropriately
          const vWidth = video.videoWidth || 640;
          const vHeight = video.videoHeight || 480;
          const videoAspect = vWidth / vHeight;
          const slotAspect = slot.w / slot.h;

          let sx = 0, sy = 0, sw = vWidth, sh = vHeight;
          if (videoAspect > slotAspect) {
            sw = vHeight * slotAspect;
            sx = (vWidth - sw) / 2;
          } else {
            sh = vWidth / slotAspect;
            sy = (vHeight - sh) / 2;
          }

          // Mirroring video frame because the original webcam preview was mirrored, 
          // and we took snapshot mirrored, so live video should be mirrored too for consistency!
          ctx.translate(slot.x + slot.w / 2, slot.y + slot.h / 2);
          ctx.scale(-1, 1);
          ctx.drawImage(
            video, 
            sx, sy, sw, sh, 
            -slot.w / 2, -slot.h / 2, slot.w, slot.h
          );

          ctx.restore();

          // Outer frame border
          ctx.strokeStyle = selectedTheme.borderColor;
          ctx.lineWidth = 3;
          ctx.strokeRect(slot.x, slot.y, slot.w, slot.h);
        });

        // Draw Text decoration
        ctx.fillStyle = selectedTheme.textColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (is1x4) {
          const textY = height - 90;
          ctx.font = 'bold 24px "Inter", sans-serif';
          ctx.fillText(signatureText, width / 2, textY);

          if (showDate) {
            ctx.font = '500 16px "JetBrains Mono", monospace';
            ctx.fillStyle = `${selectedTheme.textColor}bf`;
            ctx.fillText(currentDateString, width / 2, textY + 40);
          }
        } else {
          const textY = height - 55;
          ctx.font = 'bold 22px "Inter", sans-serif';
          ctx.fillText(signatureText, width / 2, textY);

          if (showDate) {
            ctx.font = '500 15px "JetBrains Mono", monospace';
            ctx.fillStyle = `${selectedTheme.textColor}bf`;
            ctx.fillText(currentDateString, width / 2, textY + 30);
          }
        }

        // Draw Stickers (Emoji, Prop, Custom Text)
        stickers.forEach(sticker => {
          ctx.save();
          const absX = (sticker.x / 100) * width;
          const absY = (sticker.y / 100) * height;

          ctx.translate(absX, absY);
          ctx.rotate((sticker.rotation * Math.PI) / 180);
          
          const stickerSize = sticker.scale * 36;
          
          if (sticker.type === 'text') {
            ctx.fillStyle = sticker.color || '#ef4444';
            ctx.font = `bold ${stickerSize * 0.8}px "${sticker.fontFamily || 'Do Hyeon'}", sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(sticker.content, 0, 0);
          } else {
            ctx.font = `${stickerSize}px "Inter", sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(sticker.content, 0, 0);
          }
          
          ctx.restore();
        });

        // Loop until 3 seconds is up
        if (elapsed < durationMs) {
          requestAnimationFrame(renderLoop);
        } else {
          // Wrap up recording
          recorder.stop();
          setVideoProgress(95);
        }
      };

      // Start the render loop
      requestAnimationFrame(renderLoop);

      // OnStop handler finishes the Blob compilation and triggers download
      recorder.onstop = () => {
        const compiledBlob = new Blob(recordedChunks, { type: 'video/webm' });
        const downloadUrl = URL.createObjectURL(compiledBlob);
        
        const link = document.createElement('a');
        link.download = `FourCutLive_${Date.now()}.webm`;
        link.href = downloadUrl;
        link.click();
        
        setVideoProgress(100);
        setTimeout(() => setIsDownloadingVideo(false), 500);
      };

    } catch (err) {
      console.error("Live video compilation failed:", err);
      alert("동영상 파일 생성에 실패했습니다. 이 브라우저에서 미디어 녹화가 완벽하게 지원되는지 확인해주세요.");
      setIsDownloadingVideo(false);
    }
  };

  const currentThemeStyle = {
    backgroundColor: selectedTheme.bgColor,
    color: selectedTheme.textColor,
    borderColor: selectedTheme.borderColor,
  };

  return (
    <div id="frame-editor-container" className="w-full max-w-6xl mx-auto px-4 py-8">
      {/* Upper action header */}
      <div className="flex items-center justify-between mb-8">
        <button
          id="btn-back-to-selection"
          onClick={onBack}
          className="px-4 py-2 border border-zinc-200 hover:bg-zinc-50 rounded-xl transition-all flex items-center gap-2 text-sm text-zinc-600 font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          사진 선택으로
        </button>
        <button
          id="btn-reset-booth"
          onClick={onReset}
          className="px-4 py-2 border border-zinc-200 hover:bg-zinc-50 rounded-xl transition-all flex items-center gap-2 text-sm text-zinc-600 font-semibold"
        >
          <RefreshCw className="w-4 h-4" />
          새로 촬영하기
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: The live WYSIWYG frame preview (Takes 5 cols) */}
        <div className="lg:col-span-5 flex flex-col items-center">
          <div className="text-center mb-4">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-rose-500 bg-rose-50 px-2.5 py-1 rounded-full">
              LIVE PREVIEW
            </span>
            <p className="text-xs text-zinc-400 mt-1.5">
              스티커를 클릭하면 선택되어 <strong className="text-zinc-600">위치 조절 및 회전/크기 조절</strong>이 가능합니다!
            </p>
          </div>

          {/* Interactive Photo strip container */}
          <div 
            ref={previewFrameRef}
            style={currentThemeStyle}
            className={`relative border shadow-2xl photo-frame-shadow select-none overflow-hidden transition-all duration-300 ${
              layout === '1x4' 
                ? 'w-[280px] h-[780px] p-[16px] rounded-xs flex flex-col gap-[12px]' 
                : 'w-[450px] h-[360px] p-[20px] rounded-lg grid grid-cols-2 gap-[14px]'
            }`}
            onClick={() => setSelectedStickerId(null)}
          >
            {/* The 4 chosen slots */}
            {selectedPhotos.map((photo, index) => {
              // Apply photo filters via inline style string matching selected preset
              let filterClass = '';
              if (activeFilter === 'grayscale') filterClass = 'grayscale brightness-102 contrast-105';
              if (activeFilter === 'sepia') filterClass = 'sepia contrast-95 brightness-95';
              if (activeFilter === 'vintage') filterClass = 'sepia-45 contrast-115 brightness-90 saturate-85 hue-rotate-[-10deg]';
              if (activeFilter === 'bright') filterClass = 'brightness-112 contrast-103 saturate-102';
              if (activeFilter === 'warm') filterClass = 'sepia-15 saturate-115 brightness-104';

              return (
                <div 
                  key={photo.id}
                  style={{ borderColor: selectedTheme.borderColor }}
                  className={`relative overflow-hidden bg-zinc-950 border transition-all duration-300 ${
                    layout === '1x4' ? 'flex-1 aspect-video' : 'aspect-[4/3]'
                  }`}
                >
                  <img
                    src={photo.photoUrl}
                    alt={`Selected frame ${index + 1}`}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover pointer-events-none ${filterClass}`}
                  />
                  
                  {/* Subtle index badge inside strip */}
                  <span className="absolute bottom-1 right-1.5 text-[9px] font-mono font-bold text-white/50">
                    0{index + 1}
                  </span>
                </div>
              );
            })}

            {/* Signature Area (Bottom slot for 1x4) */}
            {layout === '1x4' && (
              <div className="flex flex-col items-center justify-center pt-2 pb-4 text-center select-none">
                <span className="font-display font-bold text-sm tracking-wide break-all px-1 max-w-full">
                  {signatureText || ' '}
                </span>
                {showDate && (
                  <span className="font-mono text-[10px] opacity-75 mt-1.5 font-semibold">
                    {currentDateString}
                  </span>
                )}
              </div>
            )}

            {/* Signature Area (Bottom strip or gap for 2x2) */}
            {layout === '2x2' && (
              <div className="col-span-2 flex flex-col items-center justify-center pt-1 pb-2 text-center select-none">
                <span className="font-display font-bold text-sm tracking-wide break-all px-1 max-w-full">
                  {signatureText || ' '}
                </span>
                {showDate && (
                  <span className="font-mono text-[10px] opacity-75 mt-1 font-semibold">
                    {currentDateString}
                  </span>
                )}
              </div>
            )}

            {/* Render absolute-positioned Stickers */}
            {stickers.map((sticker) => {
              const isSelected = selectedStickerId === sticker.id;
              const isText = sticker.type === 'text';
              
              // Map font ID to loaded font css style
              let appliedFontClass = 'font-sans';
              if (sticker.fontFamily === 'Do Hyeon') appliedFontClass = 'font-dohyeon';
              if (sticker.fontFamily === 'Gamja Flower') appliedFontClass = 'font-gamja';
              if (sticker.fontFamily === 'Jua') appliedFontClass = 'font-jua';
              if (sticker.fontFamily === 'Nanum Pen Script') appliedFontClass = 'font-nanumpen';
              if (sticker.fontFamily === 'Nanum Gothic') appliedFontClass = 'font-nanumgothic';
              if (sticker.fontFamily === 'Song Myung') appliedFontClass = 'font-songmyung';

              return (
                <div
                  key={sticker.id}
                  style={{
                    position: 'absolute',
                    left: `${sticker.x}%`,
                    top: `${sticker.y}%`,
                    transform: `rotate(${sticker.rotation}deg) scale(${sticker.scale})`,
                    transformOrigin: 'center',
                    zIndex: 40,
                    cursor: 'grab',
                    color: isText ? sticker.color : undefined
                  }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    handleStickerPointerDown(e, sticker.id);
                  }}
                  className={`p-1.5 rounded-xl select-none transition-shadow ${
                    isSelected 
                      ? 'ring-2 ring-rose-500 bg-white/80 shadow-lg backdrop-blur-xs' 
                      : 'hover:scale-105'
                  }`}
                >
                  {isText ? (
                    <span className={`text-sm md:text-base font-bold whitespace-nowrap block pointer-events-none ${appliedFontClass}`}>
                      {sticker.content}
                    </span>
                  ) : (
                    <span className="text-3xl select-none block pointer-events-none font-sans">
                      {sticker.content}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Individual Sticker adjustment controls (Visible only when a sticker is selected) */}
          <AnimatePresence>
            {selectedStickerId && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="mt-6 bg-zinc-800 text-white rounded-2xl p-4 flex items-center gap-4 shadow-lg w-full max-w-[280px]"
              >
                <div className="flex-1">
                  <p className="text-[11px] text-zinc-400 font-mono font-bold">스티커 세부 조정</p>
                  <div className="flex gap-2.5 mt-2">
                    <button
                      id="btn-sticker-scale-down"
                      onClick={() => handleAdjustStickerScale(-0.15)}
                      className="p-1.5 bg-zinc-700 hover:bg-zinc-600 rounded-lg text-white transition-colors"
                      title="크기 축소"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      id="btn-sticker-scale-up"
                      onClick={() => handleAdjustStickerScale(0.15)}
                      className="p-1.5 bg-zinc-700 hover:bg-zinc-600 rounded-lg text-white transition-colors"
                      title="크기 확대"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                    <button
                      id="btn-sticker-rotate"
                      onClick={() => handleAdjustStickerRotation(15)}
                      className="p-1.5 bg-zinc-700 hover:bg-zinc-600 rounded-lg text-white transition-colors"
                      title="회전"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                
                <button
                  id="btn-sticker-delete"
                  onClick={handleDeleteSticker}
                  className="p-3 bg-rose-600 hover:bg-rose-700 rounded-xl text-white transition-colors"
                  title="스티커 삭제"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* RIGHT COLUMN: Customization toolbox panel (Takes 7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Main Control tabs */}
          <div className="bg-white border border-zinc-200 rounded-3xl p-6 shadow-xs">
            <div className="flex border-b border-zinc-200 gap-1 mb-6">
              <button
                id="tab-style"
                onClick={() => setActiveTab('style')}
                className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition-all flex items-center justify-center gap-2 ${
                  activeTab === 'style' 
                    ? 'border-rose-500 text-rose-500' 
                    : 'border-transparent text-zinc-400 hover:text-zinc-600'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
                프레임 & 테마
              </button>
              <button
                id="tab-filter"
                onClick={() => setActiveTab('filter')}
                className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition-all flex items-center justify-center gap-2 ${
                  activeTab === 'filter' 
                    ? 'border-rose-500 text-rose-500' 
                    : 'border-transparent text-zinc-400 hover:text-zinc-600'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                사진 필터
              </button>
              <button
                id="tab-stickers"
                onClick={() => setActiveTab('stickers')}
                className={`flex-1 pb-3 text-sm font-semibold border-b-2 transition-all flex items-center justify-center gap-2 ${
                  activeTab === 'stickers' 
                    ? 'border-rose-500 text-rose-500' 
                    : 'border-transparent text-zinc-400 hover:text-zinc-600'
                }`}
              >
                <Smile className="w-4 h-4" />
                문구 & 스티커
              </button>
            </div>

            {/* TAB CONTENTS */}
            <AnimatePresence mode="wait">
              {activeTab === 'style' && (
                <motion.div
                  key="tab-style"
                  initial={{ opacity: 0, x: 5 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -5 }}
                  className="space-y-6"
                >
                  {/* Layout choices */}
                  <div>
                    <h3 className="font-semibold text-zinc-800 text-sm mb-3">그리드 레이아웃</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <button
                        id="layout-1x4"
                        onClick={() => setLayout('1x4')}
                        className={`p-4 border rounded-2xl transition-all flex flex-col items-center gap-2 ${
                          layout === '1x4' 
                            ? 'border-rose-500 bg-rose-50/40 text-rose-600 shadow-xs' 
                            : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                        }`}
                      >
                        <div className="w-6 h-12 border-2 border-current rounded flex flex-col gap-0.5 p-1">
                          <div className="bg-current flex-1" />
                          <div className="bg-current flex-1" />
                          <div className="bg-current flex-1" />
                          <div className="bg-current flex-1" />
                        </div>
                        <span className="text-xs font-bold">1 x 4 세로형 네컷</span>
                      </button>

                      <button
                        id="layout-2x2"
                        onClick={() => setLayout('2x2')}
                        className={`p-4 border rounded-2xl transition-all flex flex-col items-center gap-2 ${
                          layout === '2x2' 
                            ? 'border-rose-500 bg-rose-50/40 text-rose-600 shadow-xs' 
                            : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                        }`}
                      >
                        <div className="w-10 h-10 border-2 border-current rounded grid grid-cols-2 gap-0.5 p-1">
                          <div className="bg-current" />
                          <div className="bg-current" />
                          <div className="bg-current" />
                          <div className="bg-current" />
                        </div>
                        <span className="text-xs font-bold">2 x 2 바둑판형 네컷</span>
                      </button>
                    </div>
                  </div>

                  {/* Themes / Background Colors */}
                  <div>
                    <h3 className="font-semibold text-zinc-800 text-sm mb-3 font-display">프레임 색상 & 테마</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {FRAME_THEMES.map((theme) => {
                        const isSelected = selectedTheme.id === theme.id;
                        return (
                          <button
                            id={`theme-${theme.id}`}
                            key={theme.id}
                            onClick={() => setSelectedTheme(theme)}
                            className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-medium ${
                              isSelected 
                                ? 'border-zinc-800 ring-2 ring-zinc-800/20 scale-102 bg-zinc-50' 
                                : 'border-zinc-200 hover:bg-zinc-50'
                            }`}
                          >
                            <div 
                              className="w-8 h-8 rounded-full border border-zinc-200 shadow-inner shrink-0" 
                              style={{ backgroundColor: theme.bgColor }} 
                            />
                            <span>{theme.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'filter' && (
                <motion.div
                  key="tab-filter"
                  initial={{ opacity: 0, x: 5 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -5 }}
                  className="space-y-4"
                >
                  <h3 className="font-semibold text-zinc-800 text-sm mb-1.5">사진 필터 적용</h3>
                  <p className="text-xs text-zinc-400 mb-4">선택한 모든 사진에 감성 필터가 일괄 적용됩니다.</p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {FILTER_PRESETS.map((preset) => {
                      const isSelected = activeFilter === preset.id;
                      
                      // Miniature preset class
                      let filterClass = '';
                      if (preset.id === 'grayscale') filterClass = 'grayscale';
                      if (preset.id === 'sepia') filterClass = 'sepia';
                      if (preset.id === 'vintage') filterClass = 'sepia-40 contrast-115 brightness-90 saturate-85';
                      if (preset.id === 'bright') filterClass = 'brightness-110 contrast-102';
                      if (preset.id === 'warm') filterClass = 'sepia-15 saturate-110 brightness-102';

                      return (
                        <button
                          id={`filter-${preset.id}`}
                          key={preset.id}
                          onClick={() => setActiveFilter(preset.id)}
                          className={`p-2.5 rounded-xl border flex flex-col gap-2 transition-all ${
                            isSelected 
                              ? 'border-rose-500 bg-rose-50/20 text-rose-600' 
                              : 'border-zinc-200 text-zinc-600 hover:bg-zinc-50'
                          }`}
                        >
                          <div className="w-full aspect-video rounded-lg overflow-hidden bg-zinc-200">
                            <img 
                              src={selectedPhotos[0]?.photoUrl} 
                              alt={preset.name}
                              referrerPolicy="no-referrer"
                              className={`w-full h-full object-cover ${filterClass}`} 
                            />
                          </div>
                          <span className="text-xs font-bold text-center block w-full">{preset.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {activeTab === 'stickers' && (
                <motion.div
                  key="tab-stickers"
                  initial={{ opacity: 0, x: 5 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -5 }}
                  className="space-y-6"
                >
                  {/* 1. 사진 위에 직접 글씨 쓰기 */}
                  <div className="bg-zinc-50/50 p-4 rounded-2xl border border-zinc-200/80 space-y-4">
                    <h3 className="font-bold text-zinc-800 text-sm flex items-center gap-1.5">
                      <Type className="w-4.5 h-4.5 text-rose-500" />
                      사진에 직접 글씨 쓰기 (텍스트 추가)
                    </h3>
                    <p className="text-xs text-zinc-400">
                      원하는 문구를 입력하고 폰트와 색상을 정해 스티커처럼 배치해보세요!
                    </p>
                    
                    <div className="flex gap-2">
                      <input
                        id="input-custom-sticker-text"
                        type="text"
                        maxLength={18}
                        value={customText}
                        onChange={(e) => setCustomText(e.target.value)}
                        placeholder="글씨를 입력하세요..."
                        className="flex-1 px-3.5 py-2 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 font-medium text-zinc-800"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && customText.trim()) {
                            handleAddSticker('text', customText, textFont, textColor);
                            setCustomText('');
                          }
                        }}
                      />
                      <button
                        id="btn-add-custom-text-sticker"
                        disabled={!customText.trim()}
                        onClick={() => {
                          handleAddSticker('text', customText, textFont, textColor);
                          setCustomText('');
                        }}
                        className="px-4 py-2 bg-rose-500 hover:bg-rose-600 disabled:bg-zinc-200 disabled:text-zinc-400 text-white font-semibold text-xs rounded-xl transition-all shadow-xs shrink-0"
                      >
                        글씨 추가
                      </button>
                    </div>

                    {/* Font Selection */}
                    <div>
                      <span className="text-[11px] font-bold text-zinc-400 block mb-2">폰트 선택</span>
                      <div className="grid grid-cols-3 gap-1.5">
                        {TEXT_FONTS.map((font) => (
                          <button
                            id={`font-select-${font.id.replace(/\s+/g, '-')}`}
                            key={font.id}
                            onClick={() => setTextFont(font.id)}
                            className={`px-2.5 py-1.5 border rounded-lg text-xs font-semibold transition-all text-center ${
                              textFont === font.id 
                                ? 'border-rose-500 bg-rose-50/50 text-rose-600' 
                                : 'border-zinc-200 text-zinc-500 hover:bg-zinc-50'
                            } ${font.class}`}
                          >
                            {font.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Color Selection */}
                    <div>
                      <span className="text-[11px] font-bold text-zinc-400 block mb-2">색상 선택</span>
                      <div className="flex flex-wrap gap-1.5">
                        {TEXT_COLORS.map((col) => (
                          <button
                            id={`color-select-${col.name}`}
                            key={col.value}
                            onClick={() => setTextColor(col.value)}
                            style={{ backgroundColor: col.value }}
                            title={col.name}
                            className={`w-6 h-6 rounded-full border transition-all ${
                              textColor === col.value 
                                ? 'scale-115 ring-2 ring-zinc-500/30 border-zinc-900 shadow-sm' 
                                : 'border-zinc-300 hover:scale-105'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 2. 가상 소품 추가하기 (Virtual Props Categories) */}
                  <div className="bg-zinc-50/50 p-4 rounded-2xl border border-zinc-200/80 space-y-3.5">
                    <h3 className="font-bold text-zinc-800 text-sm flex items-center gap-1.5">
                      <Sparkles className="w-4.5 h-4.5 text-amber-500" />
                      인화 가상 소품 (액세서리 스티커)
                    </h3>
                    <p className="text-xs text-zinc-400">네컷 사진에 가상 소품을 얹어 개성 있게 인화해보세요!</p>

                    {/* Sub tabs for accessories */}
                    <div className="flex gap-1 border-b border-zinc-200/60 pb-1">
                      {[
                        { id: 'glasses', label: '👓 안경류' },
                        { id: 'hair', label: '👑 머리띠' },
                        { id: 'ears', label: '🐱 동물귀' },
                        { id: 'fun', label: '🪄 소품' }
                      ].map((subTab) => (
                        <button
                          id={`prop-tab-${subTab.id}`}
                          key={subTab.id}
                          onClick={() => setActivePropSubTab(subTab.id as any)}
                          className={`flex-1 py-1 text-[11px] font-bold border-b-2 text-center transition-all ${
                            activePropSubTab === subTab.id 
                              ? 'border-amber-500 text-amber-600' 
                              : 'border-transparent text-zinc-400 hover:text-zinc-600'
                          }`}
                        >
                          {subTab.label}
                        </button>
                      ))}
                    </div>

                    {/* Category item list */}
                    <div className="grid grid-cols-6 gap-2 bg-white/80 p-3 rounded-xl border border-zinc-200/60 min-h-[92px]">
                      {VIRTUAL_PROPS[activePropSubTab].map((prop, idx) => (
                        <button
                          id={`prop-add-${activePropSubTab}-${idx}`}
                          key={idx}
                          onClick={() => handleAddSticker('prop', prop)}
                          className="text-3xl p-1 hover:scale-125 transition-transform text-center font-sans"
                        >
                          {prop}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 3. 귀여운 이모지 데코 스티커 */}
                  <div>
                    <h3 className="font-semibold text-zinc-800 text-sm mb-1.5 flex items-center gap-1.5">
                      <Smile className="w-4 h-4 text-zinc-500" />
                      귀여운 이모지 데코 스티커
                    </h3>
                    <p className="text-xs text-zinc-400 mb-3">포인트를 줄 수 있는 귀여운 스티커 목록입니다.</p>
                    <div className="grid grid-cols-6 gap-3 bg-zinc-50 p-3.5 rounded-2xl border border-zinc-200">
                      {STICKER_LIST.map((emoji, idx) => (
                        <button
                          id={`sticker-add-${idx}`}
                          key={idx}
                          onClick={() => handleAddSticker('emoji', emoji)}
                          className="text-3xl p-1 hover:scale-125 transition-transform font-sans"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 4. 프레임 하단 문구 변경 */}
                  <div className="border-t border-zinc-200/80 pt-4">
                    <h3 className="font-semibold text-zinc-800 text-sm mb-2.5 flex items-center gap-1.5">
                      <Type className="w-4 h-4 text-zinc-400" />
                      프레임 하단 기본 문구 변경
                    </h3>
                    <input
                      id="input-signature-text"
                      type="text"
                      maxLength={32}
                      value={signatureText}
                      onChange={(e) => setSignatureText(e.target.value)}
                      placeholder="우리들의 추억을 기록해보세요..."
                      className="w-full px-4 py-2.5 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 font-medium text-zinc-800"
                    />
                    
                    <label className="flex items-center gap-2 mt-3 cursor-pointer select-none">
                      <input
                        id="checkbox-show-date"
                        type="checkbox"
                        checked={showDate}
                        onChange={(e) => setShowDate(e.target.checked)}
                        className="rounded border-zinc-300 text-rose-500 focus:ring-rose-500"
                      />
                      <span className="text-xs font-medium text-zinc-500">
                        촬영한 날짜 표시하기 ({currentDateString})
                      </span>
                    </label>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Download Panels */}
          <div className="bg-zinc-900 text-white rounded-3xl p-6 space-y-5 shadow-xl">
            <h3 className="font-bold text-base flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-rose-400" />
              네컷 파일 소장 및 다운로드
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Static High-quality PNG strip download */}
              <button
                id="btn-download-png"
                disabled={isDownloadingImage}
                onClick={handleDownloadStaticImage}
                className="p-4 bg-zinc-800 hover:bg-zinc-700/80 rounded-2xl border border-zinc-700/60 transition-all flex flex-col text-left gap-3 relative overflow-hidden group"
              >
                <div className="w-10 h-10 bg-rose-500/10 rounded-xl flex items-center justify-center text-rose-400 border border-rose-500/20 group-hover:bg-rose-500 group-hover:text-white transition-all">
                  <ImageIcon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white flex items-center gap-1.5">
                    고화질 이미지 저장
                  </h4>
                  <p className="text-xs text-zinc-400 mt-1">포토부스 인화지 버전을 PNG 파일로 다운로드합니다.</p>
                </div>
                {isDownloadingImage && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <RefreshCw className="w-5 h-5 animate-spin text-rose-400" />
                  </div>
                )}
              </button>

              {/* Dynamic Animated MP4/WebM "Live Photo" download */}
              <button
                id="btn-download-live-video"
                disabled={isDownloadingVideo}
                onClick={handleDownloadLiveVideo}
                className="p-4 bg-zinc-800 hover:bg-zinc-700/80 rounded-2xl border border-zinc-700/60 transition-all flex flex-col text-left gap-3 relative overflow-hidden group"
              >
                <div className="w-10 h-10 bg-teal-500/10 rounded-xl flex items-center justify-center text-teal-400 border border-teal-500/20 group-hover:bg-teal-500 group-hover:text-white transition-all">
                  <Film className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white flex items-center gap-1.5">
                    움직이는 네컷 동영상 다운로드
                  </h4>
                  <p className="text-xs text-zinc-400 mt-1">촬영 전 3초간의 생생한 움직임과 이모지 스티커가 함께 담긴 비디오를 다운로드합니다.</p>
                </div>
                
                {/* Micro progress status overlay */}
                {isDownloadingVideo && (
                  <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center gap-2 p-4">
                    <div className="flex items-center gap-2 text-teal-400 font-bold text-xs">
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      비디오 렌더링 중 ({videoProgress}%)
                    </div>
                    <div className="w-full bg-zinc-700 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-teal-500 h-full transition-all duration-300"
                        style={{ width: `${videoProgress}%` }}
                      />
                    </div>
                  </div>
                )}
              </button>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
