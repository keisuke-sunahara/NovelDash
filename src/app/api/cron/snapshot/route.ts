import { NextResponse } from "next/server";
import { snapshotAll } from "@/lib/snapshot";

export const runtime = "nodejs";
export const maxDuration = 60; // Vercel Hobbyプランの上限。Pro移行時は300に

/**
 * F2: 日次スナップショット（Vercel Cron: 毎日 21:00 UTC = 6:00 JST）
 * compliance.md: バッチは1日1回。失敗時の当日リトライはしない（翌日に委ねる）
 */
export async function GET(req: Request) {
  const auth = req.headers.get("authorization");
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const result = await snapshotAll();
    if (result.missing.length > 0) {
      console.warn("snapshot missing (deleted or search-excluded):", result.missing);
    }
    return NextResponse.json(result);
  } catch (e) {
    // 失敗してもリトライしない。表示は前回値のまま（フロントは fetched_at を明示している）
    console.error("daily snapshot failed:", e);
    return NextResponse.json({ error: "snapshot failed" }, { status: 500 });
  }
}
