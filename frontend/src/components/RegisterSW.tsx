'use client';

import { useEffect } from 'react';

export function RegisterSW() {
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        if (reg.installing) console.log('FoodScope SW installing');
        else if (reg.waiting) console.log('FoodScope SW waiting');
        else if (reg.active) console.log('FoodScope SW active');
      })
      .catch((err) => console.warn('FoodScope SW registration failed', err));
  }, []);
  return null;
}
