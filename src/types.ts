/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface CapturedPhoto {
  id: string;
  photoUrl: string; // Base64 data URL
  videoBlob: Blob; // 3-second video recording
  videoUrl: string; // object URL for preview
  timestamp: number;
}

export type FrameLayout = '1x4' | '2x2';

export interface FrameTheme {
  id: string;
  name: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
  customClass?: string;
}

export interface Sticker {
  id: string;
  type: 'emoji' | 'prop' | 'text';
  content: string; // Emoji character, prop identifier, or custom text
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  scale: number;
  rotation: number;
  fontFamily?: string; // used for 'text' type
  color?: string; // used for 'text' type
}

export type PhotoFilter = 'normal' | 'grayscale' | 'sepia' | 'vintage' | 'bright' | 'warm';
