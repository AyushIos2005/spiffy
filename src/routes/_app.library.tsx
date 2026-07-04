import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Play, Music2, Trash2 } from "lucide-react";
import { usePlayer, Song } from "@/hooks/use-player";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/library")({
  head: () => ({
    meta: [
      { title: "Library — Sonic" },
      { name: "description", content: "All songs in your Sonic library." },
    ],
  }),
  component: LibraryPage,
});

function fmt(sec: number | null) {
  if (!sec) return "—";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function LibraryPage() {
  const { user } = useAuth();
  const { playSong } = usePlayer();
  const {
    data: songs = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["songs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("songs")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Song[] & { uploaded_by: string }[];
    },
  });

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("songs").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Song removed");
      refetch();
    }
  };

  return (
    <div className="px-6 md:px-10 py-8 max-w-6xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Library</h1>
        <p className="text-muted-foreground mt-1">
          {songs.length} song{songs.length === 1 ? "" : "s"}
        </p>
      </header>

      {isLoading ? (
        <div className="text-muted-foreground">Loading…</div>
      ) : songs.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">No songs yet.</div>
      ) : (
        <div className="bg-card rounded-2xl shadow-soft border overflow-hidden">
          <div className="grid grid-cols-[auto_1fr_auto_auto] md:grid-cols-[auto_1fr_1fr_auto_auto] gap-4 px-4 py-3 border-b text-xs uppercase tracking-wider text-muted-foreground font-medium">
            <span className="w-10">#</span>
            <span>Title</span>
            <span className="hidden md:block">Artist</span>
            <span>Time</span>
            <span className="w-8"></span>
          </div>
          {songs.map((song: any, i: number) => (
            <div
              key={song.id}
              className="grid grid-cols-[auto_1fr_auto_auto] md:grid-cols-[auto_1fr_1fr_auto_auto] gap-4 px-4 py-3 items-center hover:bg-muted/40 group transition-colors"
            >
              <button
                onClick={() => playSong(song, songs)}
                className="w-10 h-10 rounded-lg overflow-hidden flex items-center justify-center bg-muted relative"
              >
                {song.cover_url ? (
                  <img src={song.cover_url} className="w-full h-full object-cover" />
                ) : (
                  <Music2 className="h-4 w-4 text-muted-foreground" />
                )}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                  <Play className="h-4 w-4 text-white ml-0.5" />
                </div>
              </button>
              <div className="min-w-0">
                <div className="font-medium truncate">{song.title}</div>
                <div className="text-xs text-muted-foreground md:hidden truncate">
                  {song.artist}
                </div>
              </div>
              <div className="hidden md:block text-sm text-muted-foreground truncate">
                {song.artist}
              </div>
              <div className="text-sm text-muted-foreground tabular-nums">
                {fmt(song.duration_seconds)}
              </div>
              {song.uploaded_by === user?.id ? (
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => handleDelete(song.id)}
                  className="opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              ) : (
                <div className="w-8" />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
