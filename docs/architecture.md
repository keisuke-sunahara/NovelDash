# アーキテクチャ・非機能要件

出典: businessPlan/mvp-spec.md §6

## 構成

| 層 | 技術 | 備考 |
|---|---|---|
| フロント/API | Next.js（Vercel 無料枠） | 単一リポジトリ |
| DB | Postgres（Neon または Supabase 無料枠） | スキーマは data-model.md |
| バッチ | Vercel Cron（1日1回） | 全追跡作品をスナップショット。1リクエスト500作品 |
| メール | Resend 無料枠（月3,000通） | 週次サマリー（F5） |
| 計測 | Cloudflare Analytics 等 | Cookieレス（プライバシー配慮） |
| 決済 | Stripe | Go判定後まで実装しない |

月額コスト目標: 0〜2,000円

## なろうAPIクライアント方針

- エンドポイント: なろう小説API / ランキングAPI のみ（compliance.md）
- 必須パラメータ: `gzip=5`、`of`（必要項目のみ）、`ncode`（カンマ区切りで最大500件バッチ）
- 取得項目: fav_novel_cnt, global_point, impression_cnt, all_hyoka_cnt, weekly_unique, general_all_no, general_lastup, title, genre
- 障害時: 前回値を表示し「取得失敗」をログ。**当日リトライしない**（翌日バッチに委ねる）

## セキュリティ・プライバシー

- 認証なし。推測不可能なランダムID（十分なエントロピー、例: nanoid 21文字）がアクセス制御を兼ねる
- メールアドレスは任意収集。プライバシーポリシー必須
- 個人情報は最小限（メールのみ）。要配慮情報なし

## OGP（F6）

- 作品ページごとに動的OGP画像（推移グラフ）。@vercel/og 等
- Xでのスクショ/カード拡散が主要な集客導線のため、見栄え優先
