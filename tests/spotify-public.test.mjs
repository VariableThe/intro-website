import test from "node:test";
import assert from "node:assert/strict";
import { spotifyEmbed, spotifyPublicTrack } from "../src/lib/music/spotifyPublic.ts";

const id = "0123456789AbCdEfGhJkLm";

test("playlist and track embeds use canonical addresses without tracking tokens", () => {
  assert.deepEqual(spotifyEmbed(`https://open.spotify.com/playlist/${id}?si=remove`), {
    src: `https://open.spotify.com/embed/playlist/${id}`,
    href: `https://open.spotify.com/playlist/${id}`,
    height: 352,
  });
  assert.equal(spotifyEmbed(`https://open.spotify.com/track/${id}`)?.height, 152);
});

test("embed rejects non-Spotify origins, unsafe addresses, and non-track/playlist paths", () => {
  for (const url of [`https://open.spotify.com.evil.example/playlist/${id}`, `http://open.spotify.com/track/${id}`,
      `https://user:pass@open.spotify.com/track/${id}`, "javascript:alert(1)", `https://open.spotify.com/album/${id}`,
      "https://open.spotify.com/track/abc", undefined]) assert.equal(spotifyEmbed(url), null);
});

test("public metadata contains only title, artist and canonical track URL", () => {
  assert.deepEqual(spotifyPublicTrack({ type: "track", id, name: " Track ", artists: [{ name: "Artist" }],
    progress_ms: 200, album: { images: [{ url: "internal" }] }, device: { id: "internal" },
    external_urls: { spotify: "https://evil.example" } }), {
    title: "Track", artist: "Artist", url: `https://open.spotify.com/track/${id}`,
  });
});

test("private files, non-music and malformed tracks are ignored", () => {
  const track = { type: "track", id, name: "Track", artists: [null, { name: "Artist" }] };
  assert.equal(spotifyPublicTrack({ ...track, is_local: true }), null);
  assert.equal(spotifyPublicTrack({ ...track, type: "episode" }), null);
  assert.equal(spotifyPublicTrack({ ...track, id: "invalid" }), null);
  assert.equal(spotifyPublicTrack({ ...track, artists: [] }), null);
  assert.equal(spotifyPublicTrack(track)?.artist, "Artist");
});
