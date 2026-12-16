import { Ionicons } from '@expo/vector-icons';
import { usePathname } from 'expo-router';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useTheme } from '@/context/PreferencesContext';
import { loadVideo } from '@/lib/loadVideo';

/** Files on the website itself. The full one is played while the copy from the database is not there yet. */
const FULL = '/video/babyjet.mp4';
const PREVIEW = '/video/babyjet-preview.mp4';
const POSTER = '/video/babyjet.jpg';
/** Remembers, until the tab is closed, that the visitor closed the small window. */
const CLOSED = 'babyjet.video.closed';

const Ctx = createContext<{ open: () => void }>({ open: () => undefined });

/** The header's button, with colours that travel around its edge. */
export function WatchVideoButton({ title }: { title: string }) {
  const { open } = useContext(Ctx);
  const p = useTheme();
  return (
    <button type="button" className="bj-watch bj-colors" aria-label="Watch video" style={{ color: p.text, ['--bj-fill' as string]: p.surface }} onClick={open}>
      <span className="bj-watch-icon">
        <Ionicons name="play" size={13} color="#fff" />
      </span>
      {title}
    </button>
  );
}

const wasClosed = () => {
  try {
    return sessionStorage.getItem(CLOSED) === '1';
  } catch {
    return false;
  }
};

/** On slow internet, or with data saving on, the page itself goes first. The full video then streams on click. */
const isSlow = () => {
  const net = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !!net && (net.saveData === true || /2g|3g/.test(net.effectiveType ?? ''));
};

