import { Play, Music2 } from "lucide-react";
import { Song, usePlayer } from "@/hooks/use-player";

const gradients = [
  "bg-gradient-brand",
  "bg-gradient-warm",
  "bg-gradient-cool",
  "bg-gradient-sunset",
  "bg-gradient-mint",
  "bg-gradient-aurora",
];

export function SongCard({ song, queue }: { song: Song; queue: Song[] }) {
  const { playSong } = usePlayer();
  const grad =
    gradients[Math.abs(song.id.charCodeAt(0) + song.id.charCodeAt(1)) % gradients.length];

  return (
    <button onClick={() => playSong(song, queue)} className="group text-left w-full">
      <div className="relative aspect-square rounded-2xl overflow-hidden shadow-soft group-hover:shadow-card transition-shadow">
        {song.cover_url ? (
          <img src={song.cover_url} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className={`w-full h-full ${grad} flex items-center justify-center`}>
            <Music2 className="h-10 w-10 text-white/80" />
          </div>
        )}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-end justify-end p-3">
          <div className="opacity-0 group-hover:opacity-100 transition-opacity h-11 w-11 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-glow">
            <Play className="h-5 w-5 ml-0.5" />
          </div>
        </div>
      </div>
      <div className="mt-3 px-1">
        <div className="font-semibold text-sm truncate">{song.title}</div>
        <div className="text-xs text-muted-foreground truncate">{song.artist}</div>
      </div>
    </button>
  );
}
