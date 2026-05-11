GameWithのポケモンチャンピオンズデータをスクレイプしてアプリに反映する。

以下の手順を実行すること：

1. スクレイパーを実行する
```bash
cd /mnt/d/Obsidian/Pokemon/scraper && node scrape.js
```

2. 生成された `scraper/data/meta.json` を `app/public/meta.json` にコピーする

3. 完了したら結果（何体のポケモンが取得できたか）を報告する

4. Vercelへのデプロイが必要かユーザーに確認する。OKなら git add / commit / push を実行する。
