import { Link, Outlet, useRouter } from "@tanstack/react-router";
import { Home, Library, Upload, ListMusic, LogOut, Music2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { PlayerBar } from "@/components/PlayerBar";
import { Button } from "@/components/ui/button";

const nav = [
  { to: "/", label: "Listen Now", icon: Home },
  { to: "/library", label: "Library", icon: Library },
  { to: "/playlists", label: "Playlists", icon: ListMusic },
  { to: "/upload", label: "Upload", icon: Upload },
];

export function AppShell() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="hidden md:flex w-64 flex-col border-r bg-sidebar">
          <div className="p-6 flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-gradient-brand flex items-center justify-center shadow-glow">
              <Music2 className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight">Sonic</span>
          </div>
          <nav className="flex-1 px-3 space-y-1">
            {nav.map((n) => {
              const Icon = n.icon;
              const active = router.state.location.pathname === n.to;
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/60"
                  }`}
                >
                  <Icon className="h-[18px] w-[18px]" />
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <div className="p-3 border-t">
            <div className="flex items-center justify-between px-2 py-2">
              <div className="text-xs text-muted-foreground truncate">{user?.email}</div>
              <Button size="icon" variant="ghost" onClick={signOut} title="Sign out">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* Player bar */}
      <PlayerBar />

      {/* Mobile bottom nav */}
      <nav className="md:hidden flex border-t bg-sidebar">
        {nav.map((n) => {
          const Icon = n.icon;
          const active = router.state.location.pathname === n.to;
          return (
            <Link
              key={n.to}
              to={n.to}
              className={`flex-1 flex flex-col items-center py-2 text-xs ${active ? "text-primary" : "text-muted-foreground"}`}
            >
              <Icon className="h-5 w-5 mb-0.5" />
              {n.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
