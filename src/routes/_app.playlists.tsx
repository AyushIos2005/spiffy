import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ListMusic, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/playlists")({
  head: () => ({
    meta: [
      { title: "Playlists — Sonic" },
      { name: "description", content: "Your music playlists on Sonic." },
    ],
  }),
  component: PlaylistsPage,
});

function PlaylistsPage() {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const { data: playlists = [], refetch } = useQuery({
    queryKey: ["playlists", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("playlists")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !name.trim()) return;
    const { error } = await supabase
      .from("playlists")
      .insert({ name: name.trim(), user_id: user.id });
    if (error) toast.error(error.message);
    else {
      setName("");
      toast.success("Playlist created");
      refetch();
    }
  };

  const remove = async (id: string) => {
    const { error } = await supabase.from("playlists").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Playlist deleted");
      refetch();
    }
  };

  return (
    <div className="px-6 md:px-10 py-8 max-w-5xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Playlists</h1>
        <p className="text-muted-foreground mt-1">Organize your favorites.</p>
      </header>

      <form onSubmit={create} className="flex gap-2 mb-8">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New playlist name"
          maxLength={80}
        />
        <Button type="submit" className="bg-gradient-brand text-white shadow-glow">
          <Plus className="h-4 w-4 mr-1" /> Create
        </Button>
      </form>

      {playlists.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          No playlists yet. Create your first one above.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {playlists.map((p, i) => {
            const grads = [
              "bg-gradient-brand",
              "bg-gradient-warm",
              "bg-gradient-cool",
              "bg-gradient-aurora",
              "bg-gradient-sunset",
              "bg-gradient-mint",
            ];
            const g = grads[i % grads.length];
            return (
              <div
                key={p.id}
                className="group bg-card rounded-2xl border shadow-soft overflow-hidden hover:shadow-card transition-shadow"
              >
                <div className={`aspect-[2/1] ${g} flex items-center justify-center`}>
                  <ListMusic className="h-12 w-12 text-white/90" />
                </div>
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold truncate">{p.name}</div>
                    <div className="text-xs text-muted-foreground">Playlist</div>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => remove(p.id)}
                    className="opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
