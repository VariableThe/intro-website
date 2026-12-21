export type SpotifyTrack = { title: string; artist: string; url: string };
export type SpotifyStatus =
  | { state: "playing" | "recent"; track: SpotifyTrack }
  | { state: "not-configured" | "unavailable" | "idle" };

const spotifyId = /^[A-Za-z0-9]{22}$/;

export function spotifyEmbed(input?: string) {
  if (!input) return null;
  try {
    const url = new URL(input);
    const match = url.pathname.match(/^\/(track|playlist)\/([A-Za-z0-9]{22})\/?$/);
    if (url.origin !== "https://open.spotify.com" || url.username || url.password || !match) return null;
    const [, kind, id] = match;
    return {
      src: `https://open.spotify.com/embed/${kind}/${id}`,
      href: `https://open.spotify.com/${kind}/${id}`,
      height: kind === "playlist" ? 352 : 152,
    };
  } catch {
    return null;
  }
}

export function spotifyPublicTrack(value: unknown): SpotifyTrack | null {
  if (!value || typeof value !== "object") return null;
  const t = value as Record<string, unknown>;
  if (t.type !== "track" || t.is_local === true || typeof t.id !== "string" || !spotifyId.test(t.id) ||
      typeof t.name !== "string" || !t.name.trim() || !Array.isArray(t.artists)) return null;
  const artist = t.artists.map(a => a && typeof a.name === "string" ? a.name.trim() : "")
    .filter(Boolean).join(", ").slice(0, 240);
  if (!artist) return null;
  return { title: t.name.trim().slice(0, 240), artist, url: `https://open.spotify.com/track/${t.id}` };
}
