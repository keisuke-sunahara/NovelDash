/** グラフ表示期間（日）。運営照会の承認後に環境変数で拡張・無制限化する（docs/compliance.md §実装上の必須事項3） */
export function displayLimitDays(): number | null {
  const raw = process.env.DISPLAY_LIMIT_DAYS;
  if (raw === undefined || raw === "") return null; // 無制限
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : 14;
}

/** 1ユーザーあたりの追跡可能作品数（MVP仕様 F1） */
export const MAX_WORKS_PER_USER = 3;

export const SITE_NAME = "NovelDash";
