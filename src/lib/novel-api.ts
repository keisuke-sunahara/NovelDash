import { gunzipSync } from "node:zlib";

/**
 * 小説APIクライアント（docs/compliance.md 準拠）
 * - 取得は公式API（https://api.syosetu.com/novelapi/api/）のみ
 * - gzip=5 + of（必要項目のみ）必須
 * - 障害時は呼び出し側で前回値を表示し、当日リトライしない
 */

const API_URL = "https://api.syosetu.com/novelapi/api/";

// of: t=title, n=ncode, g=genre, ga=general_all_no, gl=general_lastup,
//     gp=global_point, f=fav_novel_cnt, imp=impression_cnt, ah=all_hyoka_cnt
const OF = "t-n-g-ga-gl-gp-f-imp-ah";

export interface NovelStats {
  title: string;
  ncode: string;
  genre: number;
  general_all_no: number;
  general_lastup: string; // "YYYY-MM-DD HH:MM:SS" (JST)
  global_point: number;
  fav_novel_cnt: number;
  impression_cnt: number;
  all_hyoka_cnt: number;
  weekly_unique?: number; // opt=weekly（毎週火曜早朝更新）
}

export function normalizeNcode(input: string): string | null {
  const s = input.trim().toUpperCase();
  return /^N\d{4}[A-Z]{1,2}$/.test(s) ? s : null;
}

/** 最大500件/リクエスト。ncodeはハイフン区切り */
export async function fetchNovelStats(ncodes: string[]): Promise<NovelStats[]> {
  if (ncodes.length === 0) return [];
  if (ncodes.length > 500) throw new Error("max 500 ncodes per request");

  const params = new URLSearchParams({
    out: "json",
    gzip: "5",
    of: OF,
    opt: "weekly",
    lim: "500",
    ncode: ncodes.join("-"),
  });

  const res = await fetch(`${API_URL}?${params}`, {
    headers: {
      "User-Agent": `NovelDash/0.1 (analytics tool; contact: ${process.env.CONTACT_EMAIL ?? "unknown"})`,
    },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`API error: HTTP ${res.status}`);

  const buf = Buffer.from(await res.arrayBuffer());
  let text: string;
  try {
    text = gunzipSync(buf).toString("utf8");
  } catch {
    // 圧縮されていない応答へのフォールバック
    text = buf.toString("utf8");
  }

  const json = JSON.parse(text) as Array<Record<string, unknown>>;
  // 先頭要素は { allcount: n }
  return json.slice(1) as unknown as NovelStats[];
}

/** general_lastup（JST文字列）→ ISO8601（+09:00） */
export function lastupToIso(lastup: string): string {
  return lastup.replace(" ", "T") + "+09:00";
}

/** JSTの今日の日付 YYYY-MM-DD（snapshot_date用） */
export function jstToday(): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format(new Date());
}
