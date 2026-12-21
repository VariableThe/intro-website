// User-supplied historical export rows only. Never feed Spotify API playback here.
export interface ExportActivity {
  firstDay: string;
  lastDay: string;
  streamRows: number;
  timedRows: number;
  listenedMs: number;
  daily: { date: string; count: number }[];
}

export function spotifyExportDate(value: unknown): Date | null {
  if (typeof value !== "string") return null;
  // Older account exports express endTime in UTC without a time-zone suffix.
  const iso = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(value) ? value.replace(" ", "T") + ":00Z" : value;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/.test(iso)) return null;
  const date = new Date(iso);
  return Number.isFinite(date.getTime()) ? date : null;
}

const dayInIndia = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit",
});

export function summarizeExportActivity(rows: { endTime?: unknown; msPlayed?: unknown }[]): ExportActivity | undefined {
  const days = new Map<string, number>();
  let streamRows = 0, timedRows = 0, listenedMs = 0;
  for (const row of rows) {
    const date = spotifyExportDate(row.endTime);
    if (!date) continue;
    const day = dayInIndia.format(date);
    days.set(day, (days.get(day) ?? 0) + 1);
    streamRows++;
    if (typeof row.msPlayed === "number" && Number.isFinite(row.msPlayed) && row.msPlayed >= 0) {
      listenedMs += row.msPlayed;
      timedRows++;
    }
  }
  const daily = Array.from(days, ([date, count]) => ({ date, count }))
    .sort((a, b) => a.date.localeCompare(b.date));
  return daily.length ? {
    firstDay: daily[0].date,
    lastDay: daily[daily.length - 1].date,
    streamRows, timedRows, listenedMs, daily,
  } : undefined;
}
