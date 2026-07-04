import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UploadCloud, Music2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_app/upload")({
  head: () => ({
    meta: [
      { title: "Upload — Sonic" },
      { name: "description", content: "Upload a new song to your Sonic library." },
    ],
  }),
  component: UploadPage,
});

function getDuration(file: File): Promise<number> {
  return new Promise((resolve) => {
    const audio = document.createElement("audio");
    audio.preload = "metadata";
    audio.onloadedmetadata = () => resolve(Math.round(audio.duration));
    audio.onerror = () => resolve(0);
    audio.src = URL.createObjectURL(file);
  });
}

function UploadPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [audio, setAudio] = useState<File | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !audio) return;
    setBusy(true);
    try {
      // Upload audio
      const audioPath = `${user.id}/${Date.now()}-${audio.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const { error: aErr } = await supabase.storage
        .from("songs")
        .upload(audioPath, audio, { contentType: audio.type });
      if (aErr) throw aErr;
      const { data: aUrl } = supabase.storage.from("songs").getPublicUrl(audioPath);

      // Optional cover
      let coverUrl: string | null = null;
      if (cover) {
        const coverPath = `${user.id}/${Date.now()}-${cover.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
        const { error: cErr } = await supabase.storage
          .from("covers")
          .upload(coverPath, cover, { contentType: cover.type });
        if (cErr) throw cErr;
        coverUrl = supabase.storage.from("covers").getPublicUrl(coverPath).data.publicUrl;
      }

      const duration = await getDuration(audio);

      const { error: insErr } = await supabase.from("songs").insert({
        title,
        artist,
        audio_url: aUrl.publicUrl,
        cover_url: coverUrl,
        duration_seconds: duration,
        uploaded_by: user.id,
      });
      if (insErr) throw insErr;

      toast.success("Song uploaded!");
      navigate({ to: "/library" });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="px-6 md:px-10 py-8 max-w-2xl mx-auto">
      <header className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Upload a song</h1>
        <p className="text-muted-foreground mt-1">Add an audio file to your library.</p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 bg-card rounded-2xl border shadow-soft p-6"
      >
        <div className="space-y-1.5">
          <Label htmlFor="title">Title</Label>
          <Input
            id="title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="artist">Artist</Label>
          <Input
            id="artist"
            required
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
            maxLength={120}
          />
        </div>

        <div className="space-y-1.5">
          <Label>Audio file</Label>
          <label className="flex items-center gap-3 px-4 py-4 rounded-xl border-2 border-dashed cursor-pointer hover:bg-muted/40 transition-colors">
            <UploadCloud className="h-6 w-6 text-primary" />
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm truncate">
                {audio?.name ?? "Choose an MP3, WAV, or M4A file"}
              </div>
              <div className="text-xs text-muted-foreground">Max 50MB recommended</div>
            </div>
            <input
              type="file"
              accept="audio/*"
              required
              className="hidden"
              onChange={(e) => setAudio(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>

        <div className="space-y-1.5">
          <Label>Cover image (optional)</Label>
          <label className="flex items-center gap-3 px-4 py-4 rounded-xl border-2 border-dashed cursor-pointer hover:bg-muted/40 transition-colors">
            <Music2 className="h-6 w-6 text-primary" />
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm truncate">
                {cover?.name ?? "Choose a JPG or PNG"}
              </div>
              <div className="text-xs text-muted-foreground">Square image works best</div>
            </div>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setCover(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>

        <Button
          type="submit"
          disabled={busy || !audio}
          className="w-full bg-gradient-brand text-white shadow-glow"
        >
          {busy ? "Uploading…" : "Upload song"}
        </Button>
      </form>
    </div>
  );
}
