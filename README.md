# 割り勘計算ツール

![coverage](https://img.shields.io/endpoint?url=https%3A%2F%2Fraw.githubusercontent.com%2Fkitta81%2Fbill-splitter%2Fmetrics%2Fmetrics%2Fbadge.json)

合計金額と人数を入力するたびに、1人あたりの金額・集まる金額・余りを即計算する日常ツール。結果のコピーにも対応する。計算はブラウザ内だけで行われ、入力値だけがブラウザの localStorage に保存される。バックエンドはない。

公開先: https://kitta81.github.io/bill-splitter/

## 開発ルール

開発の進め方・規約は [AGENTS.md](AGENTS.md) にまとめています。作業前に必ず目を通してください。タスク別の手順書は [docs/skills/](docs/skills/) にあります。機能仕様は [docs/spec.md](docs/spec.md)、設計は [docs/design.md](docs/design.md) が正です。

## 開発

最初に依存関係をインストールしてください。

- `npm ci` — 依存関係のインストール（初回のみ）
- `npm run dev` — 開発サーバー
- `npm run typecheck` — 型チェック（tsc）
- `npm test` — テスト（Vitest + React Testing Library）
- `npm run test:coverage` — カバレッジ付きテスト
- `npm run build` — ビルド（`dist/` に出力）
- `npm run test:e2e` — E2Eテスト（Playwright、要ブラウザ）

## 機能

- 合計金額と人数から1人あたりを即計算し、集まる金額と余りも表示する
- 端数は1 / 10 / 100 / 500 / 1000円単位で切り上げを選べる
- 結果をワンクリックでコピーできる。不正な入力（合計0円・人数0人など）の場合はエラーメッセージを表示する
- 入力値を localStorage に保存し、再訪時に復元される。計算結果は保存しない
- 日本語UI、OS連動ダークモード、PWA（ホーム画面に追加可能）

## リリース

- バージョン管理と変更履歴（CHANGELOG）の生成には release-please を使用する（既定の `GITHUB_TOKEN` 方式）
- コミットメッセージの先頭に `feat:`（新機能）、`fix:`（修正）などの種別を付けると、バージョン番号と変更履歴に反映される

## CI/CD

- PR 作成時：GitHub Actions（CI）が型チェック・Lint・カバレッジ付きテスト・ビルド・E2Eテストを実行し、カバレッジレポートをアーティファクトに保存
- README 上部のバッジで最新のカバレッジ（lines）を表示（metrics ブランチの `metrics/badge.json` から自動更新。色は 90%以上で緑、80%以上で黄、それ以下で赤）
- PR 作成時：プレビュー環境が自動で用意され、確認用URLがPRにコメントされる
- main へのマージ時：GitHub Pages（gh-pages ブランチ）へ自動デプロイ
