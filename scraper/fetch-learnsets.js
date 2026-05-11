const fs = require('fs');
const path = require('path');

const META_PATH = path.join(__dirname, '../app/public/meta.json');
const OUT_PATH  = path.join(__dirname, '../app/public/learnsets.json');
const VERSION_GROUP = 'scarlet-violet';

async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

// 英語slug → 日本語名キャッシュ
const moveNameJa = new Map();

async function getJaMoveName(slug) {
  if (moveNameJa.has(slug)) return moveNameJa.get(slug);
  const data = await fetchJSON(`https://pokeapi.co/api/v2/move/${slug}`);
  const ja = data.names.find(n => n.language.name === 'ja-Hrkt' || n.language.name === 'ja')?.name ?? null;
  moveNameJa.set(slug, ja);
  return ja;
}

async function fetchLearnsetForPokemon(id) {
  const data = await fetchJSON(`https://pokeapi.co/api/v2/pokemon/${id}`);
  const slugs = data.moves
    .filter(m => m.version_group_details.some(vg => vg.version_group.name === VERSION_GROUP))
    .map(m => m.move.name);
  return slugs;
}

async function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

(async () => {
  const meta = JSON.parse(fs.readFileSync(META_PATH, 'utf-8'));
  const pokemon = meta.pokemon;
  console.log(`対象: ${pokemon.length}体`);

  // 全ポケモンの技slugを収集
  const learnsetSlugs = {};
  for (let i = 0; i < pokemon.length; i++) {
    const p = pokemon[i];
    process.stdout.write(`[${i + 1}/${pokemon.length}] ${p.name} (id:${p.id}) ... `);
    try {
      const slugs = await fetchLearnsetForPokemon(p.id);
      learnsetSlugs[p.id] = slugs;
      console.log(`${slugs.length}技`);
    } catch (e) {
      console.log(`ERROR: ${e.message}`);
      learnsetSlugs[p.id] = [];
    }
    await sleep(150);
  }

  // 全ユニーク技slugの日本語名を取得
  const allSlugs = [...new Set(Object.values(learnsetSlugs).flat())];
  console.log(`\nユニーク技: ${allSlugs.length}種 — 日本語名取得中...`);

  for (let i = 0; i < allSlugs.length; i++) {
    if (i % 50 === 0) process.stdout.write(`  ${i}/${allSlugs.length}...\n`);
    try {
      await getJaMoveName(allSlugs[i]);
    } catch (e) {
      console.log(`  skip ${allSlugs[i]}: ${e.message}`);
    }
    await sleep(80);
  }

  // ポケモンIDごとに日本語名リストへ変換
  const result = {};
  for (const [id, slugs] of Object.entries(learnsetSlugs)) {
    result[id] = slugs.map(s => moveNameJa.get(s)).filter(Boolean);
  }

  fs.writeFileSync(OUT_PATH, JSON.stringify(result, null, 2), 'utf-8');
  console.log(`\n完了 → ${OUT_PATH}`);
})();
