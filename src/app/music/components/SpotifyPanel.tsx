"use client";

import { spotifyEmbed, type SpotifyStatus } from "@/lib/music/spotifyPublic";
import { useMusicRefresh } from "./useMusicRefresh";

const isStatus = (value: SpotifyStatus) => value && typeof value.state === "string";

export function SpotifyPanel({ playlist, live }: { playlist?: string; live: boolean }) {
  const embed = spotifyEmbed(playlist);
  const status = useMusicRefresh<SpotifyStatus>("/api/music/spotify", 60_000, live, isStatus);
  if (!embed && !live) return null;

  return (
    <section aria-label="Spotify" className="mb-16 md:mb-24 border border-border bg-card p-5 md:p-7">
      <h2 className="text-xs font-mono uppercase tracking-widest text-foreground/60">Spotify</h2>
      {live && (
        <div className="mt-3" aria-live="polite">
          {status?.state === "playing" || status?.state === "recent" ? (
            <a href={status.track.url} className="inline-block text-sm hover:underline" target="_blank" rel="noopener noreferrer">
              <span className="block text-xs text-muted-foreground mb-1">
                {status.state === "playing" ? "Now playing" : "Last played"} on Spotify
              </span>
              {status.track.title} · {status.track.artist}
            </a>
          ) : (
            <p className="text-sm text-muted-foreground">
              {status?.state === "idle" ? "Nothing playing right now." : !status ? "Checking playback…" : "Live playback is unavailable."}
            </p>
          )}
        </div>
      )}
      {embed && (
        <div className="mt-4">
          <iframe title="On repeat on Spotify" src={embed.src} width="100%" height={embed.height}
            className="block rounded-lg border-0" loading="lazy"
            allow="encrypted-media; fullscreen; picture-in-picture" />
          <a href={embed.href} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs text-muted-foreground hover:underline">
            Open in Spotify
          </a>
        </div>
      )}
    </section>
  );
}
