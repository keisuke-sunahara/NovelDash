import { sql } from "@/lib/db";
import { fetchNovelStats, jstToday, lastupToIso, type NovelStats } from "@/lib/novel-api";

/** APIの取得結果を snapshots に upsert（1作品1日1行）し、works のメタ情報も更新する */
export async function saveSnapshot(workId: number, stats: NovelStats): Promise<void> {
  const date = jstToday();
  const lastup = stats.general_lastup ? lastupToIso(stats.general_lastup) : null;

  await sql`
    INSERT INTO snapshots
      (work_id, snapshot_date, fetched_at, fav_novel_cnt, global_point, impression_cnt,
       all_hyoka_cnt, weekly_unique, general_all_no, general_lastup)
    VALUES
      (${workId}, ${date}, now(), ${stats.fav_novel_cnt}, ${stats.global_point},
       ${stats.impression_cnt}, ${stats.all_hyoka_cnt}, ${stats.weekly_unique ?? null},
       ${stats.general_all_no}, ${lastup})
    ON CONFLICT (work_id, snapshot_date) DO UPDATE SET
      fetched_at = now(),
      fav_novel_cnt = EXCLUDED.fav_novel_cnt,
      global_point = EXCLUDED.global_point,
      impression_cnt = EXCLUDED.impression_cnt,
      all_hyoka_cnt = EXCLUDED.all_hyoka_cnt,
      weekly_unique = EXCLUDED.weekly_unique,
      general_all_no = EXCLUDED.general_all_no,
      general_lastup = EXCLUDED.general_lastup
  `;

  await sql`
    UPDATE works SET title = ${stats.title}, genre = ${stats.genre},
      general_all_no = ${stats.general_all_no}
    WHERE id = ${workId}
  `;
}

/** 全追跡作品の日次バッチ。500件ずつにチャンクして取得（cronから1日1回のみ呼ぶ） */
export async function snapshotAll(): Promise<{ fetched: number; missing: string[] }> {
  const works = (await sql`SELECT id, ncode FROM works ORDER BY id`) as {
    id: number;
    ncode: string;
  }[];
  if (works.length === 0) return { fetched: 0, missing: [] };

  const byNcode = new Map(works.map((w) => [w.ncode, w.id]));
  let fetched = 0;
  const missing: string[] = [];

  for (let i = 0; i < works.length; i += 500) {
    const chunk = works.slice(i, i + 500);
    const statsList = await fetchNovelStats(chunk.map((w) => w.ncode));
    const returned = new Set<string>();

    for (const stats of statsList) {
      const ncode = stats.ncode.toUpperCase();
      returned.add(ncode);
      const workId = byNcode.get(ncode);
      if (workId === undefined) continue;
      await saveSnapshot(workId, stats);
      fetched++;
    }
    // APIが返さなかった作品（削除・検索除外等）。前回値を保持しログのみ（リトライは翌日）
    for (const w of chunk) {
      if (!returned.has(w.ncode)) missing.push(w.ncode);
    }
  }

  return { fetched, missing };
}
