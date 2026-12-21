import test from "node:test";
import assert from "node:assert/strict";
import { spotifyExportDate, summarizeExportActivity } from "../src/lib/music/exportActivity.ts";

test("daily stream events survive repeated tracks; partial durations and India dates are used", () => {
  const song = { trackName: "Same song", artistName: "Artist" };
  const result = summarizeExportActivity([
    { ...song, endTime: "2026-12-01 18:29", msPlayed: 85000 },
    { ...song, endTime: "2026-12-01T18:30:00Z", msPlayed: 6000 },
    { ...song, endTime: "2026-12-02T06:00:00+05:30" },
  ]);
  assert.deepEqual(result, {
    firstDay: "2026-12-01", lastDay: "2026-12-02", streamRows: 3, timedRows: 2, listenedMs: 91000,
    daily: [{ date: "2026-12-01", count: 1 }, { date: "2026-12-02", count: 2 }],
  });
});

test("without a valid UTC or offset-bearing timestamp no dates are invented", () => {
  assert.equal(spotifyExportDate("2026-12-01T18:30:00"), null);
  assert.equal(summarizeExportActivity([{ endTime: "unknown", msPlayed: 100 }]), undefined);
});
