import { useCallback, useEffect, useState } from 'react';

// Buyer View / Seller View toggle. One account can be both a buyer and a
// seller, so this is only a UI focus stored in the browser (no account switch).
const KEY = 'dom_view_mode';
const EVT = 'dom-view-mode-change';

export const readViewMode = () => {
  try {
    const v = window.localStorage.getItem(KEY);
    return v === 'seller' || v === 'buyer' ? v : null;
  } catch {
    return null;
  }
};

export default function useViewMode(defaultMode = 'buyer') {
  const [mode, setModeState] = useState(() => readViewMode() || defaultMode);

  useEffect(() => {
    const sync = () => setModeState(readViewMode() || defaultMode);
    // The default is only known once listing stats load, so apply it then too.
    sync();
    window.addEventListener(EVT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [defaultMode]);

  const setMode = useCallback((next) => {
    try { window.localStorage.setItem(KEY, next); } catch { /* ignore */ }
    setModeState(next);
    window.dispatchEvent(new Event(EVT));
  }, []);

  return [mode, setMode];
}
