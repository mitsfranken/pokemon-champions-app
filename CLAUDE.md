# ポケモンチャンピオンズ 構築支援アプリ

## プロジェクト構成

- `app/` — Reactアプリ（Vite）
- `scraper/` — GameWithスクレイパー（Puppeteer）
- `app/public/meta.json` — 環境ポケモンデータ（スクレイプ結果）
- `app/public/learnsets.json` — gen9習得技データ
- `app/public/moves.json` — 技データ（威力・タイプ・カテゴリ）

## 開発サーバー起動

```bash
cd app && npm run dev -- --host
```

スマホから接続するにはWindowsのnetsh portproxyとFirewallルールが必要（既設定済み）。

## メタデータ更新手順

月1〜2回、環境が変わったタイミングで実施。

```bash
# 1. スクレイプ実行（数分かかる）
cd /mnt/d/Obsidian/Pokemon/scraper
node scrape.js

# 2. Vercelへデプロイ（GitHubと連携済みの場合）
cd /mnt/d/Obsidian/Pokemon
git add app/public/meta.json
git commit -m "update meta"
git push
```

learnsets.jsonの更新は基本不要。新ポケモンが追加されたときだけ：

```bash
node scraper/fetch-learnsets.js
```

## デプロイ

Vercel（GitHubと連携、pushで自動デプロイ）

- 本番URL: https://pokemon-champions-app-delta.vercel.app
- GitHubリポジトリ: https://github.com/mitsfranken/pokemon-champions-app
- mainブランチへのpushで自動デプロイ
