// ─── GET /api/music ───────────────────────────────────────────────────────────
// Aggregates music data from all providers, caches for 20 minutes.

import { NextResponse } from "next/server";
import { aggregateMusicData } from "@/lib/music/aggregator";

// Recompute on CDN cache misses so new snapshots are picked up.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { data, providers } = await aggregateMusicData();

    if (!providers.length) return NextResponse.json({ error: "No listening snapshot" }, { status: 503 });

    return NextResponse.json(
      {
        data,
        cachedAt: new Date().toISOString(),
        providers,
      },
      {
        headers: {
          "Cache-Control": "public, max-age=0, s-maxage=1200, stale-while-revalidate=120",
        },
      }
    );
  } catch (error) {
    console.error("[/api/music] Aggregation failed:", error);
    return NextResponse.json(
      { error: "Failed to aggregate music data" },
      { status: 500 }
    );
  }
}
