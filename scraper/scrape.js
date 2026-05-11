const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

const URL = 'https://gamewith.jp/pokemon-champions/555373';

(async () => {
  console.log('ブラウザ起動中...');
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  const page = await browser.newPage();

  console.log('ページ読み込み中...');
  await page.goto(URL, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise(r => setTimeout(r, 2000));

  console.log('データ抽出中...');
  const result = await page.evaluate(() => {
    // ポケモン詳細データ（技・持ち物・努力値・特性・性格）
    // constで宣言されているためwindow経由ではなく直接参照
    const rawData = typeof pkchPokemonData !== 'undefined' ? pkchPokemonData : {};

    // ランキング順（DOM上の_pkm要素から取得）
    const ranking = [];
    document.querySelectorAll('._pkm').forEach(el => {
      const rank = parseInt(el.dataset.rank);
      const nameEl = el.querySelector('._name');
      const imgEl = el.querySelector('img');
      if (!rank || !nameEl) return;
      ranking.push({
        rank,
        name: nameEl.textContent.trim(),
        img: imgEl ? (imgEl.dataset.original || imgEl.src) : '',
      });
    });

    // ランキング順にポケモンデータを整形
    const pokemon = ranking.map(({ rank, name, img }) => {
      // pkchPokemonDataはID(図鑑番号)をキーにしているので名前で逆引き
      const entry = Object.entries(rawData).find(([, v]) => v.name === name);
      if (!entry) return { rank, name, img };

      const [id, d] = entry;
      return {
        rank,
        id: parseInt(id),
        name,
        img,
        types: d.types || [],
        baseStats: {
          hp: d.bs?.[0],
          atk: d.bs?.[1],
          def: d.bs?.[2],
          spa: d.bs?.[3],
          spd: d.bs?.[4],
          spe: d.bs?.[5],
        },
        abilities: (d.abilities || []).map(([name, rate]) => ({ name, rate })),
        moves: (d.moves || []).map(([type, name, rate]) => ({ type, name, rate })),
        items: (d.items || []).map(([name, rate]) => ({ name, rate })),
        evDistributions: (d.evDistributions || []).map(([values, rate]) => ({
          ev: { hp: values[0], atk: values[1], def: values[2], spa: values[3], spd: values[4], spe: values[5] },
          rate,
        })),
        natures: (d.natures || []).map(([name, rate]) => ({ name, rate })),
        teammates: (d.teammates || []).map(([teammateRank, id]) => ({ rank: teammateRank, id })),
      };
    });

    return { scrapedAt: new Date().toISOString(), count: pokemon.length, pokemon };
  });

  await browser.close();

  const outPath = path.join(__dirname, 'data', 'meta.json');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(result, null, 2), 'utf-8');

  console.log(`完了！ ${result.count}体のデータを保存しました`);
  console.log(`保存先: ${outPath}`);
  console.log(`\n上位5体:`);
  result.pokemon.slice(0, 5).forEach(p => {
    console.log(`  ${p.rank}位 ${p.name} (${p.types?.join('/')})`);
  });
})();
