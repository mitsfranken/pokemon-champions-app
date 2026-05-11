// meta.jsonに登場するわざの威力・物理特殊をPokeAPIから取得してmoves.jsonに保存
// 一度だけ実行すればOK（新しいメタが来たら再実行）
const fs = require('fs');

const meta = JSON.parse(fs.readFileSync('data/meta.json', 'utf-8'));

// ユニークな日本語わざ名を収集
const jpMoveNames = new Set();
for (const p of meta.pokemon) {
  for (const m of p.moves || []) jpMoveNames.add(m.name);
}
console.log(`対象わざ数: ${jpMoveNames.size}`);

// PokeAPIの全わざリストを取得してJP名でマッチング
async function fetchWithRetry(url, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.json();
    } catch (e) {
      if (i === retries - 1) throw e;
      await new Promise(r => setTimeout(r, 500 * (i + 1)));
    }
  }
}

async function main() {
  console.log('全わざリスト取得中...');
  const list = await fetchWithRetry('https://pokeapi.co/api/v2/move?limit=2000');
  const allSlugs = list.results.map(r => r.name);
  console.log(`PokeAPIわざ数: ${allSlugs.length}件`);

  const moves = {};
  let found = 0;
  const remaining = new Set(jpMoveNames);

  // バッチ処理（20件並列）
  const BATCH = 20;
  for (let i = 0; i < allSlugs.length; i += BATCH) {
    if (remaining.size === 0) break;

    const batch = allSlugs.slice(i, i + BATCH);
    const results = await Promise.all(batch.map(slug => fetchWithRetry(`https://pokeapi.co/api/v2/move/${slug}`)));

    for (const data of results) {
      const jpName = data.names?.find(n => n.language.name === 'ja-Hrkt')?.name
                  || data.names?.find(n => n.language.name === 'ja')?.name;
      if (!jpName || !remaining.has(jpName)) continue;

      moves[jpName] = {
        power: data.power || 0,
        category: data.damage_class?.name || 'status',
        type: data.type?.name || 'normal',
      };
      remaining.delete(jpName);
      found++;
    }

    process.stdout.write(`\r進捗: ${i + BATCH}/${allSlugs.length}件確認 / ${found}/${jpMoveNames.size}マッチ`);
  }

  console.log(`\n\n取得完了: ${found}/${jpMoveNames.size}件マッチ`);
  if (remaining.size > 0) {
    console.log('未マッチ:', [...remaining].slice(0, 10));
  }

  fs.writeFileSync('data/moves.json', JSON.stringify(moves, null, 2), 'utf-8');
  console.log('保存: data/moves.json');

  // アプリのpublicにもコピー
  fs.copyFileSync('data/moves.json', '../app/public/moves.json');
  console.log('コピー: app/public/moves.json');
}

main().catch(console.error);
