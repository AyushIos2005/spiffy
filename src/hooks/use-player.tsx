import { createContext, useContext, useEffect, useRef, useState, ReactNode } from "react";

export interface Song {
  id: string;
  title: string;
  artist: string;
  audio_url: string;
  cover_url: string | null;
  duration_seconds: number | null;
}

interface PlayerCtx {
  queue: Song[];
  current: Song | null;
  isPlaying: boolean;
  progress: number;
  duration: number;
  volume: number;
  playSong: (song: Song, queue?: Song[]) => void;
  togglePlay: () => void;
  next: () => void;
  prev: () => void;
  seek: (sec: number) => void;
  setVolume: (v: number) => void;
}

const Ctx = createContext<PlayerCtx | null>(null);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [queue, setQueue] = useState<Song[]>([]);
  const [index, setIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.8);

  const current = index >= 0 ? (queue[index] ?? null) : null;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const a = new Audio();
    a.volume = volume;
    audioRef.current = a;
    a.addEventListener("timeupdate", () => setProgress(a.currentTime));
    a.addEventListener("loadedmetadata", () => setDuration(a.duration || 0));
    a.addEventListener("ended", () => {
      setIndex((i) => (i + 1 < queue.length ? i + 1 : -1));
    });
    return () => {
      a.pause();
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const a = audioRef.current;
    if (!a || !current) return;
    a.src = current.audio_url;
    a.play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  }, [current?.id]);

  const playSong = (song: Song, q?: Song[]) => {
    const newQueue = q ?? [song];
    const idx = newQueue.findIndex((s) => s.id === song.id);
    setQueue(newQueue);
    setIndex(idx >= 0 ? idx : 0);
  };

  const togglePlay = () => {
    const a = audioRef.current;
    if (!a || !current) return;
    if (isPlaying) {
      a.pause();
      setIsPlaying(false);
    } else {
      a.play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    }
  };

  const next = () => setIndex((i) => (i + 1 < queue.length ? i + 1 : i));
  const prev = () => setIndex((i) => (i > 0 ? i - 1 : i));

  const seek = (sec: number) => {
    const a = audioRef.current;
    if (a) {
      a.currentTime = sec;
      setProgress(sec);
    }
  };

  const setVolume = (v: number) => {
    setVolumeState(v);
    if (audioRef.current) audioRef.current.volume = v;
  };

  return (
    <Ctx.Provider
      value={{
        queue,
        current,
        isPlaying,
        progress,
        duration,
        volume,
        playSong,
        togglePlay,
        next,
        prev,
        seek,
        setVolume,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export const usePlayer = () => {
  const c = useContext(Ctx);
  if (!c) throw new Error("usePlayer must be used inside PlayerProvider");
  return c;
};
