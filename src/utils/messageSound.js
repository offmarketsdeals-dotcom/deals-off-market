import { useEffect, useRef } from 'react';

// Short two-note "ding" synthesised with Web Audio, so no audio file is needed.
// Browsers only allow audio after the user has interacted with the page once,
// so the context is unlocked on the first click/key/touch.
let ctx = null;
let lastPlayed = 0;

const getCtx = () => {
  if (ctx) return ctx;
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!AC) return null;
  try { ctx = new AC(); } catch (_) { ctx = null; }
  return ctx;
};

const unlock = () => {
  const c = getCtx();
  if (c && c.state === 'suspended') c.resume().catch(() => {});
};

if (typeof window !== 'undefined') {
  ['pointerdown', 'keydown', 'touchstart'].forEach((evt) =>
    window.addEventListener(evt, unlock, { once: false, passive: true }),
  );
}

export const isPageUnfocused = () =>
  typeof document !== 'undefined' && (document.visibilityState !== 'visible' || !document.hasFocus());

// Plays the sound at most once per 2s (several pollers may notice the same message).
export const playMessageSound = () => {
  const now = Date.now();
  if (now - lastPlayed < 2000) return;
  const c = getCtx();
  if (!c || c.state !== 'running') return;
  lastPlayed = now;
  const t0 = c.currentTime;
  [[880, 0], [1318.5, 0.11]].forEach(([freq, offset]) => {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t0 + offset);
    gain.gain.exponentialRampToValueAtTime(0.18, t0 + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + offset + 0.32);
    osc.connect(gain).connect(c.destination);
    osc.start(t0 + offset);
    osc.stop(t0 + offset + 0.35);
  });
};

// Rings when the unread total goes UP while the user is not looking at the page.
export const useUnreadSound = (count) => {
  const prev = useRef(null);
  useEffect(() => {
    if (typeof count !== 'number') return;
    if (prev.current !== null && count > prev.current && isPageUnfocused()) playMessageSound();
    prev.current = count;
  }, [count]);
};
