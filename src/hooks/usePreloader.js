import { useState, useEffect } from 'react';

const MIN_DURATION = 1200; // Keep the preloader short so content and LCP are not delayed
const FONT_TIMEOUT = 2000;
const IMAGE_SHARE = 70; // Percent of the progress bar for images; fonts take the rest

const loadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = img.onerror = resolve; // A broken image must not block the page
    img.src = src;
  });

const waitForFonts = () =>
  Promise.race([
    document.fonts ? document.fonts.ready : Promise.resolve(),
    new Promise((resolve) => setTimeout(resolve, FONT_TIMEOUT)),
  ]);

/**
 * Tracks loading of the given image URLs and web fonts.
 * Calls onComplete once both are done and at least MIN_DURATION has passed.
 */
export const usePreloader = (onComplete, criticalImages = []) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let timer;
    const startTime = Date.now();
    const total = criticalImages.length;
    let imagesDone = 0;
    let fontsDone = false;

    const report = () => {
      if (cancelled) return;
      const imagePart = total ? (imagesDone / total) * IMAGE_SHARE : IMAGE_SHARE;
      setProgress(imagePart + (fontsDone ? 100 - IMAGE_SHARE : 0));
    };

    const images = Promise.all(
      criticalImages.map((src) =>
        loadImage(src).then(() => {
          imagesDone++;
          report();
        })
      )
    );
    const fonts = waitForFonts().then(() => {
      fontsDone = true;
      report();
    });

    Promise.all([images, fonts]).then(() => {
      if (cancelled) return;
      const remaining = Math.max(0, MIN_DURATION - (Date.now() - startTime));
      timer = setTimeout(() => onComplete?.(), remaining);
    });

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [onComplete, criticalImages]);

  return { progress };
};
