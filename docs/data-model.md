# データ設計

出典: businessPlan/mvp-spec.md §4

## テーブル

### works
| カラム | 内容 |
|---|---|
| id | PK |
| ncode | Nコード（一意） |
| title | 作品名 |
| genre | ジャンル |
| general_all_no | 話数 |
| created_at | 登録日時 |

### snapshots（1作品1日1行）
| カラム | 内容 |
|---|---|
| id | PK |
| work_id | FK → works |
| fetched_at | 取得日時（UIの「最終取得」表示に使用） |
| fav_novel_cnt | ブクマ数 |
| global_point | 総合ポイント |
| impression_cnt | 感想数 |
| all_hyoka_cnt | 評価者数 |
| weekly_unique | 週間UU（毎火曜更新） |
| general_all_no | 話数（変化検知用） |
| general_lastup | 最終更新日時（変化＝新話投稿 → F4の縦線イベント） |

### users
| カラム | 内容 |
|---|---|
| id | 推測不可能なランダムID（URLそのもの。認証の代わり） |
| email | メール（任意、週次レポート用） |
| created_at | 作成日時 |

### users_works（中間）
- user_id, work_id。1ユーザーあたり3作品までをアプリ側で制約

## 規模感

- snapshotsは1万作品×365日でも365万行。Postgres無料枠（Neon/Supabase）で余裕
- 過去データは資産（後発が再現不能な参入障壁）。**削除しない**。ただし運営回答が「不可」の場合のみ14日超を削除（compliance.md参照）

## 設計メモ

- 表示期間制限（14日）は取得・保存層ではなく表示層で実装し、フラグで全期間開放できるようにする
- ncodeは大文字小文字を正規化して保存
