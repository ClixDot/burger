'use client';

import { useEffect, useState } from 'react';
import type { Quality } from '@/components/three/burgerAssets';

export interface DeviceProfile {
  isMobile: boolean;
  quality: Quality;
  particles: number;
  dprMax: number;
  webgl: boolean;
  reducedMotion: boolean;
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Client-only capability profile used to scale the 3D experience. */
export function useDeviceProfile(): DeviceProfile | null {
  const [profile, setProfile] = useState<DeviceProfile | null>(null);
  useEffect(() => {
    const isMobile = window.matchMedia('(max-width: 820px)').matches || window.matchMedia('(pointer: coarse)').matches;
    const cores = navigator.hardwareConcurrency || 8;
    const lowPower = isMobile || cores <= 4;
    setProfile({
      isMobile,
      quality: lowPower ? 'low' : 'high',
      particles: lowPower ? 160 : 520,
      dprMax: lowPower ? 1.5 : 2,
      webgl: hasWebGL(),
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    });
  }, []);
  return profile;
}
