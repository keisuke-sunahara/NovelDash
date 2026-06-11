import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { sql } from "@/lib/db";
import { displayLimitDays, MAX_WORKS_PER_USER } from "@/lib/config";
import TrendChart, { type ChartPoint } from "@/components/TrendChart";
import AddWorkForm from "@/components/AddWorkForm";
import EmailForm from "@/components/EmailForm";

export const dynamic = "force-dynamic";

// 推測不可能なURLが実質の認証のため、検索エンジンには載せない
export const metadata: Metadata = {
  title: "ダッシュボード | NovelDash",
  robots: { index: false, follow: false },
};

interface WorkRow {
  id: number;
  ncode: string;
  title: string;
  general_all_no: number | null;
}

interface SnapshotRow {
  snapshot_date: string;
  fetched_at: string;
  fav_novel_cnt: number;
  global_point: number;
  impression_cnt: number;
  all_hyoka_cnt: number;
  weekly_unique: number | null;
  general_lastup: string | null;
}

function fmtJst(iso: string): string {
  return new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

function Diff({ value }: { value: number | null }) {
  if (value === null) return null;
  if (value === 0) return <div className="diff">±0</div>;
  return (
    <div className={`diff ${value > 0 ? "up" : "down"}`}>
      {value > 0 ? "+" : ""}
      {value.toLocaleString()}
    </div>
  );
}

export default async function Dashboard({ params }: { params: { id: string } }) {
  const users = (await sql`
    SELECT id, email FROM users WHERE id = ${params.id}
  `) as { id: string; email: string | null }[];
  if (users.length === 0) notFound();
  const user = users[0];

  const works = (await sql`
    SELECT w.id, w.ncode, w.title, w.general_all_no
    FROM works w JOIN users_works uw ON uw.work_id = w.id
    WHERE uw.user_id = ${user.id}
    ORDER BY uw.created_at
  `) as WorkRow[];

  const limit = displayLimitDays();

  const sections = await Promise.all(
    works.map(async (work) => {
      const snapshots = (limit === null
        ? await sql`
            SELECT snapshot_date::text, fetched_at::text, fav_novel_cnt, global_point,
                   impression_cnt, all_hyoka_cnt, weekly_unique, general_lastup::text
            FROM snapshots WHERE work_id = ${work.id}
            ORDER BY snapshot_date`
        : await sql`
            SELECT snapshot_date::text, fetched_at::text, fav_novel_cnt, global_point,
                   impression_cnt, all_hyoka_cnt, weekly_unique, general_lastup::text
            FROM snapshots WHERE work_id = ${work.id}
              AND snapshot_date >= (now() AT TIME ZONE 'Asia/Tokyo')::date - ${limit}::int
            ORDER BY snapshot_date`) as unknown as SnapshotRow[];
      return { work, snapshots };
    })
  );

  return (
    <>
      <div className="bookmark-cta">
        このページはあなた専用のURLです。<strong>必ずブックマークしてください</strong>
        （URLを知っている人だけが見られます）。
      </div>

      {sections.map(({ work, snapshots }) => {
        const latest = snapshots.at(-1);
        const prev = snapshots.at(-2);

        const chartData: ChartPoint[] = snapshots.map((s) => ({
          date: s.snapshot_date,
          fav: s.fav_novel_cnt,
          gp: s.global_point,
          imp: s.impression_cnt,
          hyoka: s.all_hyoka_cnt,
          wu: s.weekly_unique,
        }));

        // F4: general_lastup が前日から変化した日 = 新話投稿日
        const updateDates: string[] = [];
        for (let i = 1; i < snapshots.length; i++) {
          if (
            snapshots[i].general_lastup &&
            snapshots[i].general_lastup !== snapshots[i - 1].general_lastup
          ) {
            updateDates.push(snapshots[i].snapshot_date);
          }
        }

        return (
          <section className="card" key={work.id}>
            <h2 className="work-title">
              {/* compliance.md: 作品名はなろう作品ページへリンク */}
              <a
                href={`https://ncode.syosetu.com/${work.ncode.toLowerCase()}/`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {work.title}
              </a>
            </h2>
            <p className="notice">
              {work.ncode}
              {work.general_all_no ? ` ／ 全${work.general_all_no}話` : ""}
              {latest && (
                <span className="fetched-at"> ／ 最終取得: {fmtJst(latest.fetched_at)}</span>
              )}
            </p>

            {latest ? (
              <div className="stats-grid">
                <div className="stat">
                  <div className="label">ブックマーク</div>
                  <div className="value">{latest.fav_novel_cnt.toLocaleString()}</div>
                  <Diff value={prev ? latest.fav_novel_cnt - prev.fav_novel_cnt : null} />
                </div>
                <div className="stat">
                  <div className="label">総合ポイント</div>
                  <div className="value">{latest.global_point.toLocaleString()}</div>
                  <Diff value={prev ? latest.global_point - prev.global_point : null} />
                </div>
                <div className="stat">
                  <div className="label">感想数</div>
                  <div className="value">{latest.impression_cnt.toLocaleString()}</div>
                  <Diff value={prev ? latest.impression_cnt - prev.impression_cnt : null} />
                </div>
                <div className="stat">
                  <div className="label">評価者数</div>
                  <div className="value">{latest.all_hyoka_cnt.toLocaleString()}</div>
                  <Diff value={prev ? latest.all_hyoka_cnt - prev.all_hyoka_cnt : null} />
                </div>
                <div className="stat">
                  <div className="label">週間UU（火曜更新）</div>
                  <div className="value">{latest.weekly_unique?.toLocaleString() ?? "—"}</div>
                </div>
              </div>
            ) : (
              <p className="notice">まだデータがありません。</p>
            )}

            <TrendChart data={chartData} updateDates={updateDates} />
            {limit !== null && (
              <p className="notice">※現在、グラフの表示期間は直近{limit}日分です。</p>
            )}
          </section>
        );
      })}

      {works.length < MAX_WORKS_PER_USER && (
        <section className="card">
          <h2>作品を追加（あと{MAX_WORKS_PER_USER - works.length}作品）</h2>
          <AddWorkForm userId={user.id} />
        </section>
      )}

      <section className="card">
        <h2>週次レポート（無料）</h2>
        <p className="notice">
          1週間の増減サマリーをメールでお届けします。登録は任意です。
        </p>
        <EmailForm userId={user.id} current={user.email} />
      </section>
    </>
  );
}
