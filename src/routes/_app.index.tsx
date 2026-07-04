import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { SongCard } from "@/components/SongCard";
import { useAuth } from "@/hooks/use-auth";
import { Music2 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_app/")({
  component: HomePage,
});

function HomePage() {
  const { user } = useAuth();
  const { data: songs = [], isLoading } = useQuery({
    queryKey: ["songs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("songs")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const featured = songs.slice(0, 6);
  const recent = songs.slice(0, 12);

  return (
    <div className="px-6 md:px-10 py-8 max-w-7xl mx-auto">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-sunset p-8 md:p-12 mb-10 shadow-card">
        <div className="relative z-10 max-w-xl text-white">
          <p className="text-sm font-medium opacity-90 mb-2">Welcome back</p>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-3">
            Your music, your vibe.
          </h1>
          <p className="opacity-90 mb-6">
            Stream what you've uploaded, build playlists, and discover what's new in your library.
          </p>
          <Link to="/upload">
            <Button size="lg" className="bg-white text-foreground hover:bg-white/90 shadow-soft">
              Upload a song
            </Button>
          </Link>
        </div>
        <div className="absolute -right-20 -bottom-20 w-80 h-80 rounded-full bg-white/10 blur-2xl" />
      </div>

      {isLoading ? (
        <div className="text-muted-foreground">Loading…</div>
      ) : songs.length === 0 ? (
        <EmptyLibrary />
      ) : (
        <>
          <Section title="Featured" subtitle="Fresh from your library">
            <Grid songs={featured} queue={songs} />
          </Section>

          <Section title="Recently added" subtitle="Your latest uploads">
            <Grid songs={recent} queue={songs} />
          </Section>
        </>
      )}
    </div>
  );
}

function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-10">
      <div className="flex items-end justify-between mb-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

function Grid({ songs, queue }: { songs: any[]; queue: any[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-5">
      {songs.map((s) => (
        <SongCard key={s.id} song={s} queue={queue} />
      ))}
    </div>
  );
}

function EmptyLibrary() {
  return (
    <div className="rounded-2xl border-2 border-dashed p-12 text-center">
      <div className="mx-auto h-16 w-16 rounded-2xl bg-gradient-brand flex items-center justify-center shadow-glow mb-4">
        <Music2 className="h-8 w-8 text-white" />
      </div>
      <h3 className="text-xl font-semibold mb-1">Your library is empty</h3>
      <p className="text-muted-foreground mb-5">Upload your first song to start streaming.</p>
      <Link to="/upload">
        <Button className="bg-gradient-brand text-white shadow-glow">Upload a song</Button>
      </Link>
    </div>
  );
}
