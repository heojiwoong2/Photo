/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { Camera, RefreshCw, AlertCircle, Video, CameraOff, Play, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CapturedPhoto, PhotoFilter } from '../types';

interface CameraViewProps {
  onPhotosCaptured: (photos: CapturedPhoto[]) => void;
  initialFilter?: PhotoFilter;
}

export default function CameraView({ onPhotosCaptured, initialFilter = 'normal' }: CameraViewProps) {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);
  
  // Shooting state
  const [isShooting, setIsShooting] = useState(false);
  const [currentShotIndex, setCurrentShotIndex] = useState(0); // 0 to 5 (6 shots)
  const [countdown, setCountdown] = useState(3); // 3, 2, 1, 0
  const [capturedList, setCapturedList] = useState<CapturedPhoto[]>([]);
  const [flashActive, setFlashActive] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize camera stream
  useEffect(() => {
    async function startCamera() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { 
            width: { ideal: 1280 }, 
            height: { ideal: 720 },
            facingMode: 'user'
          },
          audio: false // No audio requested to keep it simple and private
        });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
        setIsReady(true);
        setPermissionError(null);
      } catch (err: any) {
        console.error('Camera access error:', err);
        setPermissionError(
          '카메라에 접근할 수 없습니다. 카메라 권한을 허용해주시거나, 다른 앱에서 카메라를 사용 중인지 확인해주세요.'
        );
      }
    }

    startCamera();

    return () => {
      // Cleanup stream on unmount
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
      }
    };
  }, []);

  // Update video ref if stream changes
  useEffect(() => {
    if (stream && videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  // Sythesize shutter click sound using Web Audio API
  const playShutterSound = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      
      const ctx = new AudioCtx();
      const bufferSize = ctx.sampleRate * 0.08; // 80ms
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1200;
      filter.Q.value = 2;
      
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.07);
      
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      
      noise.start();
    } catch (e) {
      console.warn("Audio Context shutter sound error:", e);
    }
  };

  // Start shooting 6 photos
  const startShootingSequence = () => {
    if (!stream || !isReady) return;
    setIsShooting(true);
    setCurrentShotIndex(0);
    setCapturedList([]);
    triggerNextShot(0);
  };

  // Coordinates a single shot at index
  const triggerNextShot = (shotIndex: number) => {
    setCountdown(3);
    recordedChunksRef.current = [];

    // Initialize MediaRecorder
    if (stream) {
      try {
        const recorder = new MediaRecorder(stream, {
          mimeType: 'video/webm;codecs=vp8'
        });
        
        recorder.ondataavailable = (event) => {
          if (event.data && event.data.size > 0) {
            recordedChunksRef.current.push(event.data);
          }
        };

        mediaRecorderRef.current = recorder;
        // Start recording immediately so we get 3 seconds of posing
        recorder.start();
      } catch (err) {
        console.warn('MediaRecorder error or WebM not supported. Trying default format:', err);
        try {
          const recorder = new MediaRecorder(stream);
          recorder.ondataavailable = (event) => {
            if (event.data && event.data.size > 0) {
              recordedChunksRef.current.push(event.data);
            }
          };
          mediaRecorderRef.current = recorder;
          recorder.start();
        } catch (e2) {
          console.error('Failed to initialize any MediaRecorder:', e2);
        }
      }
    }

    // Start 3 second countdown timer
    let currentCount = 3;
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
    }

    countdownTimerRef.current = setInterval(() => {
      currentCount -= 1;
      if (currentCount > 0) {
        setCountdown(currentCount);
      } else {
        // Countdown hit 0! Take snapshot and stop recording.
        if (countdownTimerRef.current) {
          clearInterval(countdownTimerRef.current);
        }
        captureSnapshot(shotIndex);
      }
    }, 1000);
  };

  // Capture photo snapshot and stop video recording
  const captureSnapshot = (shotIndex: number) => {
    if (!videoRef.current) return;

    // Trigger flash effect
    setFlashActive(true);
    playShutterSound();
    setTimeout(() => setFlashActive(false), 200);

    const videoEl = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      // Mirror the photo output to match the mirrored camera preview!
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
    }

    const photoUrl = canvas.toDataURL('image/jpeg', 0.9);

    // Stop MediaRecorder and grab recorded clip
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.onstop = () => {
        const videoBlob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        const videoUrl = URL.createObjectURL(videoBlob);

        const newPhoto: CapturedPhoto = {
          id: `photo-${shotIndex}-${Date.now()}`,
          photoUrl,
          videoBlob,
          videoUrl,
          timestamp: Date.now()
        };

        setCapturedList(prev => {
          const updated = [...prev, newPhoto];
          
          // Check if we need to proceed to next shot or finish
          const nextIndex = shotIndex + 1;
          if (nextIndex < 6) {
            setTimeout(() => {
              setCurrentShotIndex(nextIndex);
              triggerNextShot(nextIndex);
            }, 1200); // 1.2s gap between shots for pose prep
          } else {
            // Finished all 6 shots!
            setTimeout(() => {
              onPhotosCaptured(updated);
              setIsShooting(false);
            }, 1500);
          }
          return updated;
        });
      };
      
      recorder.stop();
    } else {
      // Fallback if media recorder was not active
      const fallbackBlob = new Blob([], { type: 'video/webm' });
      const fallbackPhoto: CapturedPhoto = {
        id: `photo-${shotIndex}-${Date.now()}`,
        photoUrl,
        videoBlob: fallbackBlob,
        videoUrl: '',
        timestamp: Date.now()
      };
      
      setCapturedList(prev => {
        const updated = [...prev, fallbackPhoto];
        const nextIndex = shotIndex + 1;
        if (nextIndex < 6) {
          setTimeout(() => {
            setCurrentShotIndex(nextIndex);
            triggerNextShot(nextIndex);
          }, 1200);
        } else {
          setTimeout(() => {
            onPhotosCaptured(updated);
            setIsShooting(false);
          }, 1500);
        }
        return updated;
      });
    }
  };

  return (
    <div id="camera-view-container" className="flex flex-col items-center justify-center w-full max-w-4xl mx-auto px-4 py-8">
      {/* Title & Stats */}
      <div className="text-center mb-6">
        <h2 className="text-3xl font-display font-bold text-gray-800 tracking-tight flex items-center justify-center gap-2">
          <Camera className="w-8 h-8 text-rose-500" />
          네컷 포토부스 스튜디오
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          {isShooting 
            ? `신나게 포즈를 취해보세요! 총 6장 중 현재 ${currentShotIndex + 1}번째 촬영 중` 
            : '버튼을 눌러 촬영을 시작하세요. 3초마다 6장의 사진이 촬영됩니다.'}
        </p>
      </div>

      {/* Main Camera Frame */}
      <div className="relative w-full aspect-video rounded-3xl overflow-hidden bg-zinc-950 border-4 border-white shadow-2xl photo-frame-shadow">
        
        {/* White Flash overlay */}
        <AnimatePresence>
          {flashActive && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.1 }}
              className="absolute inset-0 bg-white z-50 pointer-events-none"
            />
          )}
        </AnimatePresence>

        {/* Permission Error Display */}
        {permissionError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-zinc-900 text-white p-6 text-center z-20">
            <CameraOff className="w-16 h-16 text-rose-400 mb-4" />
            <h3 className="text-lg font-bold mb-2">카메라를 켤 수 없습니다</h3>
            <p className="text-sm text-zinc-400 max-w-md">{permissionError}</p>
            <button 
              id="btn-retry-camera"
              onClick={() => window.location.reload()} 
              className="mt-6 px-5 py-2.5 bg-rose-500 hover:bg-rose-600 font-medium rounded-full transition-colors flex items-center gap-2 text-sm shadow-lg"
            >
              <RefreshCw className="w-4 h-4" />
              페이지 새로고침
            </button>
          </div>
        )}

        {/* Live Camera Feed */}
        {(() => {
          let videoFilterClass = '';
          if (initialFilter === 'grayscale') videoFilterClass = 'grayscale brightness-[1.02] contrast-[1.05]';
          if (initialFilter === 'sepia') videoFilterClass = 'sepia contrast-[0.95] brightness-[0.95]';
          if (initialFilter === 'vintage') videoFilterClass = 'sepia-[0.45] contrast-[1.15] brightness-[0.90] saturate-[0.85] -hue-rotate-15';
          if (initialFilter === 'bright') videoFilterClass = 'brightness-[1.12] contrast-[1.03] saturate-[1.02]';
          if (initialFilter === 'warm') videoFilterClass = 'sepia-[0.15] saturate-[1.15] brightness-[1.04]';
          
          return (
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover scale-x-[-1] z-10 transition-all duration-300 ${videoFilterClass} ${isShooting ? 'brightness-[1.05] contrast-[1.02]' : ''}`}
            />
          );
        })()}

        {/* Shot overlay and countdown */}
        {isShooting && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 z-20 pointer-events-none">
            {/* Countdown Big Text */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${currentShotIndex}-${countdown}`}
                initial={{ scale: 0.3, opacity: 0 }}
                animate={{ scale: 1.1, opacity: 1 }}
                exit={{ scale: 1.6, opacity: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="flex flex-col items-center justify-center select-none"
              >
                <div className="text-8xl md:text-9xl font-display font-extrabold text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.8)]">
                  {countdown}
                </div>
                <div className="mt-2 text-xs md:text-sm font-mono tracking-widest text-white/90 bg-black/40 px-3 py-1 rounded-full backdrop-blur-xs shadow-md">
                  POSING IN PROGRESS...
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Current Shot Indicator Pill */}
            <div className="absolute top-4 left-4 bg-zinc-900/80 backdrop-blur-md px-4 py-2 rounded-2xl flex items-center gap-2 border border-white/15 text-white shadow-lg text-xs md:text-sm">
              <span className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping" />
              <span className="font-bold">SHOT {currentShotIndex + 1} / 6</span>
            </div>

            {/* Micro progress indicator */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-zinc-900/80 backdrop-blur-md py-2 px-4 rounded-full border border-white/10 flex gap-2.5 shadow-xl">
              {[0, 1, 2, 3, 4, 5].map((idx) => {
                const isDone = idx < capturedList.length;
                const isCurrent = idx === currentShotIndex;
                return (
                  <div
                    key={idx}
                    className={`w-3.5 h-3.5 rounded-full flex items-center justify-center transition-all duration-300 ${
                      isDone 
                        ? 'bg-emerald-500 text-white' 
                        : isCurrent 
                          ? 'bg-rose-500 ring-4 ring-rose-500/30' 
                          : 'bg-zinc-700'
                    }`}
                  >
                    {isDone && <CheckCircle className="w-2.5 h-2.5 stroke-[4]" />}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Ready Overlay before shooting */}
        {!isShooting && isReady && (
          <div className="absolute inset-0 bg-black/35 backdrop-blur-xs flex flex-col items-center justify-center z-20 transition-all duration-500">
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-center p-6"
            >
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-600 mb-3 border border-rose-200">
                <Video className="w-3.5 h-3.5" /> LIVE STUDIO READY
              </span>
              <h3 className="text-2xl font-bold text-white drop-shadow-md mb-2">
                인생의 아름다운 순간을 담아보세요
              </h3>
              <p className="text-sm text-zinc-200/95 max-w-sm mx-auto mb-6">
                카메라 렌즈를 바라보며 편안하게 포즈를 준비해주세요. 총 6장의 컷을 촬영하게 됩니다.
              </p>
              
              <button
                id="btn-start-shooting"
                onClick={startShootingSequence}
                className="group relative px-8 py-4 bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 text-white font-semibold rounded-2xl shadow-[0_8px_25px_rgba(244,63,94,0.4)] transition-all duration-300 hover:scale-102 flex items-center gap-3 mx-auto"
              >
                <Play className="w-5 h-5 fill-white group-hover:scale-110 transition-transform" />
                촬영 시작하기 (3초 타이머)
              </button>
            </motion.div>
          </div>
        )}
      </div>

      {/* Guide Tips Section */}
      <div className="w-full mt-6 bg-zinc-50 border border-zinc-200 rounded-2xl p-4 flex gap-3 text-xs text-zinc-600">
        <AlertCircle className="w-5 h-5 text-zinc-400 shrink-0" />
        <div className="space-y-1">
          <p className="font-semibold text-zinc-800">촬영 가이드 및 팁</p>
          <p>• 3초 카운트다운 동안 자연스럽고 신나는 포즈를 취해보세요!</p>
          <p>• 3초 동안의 연속 동작이 동영상 파일로 기록되어, 나중에 움직이는 라이브 네컷으로 다운로드 가능합니다.</p>
          <p>• 밝은 조명 아래서 촬영하시면 더욱 생동감 있고 이쁜 사진이 연출됩니다.</p>
        </div>
      </div>
    </div>
  );
}
