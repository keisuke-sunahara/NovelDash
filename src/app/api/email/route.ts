import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export const runtime = "nodejs";

/** メール登録（任意）。週次レポート（F5）の配信先 = リード獲得装置 */
export async function POST(req: Request) {
  let body: { userId?: string; email?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid request" }, { status: 400 });
  }

  const userId = body.userId ?? "";
  const email = (body.email ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "メールアドレスの形式が正しくありません" }, { status: 400 });
  }

  const rows = (await sql`
    UPDATE users SET email = ${email} WHERE id = ${userId} RETURNING id
  `) as { id: string }[];
  if (rows.length === 0) {
    return NextResponse.json({ error: "ページが見つかりません" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
