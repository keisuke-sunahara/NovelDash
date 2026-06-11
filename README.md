# NovelDash

Web小説作家向け読者分析ツール。詳細は `CLAUDE.md` と `docs/` を参照。

## セットアップ

```bash
npm install
cp .env.example .env.local   # DATABASE_URL 等を設定
npm run migrate              # Neonにスキーマ作成
npm run dev                  # http://localhost:3000
```

## デプロイ（Vercel）

1. リポジトリをVercelに接続
2. 環境変数を設定: `DATABASE_URL`, `CRON_SECRET`, `DISPLAY_LIMIT_DAYS=14`, `CONTACT_EMAIL`
3. `vercel.json` のcron（毎日6:00 JST）が日次スナップショットを実行

## 動作確認

ローカルでcronを手動実行:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" http://localhost:3000/api/cron/snapshot
```
# NovelDash
