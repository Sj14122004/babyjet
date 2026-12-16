import { Ionicons } from '@expo/vector-icons';
import { usePathname } from 'expo-router';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { loadVideo } from '@/lib/loadVideo';

/** Files on the website itself, played when the copy from the database is not there yet or cannot be loaded. */
const FULL = '/video/babyjet.mp4';
const PREVIEW = '/video/babyjet-preview.mp4';
const POSTER = '/video/babyjet.jpg';
/** Remembers, until the tab is closed, that the visitor closed the small window. */
const CLOSED = 'babyjet.video.closed';

const Ctx = createContext<{ open: () => void }>({ open: () => undefined });
export const useVideoWindow = () => useContext(Ctx);

const wasClosed = () => {
  try {
    return sessionStorage.getItem(CLOSED) === '1';
  } catch {
    return false;
  }
};

/** The large video player, and the small moving window on the home page that leads to it. */
export function VideoWindowProvider({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [large, setLarge] = useState(false);
  const [closed, setClosed] = useState(wasClosed);
  const [seen, setSeen] = useState(false);
  const [preview, setPreview] = useState<string>();
  const [full, setFull] = useState(FULL);

  // Starts as soon as the website opens: first the small video, then the full one, ready for a click.
  useEffect(() => {
    let left = false;
    (async () => {
      const small = await loadVideo('babyjet-preview').catch(() => PREVIEW);
      if (left) return;
      setPreview(small);
      // Visitors who asked their browser to save data download the full video only when they open it.
      if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
      const large = await loadVideo('babyjet').catch(() => FULL);
      if (!left) setFull(large);
    })();
    return () => {
      left = true;
    };
  }, []);

  const open = useCallback(() => {
    setSeen(true);
    setLarge(true);
  }, []);
  const close = () => {
    setClosed(true);
    try {
      sessionStorage.setItem(CLOSED, '1');
    } catch {
      // Storage can be blocked. The window then stays closed until the page is reloaded.
    }
  };
  const value = useMemo(() => ({ open }), [open]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <style>{CSS}</style>
      {path === '/' && !closed && !large ? <SmallWindow src={preview} calm={seen} onMaximize={open} onClose={close} /> : null}
      {large ? (
        <LargeWindow
          src={full}
          onMinimize={() => setLarge(false)}
          onClose={() => {
            setLarge(false);
            close();
          }}
        />
      ) : null}
    </Ctx.Provider>
  );
}

/** `calm`: the visitor has already opened the video, so the window stops moving. */
function SmallWindow({ src, calm, onMaximize, onClose }: { src?: string; calm: boolean; onMaximize: () => void; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = video.current;
    if (!el || !src || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // React does not write the muted attribute, and browsers only start silent videos by themselves.
    el.muted = true;
    el.play().catch(() => undefined);
  }, [src]);
  return (
    <aside aria-label="BabyJet video" className={calm ? 'bj-mini bj-calm' : 'bj-mini'}>
      <div className="bj-float">
        <div className="bj-bar">
          <span>How it works</span>
          <button type="button" aria-label="Maximize video" title="Maximize" onClick={onMaximize}>
            <Ionicons name="expand" size={18} color="#fff" />
          </button>
          <button type="button" aria-label="Close video" title="Close" onClick={onClose}>
            <Ionicons name="close" size={20} color="#fff" />
          </button>
        </div>
        {/* The Maximize button does the same, so keyboards and screen readers skip this one. */}
        <button type="button" className="bj-screen" tabIndex={-1} aria-hidden onClick={onMaximize}>
          <video ref={video} src={src} poster={POSTER} muted loop playsInline preload="metadata" />
          <span className="bj-play">
            <Ionicons name="play" size={22} color="#06363B" />
          </span>
        </button>
      </div>
    </aside>
  );
}

/** Escape and a click outside minimize it. Only the Close button also removes the small window. */
function LargeWindow({ src, onMinimize, onClose }: { src: string; onMinimize: () => void; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  // Keep playing the same copy when the other one arrives, or the video would start again.
  const [playing] = useState(src);
  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
  }, []);
  return (
    <dialog ref={dialog} aria-label="BabyJet video" className="bj-large" onClose={onMinimize} onClick={(e) => e.target === e.currentTarget && onMinimize()}>
      <div className="bj-bar">
        <span>See how BabyJet works</span>
        <button type="button" aria-label="Minimize video" title="Minimize" onClick={onMinimize}>
          <Ionicons name="contract" size={20} color="#fff" />
        </button>
        <button type="button" aria-label="Close video" title="Close" onClick={onClose}>
          <Ionicons name="close" size={22} color="#fff" />
        </button>
      </div>
      <video src={playing} poster={POSTER} controls autoPlay playsInline />
    </dialog>
  );
}

