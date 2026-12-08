import { unstable_cache } from "next/cache";
import { spotifyPublicTrack, type SpotifyStatus } from "@/lib/music/spotifyPublic";

const getPlayback = unstable_cache(async (): Promise<SpotifyStatus> => {
  const { SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN, SPOTIFY_PUBLISH_PLAYBACK } = process.env;
  if (SPOTIFY_PUBLISH_PLAYBACK !== "true" || !SPOTIFY_CLIENT_ID || !SPOTIFY_CLIENT_SECRET || !SPOTIFY_REFRESH_TOKEN) {
    return { state: "not-configured" };
  }

  try {
    const tokenRes = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        authorization: "Basic " + Buffer.from(SPOTIFY_CLIENT_ID + ":" + SPOTIFY_CLIENT_SECRET).toString("base64"),
        "content-type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: SPOTIFY_REFRESH_TOKEN }),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!tokenRes.ok) return { state: "unavailable" };
    const { access_token: accessToken } = await tokenRes.json();
    if (typeof accessToken !== "string" || !accessToken) return { state: "unavailable" };
    const options = {
      headers: { authorization: "Bearer " + accessToken },
      cache: "no-store" as const,
    };
    const current = await fetch("https://api.spotify.com/v1/me/player/currently-playing", {
      ...options, signal: AbortSignal.timeout(5000),
    });
    if (current.status === 200) {
      const data = await current.json();
      const track = spotifyPublicTrack(data.item);
      if (data.is_playing === true && track) return { state: "playing", track };
    } else if (current.status !== 204) {
      return { state: "unavailable" };
    }
    const recent = await fetch("https://api.spotify.com/v1/me/player/recently-played?limit=1", {
      ...options, signal: AbortSignal.timeout(5000),
    });
    if (!recent.ok) return { state: "unavailable" };
    const data = await recent.json();
    const track = spotifyPublicTrack(data.items?.[0]?.track);
    return track ? { state: "recent", track } : { state: "idle" };
  } catch {
    return { state: "unavailable" };
  }
}, ["portfolio-spotify-playback-v1"], { revalidate: 60 });

export const dynamic = "force-dynamic";

export async function GET() {
  // Cached server-side only. Disabling publication must stop new responses
  // immediately, even if the server still has a previous cache entry.
  const status = process.env.SPOTIFY_PUBLISH_PLAYBACK === "true"
    ? await getPlayback()
    : { state: "not-configured" };
  return Response.json(status, { headers: { "Cache-Control": "no-store" } });
}
