import { Pause, Play, SkipBack, SkipForward, Volume2, Music2 } from "lucide-react";
import { usePlayer } from "@/hooks/use-player";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";

function fmt(sec: number) {
  if (!isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function PlayerBar() {
  const {
    current,
    isPlaying,
    togglePlay,
    next,
    prev,
    progress,
    duration,
    seek,
    volume,
    setVolume,
  } = usePlayer();

  return (
    <div className="border-t bg-card/95 backdrop-blur shadow-card">
      <div className="px-4 py-3 flex items-center gap-4">
        {/* Now playing */}
        <div className="flex items-center gap-3 w-[200px] md:w-[280px] min-w-0">
          <div className="h-12 w-12 rounded-lg overflow-hidden bg-muted flex-shrink-0 flex items-center justify-center">
            {current?.cover_url ? (
              <img src={current.cover_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-brand flex items-center justify-center">
                <Music2 className="h-5 w-5 text-white/90" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <div className="font-medium text-sm truncate">
              {current?.title ?? "Nothing playing"}
            </div>
            <div className="text-xs text-muted-foreground truncate">{current?.artist ?? "—"}</div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex-1 flex flex-col items-center gap-1">
          <div className="flex items-center gap-2">
            <Button size="icon" variant="ghost" onClick={prev} disabled={!current}>
              <SkipBack className="h-4 w-4" />
            </Button>
            <Button
              size="icon"
              onClick={togglePlay}
              disabled={!current}
              className="h-10 w-10 rounded-full bg-foreground text-background hover:bg-foreground/90"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
            </Button>
            <Button size="icon" variant="ghost" onClick={next} disabled={!current}>
              <SkipForward className="h-4 w-4" />
            </Button>
          </div>
          <div className="w-full max-w-xl flex items-center gap-2">
            <span className="text-[11px] text-muted-foreground tabular-nums w-10 text-right">
              {fmt(progress)}
            </span>
            <Slider
              value={[progress]}
              max={duration || 1}
              step={0.5}
              onValueChange={(v) => seek(v[0])}
              disabled={!current}
              className="flex-1"
            />
            <span className="text-[11px] text-muted-foreground tabular-nums w-10">
              {fmt(duration)}
            </span>
          </div>
        </div>

        {/* Volume */}
        <div className="hidden md:flex items-center gap-2 w-[160px]">
          <Volume2 className="h-4 w-4 text-muted-foreground" />
          <Slider
            value={[volume * 100]}
            max={100}
            step={1}
            onValueChange={(v) => setVolume(v[0] / 100)}
          />
        </div>
      </div>
    </div>
  );
}