/** The large video player, and the small moving window on the home page that leads to it. */
export function VideoWindowProvider({ children }: { children: ReactNode }) {
  const path = usePathname();
  const [large, setLarge] = useState(false);
  const [closed, setClosed] = useState(wasClosed);
  const [seen, setSeen] = useState(false);
  const [full, setFull] = useState(FULL);
  const [streaming, setStreaming] = useState(false);
  const small = path === '/' && !closed && !large;

  // The small video streams at once. Then the full one is fetched from the database, ready for a click.
  // If the visitor is faster, the full video streams from the website and the download stops.
  const fetchFull = full === FULL && !large && (streaming || !small);
  useEffect(() => {
    if (!fetchFull || isSlow()) return;
    const stop = new AbortController();
    loadVideo('babyjet', stop.signal).then(setFull, () => undefined);
    return () => stop.abort();
  }, [fetchFull]);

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
      {small ? <SmallWindow calm={seen} onStreaming={() => setStreaming(true)} onMaximize={open} onClose={close} /> : null}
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
/** A turning circle on top of a video while it waits for the internet. */
function Loading({ label }: { label?: string }) {
  return (
    <span className="bj-loading" role="status" aria-label="Loading the video">
      <i />
      {label}
    </span>
  );
}

function SmallWindow({ calm, onStreaming, onMaximize, onClose }: { calm: boolean; onStreaming: () => void; onMaximize: () => void; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(false);
  // Pausing also stops the window from moving. It moves until then, even while the video is loading.
  const [stopped, setStopped] = useState(false);
  useEffect(() => {
    const el = video.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // React does not write the muted attribute, and browsers only start silent videos by themselves.
    el.muted = true;
    const start = () => void el.play().then(done, () => undefined);
    // Some browsers refuse to start a video by themselves, for example to save battery. Then it starts
    // when the visitor first touches the page or comes back to the tab.
    const events = ['pointerdown', 'keydown', 'visibilitychange'] as const;
    const done = () => events.forEach((e) => document.removeEventListener(e, start));
    events.forEach((e) => document.addEventListener(e, start));
    start();
    return done;
  }, []);
  const toggle = () => {
    const el = video.current;
    if (!el) return;
    if (playing) el.pause();
    else el.play().catch(() => undefined);
    setStopped(playing);
  };
  return (
    <aside aria-label="BabyJet video" className={calm || stopped ? 'bj-mini bj-calm' : 'bj-mini'}>
      <div className="bj-float bj-colors">
        <div className="bj-bar">
          <span>How it works</span>
          <button type="button" aria-label={playing ? 'Pause video' : 'Play video'} title={playing ? 'Pause' : 'Play'} onClick={toggle}>
            <Ionicons name={playing ? 'pause' : 'play'} size={18} color="#fff" />
          </button>
          <button type="button" aria-label="Maximize video" title="Maximize" onClick={onMaximize}>
            <Ionicons name="expand" size={18} color="#fff" />
          </button>
          <button type="button" aria-label="Close video" title="Close" onClick={onClose}>
            <Ionicons name="close" size={20} color="#fff" />
          </button>
        </div>
        {/* The Maximize button does the same, so keyboards and screen readers skip this one. */}
        <button type="button" className="bj-screen" tabIndex={-1} aria-hidden onClick={onMaximize}>
          <video ref={video} src={PREVIEW} poster={POSTER} muted loop playsInline preload="auto" onCanPlayThrough={onStreaming} onError={() => {
              setPlaying(false);
              onStreaming();
            }} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onWaiting={() => setWaiting(true)} onPlaying={() => setWaiting(false)} />
          {playing && waiting ? <Loading /> : null}
          <span className={playing ? 'bj-play bj-hidden' : 'bj-play'}>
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
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const video = useRef<HTMLVideoElement>(null);
  const retry = () => {
    setState('loading');
    video.current?.load();
  };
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
      <div className="bj-stage">
        <video
          ref={video}
          src={playing}
          poster={POSTER}
          controls
          autoPlay
          playsInline
          onWaiting={() => setState('loading')}
          onCanPlay={() => setState('ready')}
          onPlaying={() => setState('ready')}
          onError={() => setState('failed')}
        />
        {state === 'loading' ? <Loading label="Loading video…" /> : null}
        {state === 'failed' ? (
          <div className="bj-failed" role="alert">
            The video could not load. Check your internet connection.
            <button type="button" onClick={retry}>
              Try again
            </button>
          </div>
        ) : null}
      </div>
    </dialog>
  );
}

const CSS = `
@property --bj-turn { syntax: '<angle>'; inherits: true; initial-value: 0deg; }
/* A border of colours that turns around the edge, with the same colours glowing behind it. */
.bj-colors { --bj-ring: conic-gradient(from var(--bj-turn), #0A7480, #2FE0CF, #FFD36B, #FF7F6E, #B58CFF, #2FE0CF, #0A7480); position: relative; animation: bj-turn 4s linear infinite; }
.bj-colors::before, .bj-colors::after { content: ''; position: absolute; inset: -3px; z-index: -1; border-radius: inherit; background: var(--bj-ring); }
.bj-colors::after { inset: -6px; filter: blur(14px); opacity: .75; }

.bj-watch { isolation: isolate; display: inline-flex; align-items: center; gap: 8px; height: 40px; margin: 1px 4px; padding: 0 16px 0 7px; border: 0; border-radius: 20px; background: none; font: 500 15px Outfit_500Medium, sans-serif; white-space: nowrap; cursor: pointer; }
.bj-watch::before { inset: 0; border: 2px solid transparent; background: linear-gradient(var(--bj-fill), var(--bj-fill)) padding-box, var(--bj-ring) border-box; }
.bj-watch::after { inset: 2px; z-index: -2; filter: blur(9px); opacity: .7; }
.bj-watch:hover::after { opacity: 1; }
.bj-watch:focus-visible { outline: 3px solid #0A7480; outline-offset: 3px; }
.bj-watch-icon { width: 27px; height: 27px; padding-left: 2px; box-sizing: border-box; display: grid; place-items: center; border-radius: 14px; animation: bj-hue 8s linear infinite, bj-beat 1.8s ease-in-out infinite; }

.bj-mini { position: fixed; right: 24px; bottom: 26px; z-index: 50; width: 330px; animation: bj-in 1.3s cubic-bezier(.2,.9,.3,1) .8s both; }
.bj-float { isolation: isolate; border-radius: 16px; box-shadow: 0 16px 40px rgba(3,40,44,.35); animation: bj-turn 4s linear infinite, bj-float 6s ease-in-out 2.1s infinite; }
.bj-float::after { animation: bj-glow 2s ease-in-out infinite; }
.bj-mini:hover .bj-float, .bj-mini:focus-within .bj-float { animation-play-state: running, paused; }
.bj-calm, .bj-calm .bj-float, .bj-calm .bj-float::after { animation: none; }
.bj-bar { display: flex; align-items: center; justify-content: flex-end; padding: 4px 4px 4px 14px; color: #fff; background: #06363B; font: 600 14px Outfit_600SemiBold, sans-serif; }
.bj-mini .bj-bar { border-radius: 16px 16px 0 0; }
.bj-bar span { flex: 1; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.bj-bar button { width: 40px; height: 40px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 20px; background: transparent; cursor: pointer; }
.bj-bar button:hover { background: rgba(255,255,255,.16); }
.bj-bar button:focus-visible { outline: 2px solid #fff; outline-offset: -3px; }
.bj-screen { position: relative; display: block; width: 100%; padding: 0; border: 0; border-radius: 0 0 16px 16px; overflow: hidden; background: #06363B; cursor: pointer; }
.bj-screen video { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }
.bj-play { position: absolute; left: 50%; top: 50%; width: 48px; height: 48px; margin: -24px; padding-left: 3px; box-sizing: border-box; display: grid; place-items: center; border-radius: 24px; background: rgba(255,255,255,.92); transition: opacity .15s; }
.bj-hidden { opacity: 0; }
.bj-screen:hover .bj-play { opacity: 1; }

.bj-large { width: min(1120px, 94vw, calc((100vh - 110px) * 16 / 9)); max-width: none; max-height: none; margin: auto; padding: 0; border: 0; border-radius: 18px; overflow: hidden; background: #06363B; animation: bj-grow .28s ease-out; transform-origin: 100% 100%; }
.bj-large::backdrop { background: rgba(2,24,27,.78); }
.bj-large video { display: block; width: 100%; aspect-ratio: 16 / 9; background: #000; }

.bj-stage { position: relative; }
.bj-loading { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; color: #fff; background: rgba(3,32,36,.5); font: 500 15px Outfit_500Medium, sans-serif; pointer-events: none; }
.bj-large .bj-loading { background: rgb(3,32,36); }
.bj-loading i { width: 42px; height: 42px; box-sizing: border-box; border: 4px solid rgba(255,255,255,.28); border-top-color: #2FE0CF; border-radius: 50%; animation: bj-spin .9s linear infinite; }
.bj-failed { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; padding: 20px; text-align: center; color: #fff; background: #06363B; font: 500 16px/1.4 Outfit_500Medium, sans-serif; }
.bj-failed button { min-height: 44px; padding: 0 22px; border: 0; border-radius: 22px; background: #fff; color: #06363B; font: inherit; cursor: pointer; }

@media (max-width: 700px) {
  .bj-mini { right: 14px; bottom: 16px; width: 176px; }
  .bj-mini .bj-bar { padding: 0 2px; }
  .bj-mini .bj-bar span { display: none; }
  .bj-play { scale: .75; }
}
@keyframes bj-spin { to { transform: rotate(360deg); } }
@keyframes bj-turn { to { --bj-turn: 360deg; } }
@keyframes bj-in { 0% { transform: translate(calc(100% + 60px), -220px) rotate(14deg) scale(.6); } 65% { transform: translate(-22px, 10px) rotate(-3deg) scale(1.04); } 100% { transform: none; } }
@keyframes bj-float { 0%, 100% { transform: none; } 20% { transform: translateY(-12px) rotate(-.8deg); } 40% { transform: none; } 60% { transform: translateY(-12px) rotate(.8deg); } 78% { transform: none; } 82% { transform: rotate(-2.4deg) scale(1.03); } 86% { transform: rotate(2.4deg) scale(1.03); } 90% { transform: rotate(-1.6deg) scale(1.02); } 94% { transform: rotate(1deg); } }
@keyframes bj-glow { 0%, 100% { opacity: .5; transform: none; } 50% { opacity: .95; transform: scale(1.03); } }
@keyframes bj-hue { 0%, 100% { background: #0A7480; } 33% { background: #C2453A; } 66% { background: #6B46C1; } }
@keyframes bj-beat { 0%, 100% { transform: none; } 50% { transform: scale(1.12); } }
@keyframes bj-grow { from { opacity: 0; transform: scale(.5); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) {
  .bj-mini, .bj-float, .bj-float::after, .bj-large, .bj-colors, .bj-watch-icon { animation: none; }
  .bj-watch-icon { background: #0A7480; }
}
`;
