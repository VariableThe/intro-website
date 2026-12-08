"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { MusicApiResponse, NormalizedAlbum, NormalizedArtist } from "@/lib/music/types";

// ─── Lazy-import all dashboard components ─────────────────────────────────────
// This keeps the initial bundle small and lets each section load independently.

import { SpotifyPanel } from "./SpotifyPanel";
import { useMusicRefresh } from "./useMusicRefresh";
import { TodaysPick } from "./TodaysPick";
import { MusicStats } from "./MusicStats";
import { OnRepeat } from "./OnRepeat";
import { HighestRatedAlbums } from "./HighestRatedAlbums";
import { MostLovedAlbums } from "./MostLovedAlbums";
import { RecentlyAdded } from "./RecentlyAdded";
import { AlbumWall } from "./AlbumWall";
import { HiddenGems } from "./HiddenGems";
import { MostSkipped } from "./MostSkipped";
import { OldestNewest } from "./OldestNewest";
import { GenreMap } from "./GenreMap";
import { ListeningTimeline } from "./ListeningTimeline";
import { AlbumModal } from "./AlbumModal";
import { ArtistModal } from "./ArtistModal";

interface Props {
  response: MusicApiResponse | null;
  spotifyPlaylist?: string;
  spotifyLive: boolean;
}

function Section({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.2 }}
      className={`mb-16 md:mb-24 ${className}`}
    >
      {children}
    </motion.section>
  );
}

const isMusicData = (value: MusicApiResponse) => Boolean(value?.data?.stats && value.providers?.length);

export function MusicDashboard({ response: initialResponse, spotifyPlaylist, spotifyLive }: Props) {
  const refreshed = useMusicRefresh<MusicApiResponse>("/api/music", 20 * 60_000, true, isMusicData);
  const response = refreshed ?? initialResponse;
  const [selectedAlbum, setSelectedAlbum] = useState<NormalizedAlbum | null>(null);
  const [selectedArtist, setSelectedArtist] = useState<NormalizedArtist | null>(null);

  if (!response || !response.data || !response.providers.length) {
    return (
      <main className="max-w-7xl mx-auto min-h-screen px-6 md:px-12 pt-24">
        <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-6">Music</h1>
        <SpotifyPanel playlist={spotifyPlaylist} live={spotifyLive} />
        <p className="text-sm text-muted-foreground">No listening snapshot is available.</p>
      </main>
    );
  }

  const { data, providers } = response;

  const hasApple = providers.includes("appleXml");

  return (
    <>
      {/* ── Page header ── */}
      <div className="max-w-7xl mx-auto px-6 md:px-12 pt-24 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-3">
            Music
          </h1>
          <p className="text-foreground/50 text-base">
            What I&apos;ve been listening to, loving, and repeating.
          </p>
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 pb-24">

        <SpotifyPanel playlist={spotifyPlaylist} live={spotifyLive} />

        {/* ── Stats bar ── */}
        <Section>
          <MusicStats stats={data.stats} providers={providers} />
        </Section>

        {/* ── Today's Pick (hero) ── */}
        {data.todaysPick && (
          <Section>
            <TodaysPick album={data.todaysPick} onAlbumClick={setSelectedAlbum} />
          </Section>
        )}

        {/* ── On Repeat ── */}
        {hasApple && (data.onRepeatAllTime?.length > 0 || data.onRepeat.length > 0) && (
          <Section>
            <OnRepeat
              allTimeTracks={data.onRepeatAllTime ?? data.onRepeat}
              recentTracks={data.onRepeatRecent ?? data.onRepeat}
            />
          </Section>
        )}

        {/* ── Highest Rated Albums ── */}
        {hasApple && data.highestRatedAlbums.length > 0 && (
          <Section>
            <HighestRatedAlbums albums={data.highestRatedAlbums} onAlbumClick={setSelectedAlbum} />
          </Section>
        )}

        {/* ── Most Loved Albums ── */}
        {hasApple && data.mostLovedAlbums.length > 0 && (
          <Section>
            <MostLovedAlbums albums={data.mostLovedAlbums} onAlbumClick={setSelectedAlbum} />
          </Section>
        )}

        {/* ── Hidden Gems ── */}
        {hasApple && data.hiddenGems.length > 0 && (
          <Section>
            <HiddenGems albums={data.hiddenGems} onAlbumClick={setSelectedAlbum} />
          </Section>
        )}

        {/* ── Recently Added ── */}
        {hasApple && data.recentlyAdded.length > 0 && (
          <Section>
            <RecentlyAdded albums={data.recentlyAdded} onAlbumClick={setSelectedAlbum} />
          </Section>
        )}

        {/* ── Oldest / Newest ── */}
        {hasApple && (data.oldestAlbum || data.newestAlbum) && (
          <Section>
            <OldestNewest
              oldest={data.oldestAlbum}
              newest={data.newestAlbum}
              onAlbumClick={setSelectedAlbum}
            />
          </Section>
        )}

        {/* ── Genre Map + Listening Timeline (two col) ── */}
        {(hasApple || data.exportActivity) && (
          <Section className="grid lg:grid-cols-2 gap-8 lg:gap-12">
            {hasApple && data.genreDistribution.length > 0 && (
              <GenreMap distribution={data.genreDistribution} />
            )}
            {data.exportActivity && data.listeningHeatmap.length > 0 && (
              <ListeningTimeline heatmap={data.listeningHeatmap} coverage={data.exportActivity} />
            )}
          </Section>
        )}

        {/* ── Most Skipped ── */}
        {hasApple && data.mostSkipped.length > 0 && (
          <Section>
            <MostSkipped tracks={data.mostSkipped} />
          </Section>
        )}

        {/* ── Album Wall ── */}
        {hasApple && data.allAlbums.length > 0 && (
          <Section>
            <AlbumWall albums={data.allAlbums} onAlbumClick={setSelectedAlbum} />
          </Section>
        )}

        {/* ── Footer ── */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center text-foreground/20 font-mono text-xs pt-8 border-t border-border"
        >
          Listening stats use library exports. This page checks for updated data every 20 minutes.
        </motion.p>
      </div>

      {/* ── Modals ── */}
      <AlbumModal
        album={selectedAlbum}
        onClose={() => setSelectedAlbum(null)}
      />
      <ArtistModal
        artist={selectedArtist}
        allTracks={data.allAlbums.flatMap((a) => a.tracks ?? [])}
        onClose={() => setSelectedArtist(null)}
      />
    </>
  );
}