const CSS = `
.bj-mini { position: fixed; right: 24px; bottom: 24px; z-index: 50; width: 320px; animation: bj-in .9s cubic-bezier(.2,1.3,.4,1) 1.2s both; }
.bj-float { position: relative; border-radius: 16px; background: #06363B; box-shadow: 0 14px 36px rgba(3,40,44,.35); animation: bj-float 3.4s ease-in-out 2.2s infinite; }
.bj-float::before { content: ''; position: absolute; inset: 0; border-radius: 16px; border: 3px solid #12A5A0; pointer-events: none; opacity: 0; animation: bj-ring 3.4s ease-out 2.2s infinite; }
.bj-mini:hover .bj-float, .bj-mini:focus-within .bj-float, .bj-mini:hover .bj-float::before, .bj-mini:focus-within .bj-float::before { animation-play-state: paused; }
.bj-calm, .bj-calm .bj-float, .bj-calm .bj-float::before { animation: none; }
.bj-bar { display: flex; align-items: center; gap: 2px; padding: 4px 4px 4px 14px; color: #fff; font: 600 14px Outfit_600SemiBold, sans-serif; }
.bj-bar span { flex: 1; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.bj-bar button { width: 40px; height: 40px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 20px; background: transparent; cursor: pointer; }
.bj-bar button:hover { background: rgba(255,255,255,.16); }
.bj-bar button:focus-visible { outline: 2px solid #fff; outline-offset: -3px; }
.bj-screen { position: relative; display: block; width: 100%; padding: 0; border: 0; background: none; cursor: pointer; }
.bj-screen video { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; border-radius: 0 0 16px 16px; }
.bj-play { position: absolute; left: 50%; top: 50%; width: 48px; height: 48px; margin: -24px; padding-left: 3px; box-sizing: border-box; display: grid; place-items: center; border-radius: 24px; background: rgba(255,255,255,.92); transition: transform .15s; }
.bj-screen:hover .bj-play { transform: scale(1.1); }
.bj-large { width: min(1120px, 94vw, calc((100vh - 110px) * 16 / 9)); max-width: none; max-height: none; margin: auto; padding: 0; border: 0; border-radius: 18px; overflow: hidden; background: #06363B; animation: bj-grow .28s ease-out; transform-origin: 100% 100%; }
.bj-large::backdrop { background: rgba(2,24,27,.78); }
.bj-large video { display: block; width: 100%; aspect-ratio: 16 / 9; background: #000; }
@media (max-width: 700px) {
  .bj-mini { right: 12px; bottom: 12px; width: 172px; }
  .bj-mini .bj-bar { padding: 2px 2px 2px 10px; font-size: 13px; }
  .bj-play { transform: scale(.75); }
}
@keyframes bj-in { from { transform: translateX(calc(100% + 40px)); } to { transform: none; } }
@keyframes bj-float { 0%, 100% { transform: none; } 50% { transform: translateY(-10px); } }
@keyframes bj-ring { 0% { opacity: .8; transform: none; } 60%, 100% { opacity: 0; transform: scale(1.09, 1.12); } }
@keyframes bj-grow { from { opacity: 0; transform: scale(.5); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .bj-mini, .bj-float, .bj-float::before, .bj-large { animation: none; } }
`;
