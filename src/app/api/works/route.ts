import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { MAX_WORKS_PER_USER } from "@/lib/config";
import { fetchNovelStats, normalizeNcode } from "@/lib/novel-api";
import { saveSnapshot } from "@/lib/snapshot";

export const runtime = "nodejs";

/** F1: 既存ユーザーへの作品追加（上限3作品） */
export async function POST(req: Request) {
  let body: { userId?: string; ncode?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid request" }, { status: 400 });
  }

  const userId = body.userId ?? "";
  const ncode = normalizeNcode(body.ncode ?? "");
  if (!ncode) {
    return NextResponse.json(
      { error: "Nコードの形式が正しくありません（例: N1234AB）" },
      { status: 400 }
    );
  }

  const users = (await sql`SELECT id FROM users WHERE id = ${userId}`) as { id: string }[];
  if (users.length === 0) {
    return NextResponse.json({ error: "ページが見つかりません" }, { status: 404 });
  }

  const cnt = (await sql`
    SELECT count(*)::int AS n FROM users_works WHERE user_id = ${userId}
  `) as { n: number }[];
  if (cnt[0].n >= MAX_WORKS_PER_USER) {
    return NextResponse.json(
      { error: `追跡できるのは${MAX_WORKS_PER_USER}作品までです` },
      { status: 400 }
    );
  }

  let statsList;
  try {
    statsList = await fetchNovelStats([ncode]);
  } catch (e) {
    console.error("API fetch failed:", e);
    return NextResponse.json(
      { error: "作品情報の取得に失敗しました。時間をおいて再度お試しください" },
      { status: 502 }
    );
  }

  const stats = statsList.find((s) => s.ncode.toUpperCase() === ncode);
  if (!stats) {
    return NextResponse.json(
      { error: "作品が見つかりません（検索除外設定の作品は登録できません）" },
      { status: 404 }
    );
  }

  const workRows = (await sql`
    INSERT INTO works (ncode, title, genre, general_all_no)
    VALUES (${ncode}, ${stats.title}, ${stats.genre}, ${stats.general_all_no})
    ON CONFLICT (ncode) DO UPDATE SET title = EXCLUDED.title
    RETURNING id
  `) as { id: number }[];
  const workId = workRows[0].id;

  await sql`
    INSERT INTO users_works (user_id, work_id) VALUES (${userId}, ${workId})
    ON CONFLICT DO NOTHING
  `;
  await saveSnapshot(workId, stats);

  return NextResponse.json({ ok: true });
}
