import test from "node:test";
import assert from "node:assert/strict";
import { parseAppleLibraryXml } from "../src/lib/music/xmlParser.ts";

// A synthetic export in the form Music.app writes it: booleans are self-closing
// tags, and text holds character references (&#38;) as well as named entities.
const library = parseAppleLibraryXml(`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Tracks</key>
  <dict>
    <key>1</key>
    <dict>
      <key>Track ID</key><integer>1</integer>
      <key>Name</key><string>Salt &#38; Pepper</string>
      <key>Loved</key><true/>
      <key>Album Loved</key><true/>
      <key>Explicit</key><true/>
      <key>Compilation</key><false/>
      <key>Artist</key><string>Alpha &#x26; Omega</string>
      <key>Album</key><string>Fish &amp; Chips</string>
      <key>Genre</key><string>R&#38;B/Soul</string>
      <key>Composer</key><string>&lt;Unknown&gt; &quot;Q&quot; &apos;A&apos; &#62;</string>
      <key>Comments</key><string>written as &amp;#38;</string>
    </dict>
    <key>2</key>
    <dict>
      <key>Track ID</key><integer>2</integer>
      <key>Name</key><string>An Episode</string>
      <key>Podcast</key><true/>
    </dict>
    <key>3</key>
    <dict>
      <key>Track ID</key><integer>3</integer>
      <key>Na&#x6D;e</key><string>Escaped Key</string>
    </dict>
  </dict>
  <key>Playlists</key>
  <array>
    <dict>
      <key>Name</key><string>Rock &#38; Roll</string>
      <key>Master</key><true/>
      <key>Playlist Items</key>
      <array>
        <dict><key>Track ID</key><integer>1</integer></dict>
        <dict><key>Track ID</key><integer>3</integer></dict>
      </array>
    </dict>
  </array>
</dict>
</plist>`);

const track = (id) => library.tracks.find((t) => t.trackId === id);

test("self-closing booleans are read, so podcast entries are skipped", () => {
  const { loved, albumLoved, explicit, compilation } = track(1);
  assert.deepEqual({ loved, albumLoved, explicit, compilation }, { loved: true, albumLoved: true, explicit: true, compilation: false });
  assert.equal(track(2), undefined);
  assert.equal(library.playlists[0].master, true);
});

test("character references and named entities are decoded once, in strings and keys", () => {
  const { name, artist, album, genre, composer, comments } = track(1);
  assert.deepEqual(
    { name, artist, album, genre, composer, comments },
    { name: "Salt & Pepper", artist: "Alpha & Omega", album: "Fish & Chips", genre: "R&B/Soul", composer: `<Unknown> "Q" 'A' >`, comments: "written as &#38;" },
  );
  assert.equal(track(3)?.name, "Escaped Key");
  assert.equal(library.playlists[0].name, "Rock & Roll");
  assert.deepEqual(library.playlists[0].trackIds, [1, 3]);
});
