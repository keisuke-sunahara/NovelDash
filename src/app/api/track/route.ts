import { NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { sql } from "@/lib/db";
import { fetchNovelStats, normalizeNcode } from "@/lib/novel-api";
import { saveSnapshot } from "@/lib/snapshot";

export const runtime = "nodejs";

/** F1: 作品登録（新規ユーザー作成 + 追跡開始 + 初回スナップショット） */
export async function POST(req: Request) {
  let body: { ncode?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid request" }, { status: 400 });
  }

  const ncode = normalizeNcode(body.ncode ?? "");
  if (!ncode) {
    return NextResponse.json(
      { error: "Nコードの形式が正しくありません（例: N1234AB）" },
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

  const userId = nanoid(21);
  await sql`INSERT INTO users (id) VALUES (${userId})`;

  const workRows = (await sql`
    INSERT INTO works (ncode, title, genre, general_all_no)
    VALUES (${ncode}, ${stats.title}, ${stats.genre}, ${stats.general_all_no})
    ON CONFLICT (ncode) DO UPDATE SET title = EXCLUDED.title
    RETURNING id
  `) as { id: number }[];
  const workId = workRows[0].id;

  await sql`INSERT INTO users_works (user_id, work_id) VALUES (${userId}, ${workId})`;
  await saveSnapshot(workId, stats);

  return NextResponse.json({ userId });
}
