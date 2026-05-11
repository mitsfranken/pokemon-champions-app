// HTML構造確認用デバッグスクリプト
// まずこれを実行してdebug.htmlを確認する
const puppeteer = require('puppeteer');
const fs = require('fs');

const URL = 'https://gamewith.jp/pokemon-champions/555373';

(async () => {
  console.log('ブラウザを起動中...');
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  console.log('ページを読み込み中...');
  await page.goto(URL, { waitUntil: 'networkidle2', timeout: 60000 });

  // 少し待って動的コンテンツを読み込む
  await new Promise(r => setTimeout(r, 3000));

  // スクリーンショットを撮る
  await page.screenshot({ path: 'debug-screenshot.png', fullPage: false });
  console.log('スクリーンショット保存: debug-screenshot.png');

  // HTMLを保存
  const html = await page.content();
  fs.writeFileSync('debug.html', html, 'utf-8');
  console.log('HTML保存: debug.html');

  // ポケモンリストっぽい要素を探す
  const elements = await page.evaluate(() => {
    const results = [];

    // よくあるクラス名パターンを試す
    const candidates = [
      '[class*="pokemon"]',
      '[class*="rank"]',
      '[class*="list"]',
      'table tr',
      '[class*="item"]',
    ];

    for (const selector of candidates) {
      const els = document.querySelectorAll(selector);
      if (els.length > 0) {
        results.push({
          selector,
          count: els.length,
          firstClass: els[0].className,
          firstText: els[0].textContent.trim().slice(0, 80),
        });
      }
    }

    return results;
  });

  console.log('\n=== 見つかった要素 ===');
  elements.forEach(el => {
    console.log(`\nセレクタ: ${el.selector} (${el.count}件)`);
    console.log(`クラス: ${el.firstClass}`);
    console.log(`テキスト: ${el.firstText}`);
  });

  console.log('\nブラウザを開いたままにします。確認後、Ctrl+Cで終了してください。');
  // ブラウザを閉じずに待機（手動で確認できるように）
  await new Promise(() => {});
})();
