// ポケモンチャンピオンズ メガシンカ一覧
// 参考: https://gamewith.jp/pokemon-champions/546494
// types省略時は元のタイプを引き継ぐ

export const MEGA_EVOLUTIONS = {
  // ===== 通常メガシンカ（ゲーム本編準拠）=====
  3:   [{ name:'メガフシギバナ',   bs:{hp:80,atk:100,def:123,spa:122,spd:120,spe:80},  ability:'あついしぼう' }],
  6:   [
    { name:'メガリザードンX', bs:{hp:78,atk:130,def:111,spa:130,spd:85, spe:100}, ability:'かたいツメ',      types:['fire','dragon'] },
    { name:'メガリザードンY', bs:{hp:78,atk:104,def:78, spa:159,spd:115,spe:100}, ability:'ひでり' },
  ],
  9:   [{ name:'メガカメックス',   bs:{hp:79,atk:103,def:120,spa:135,spd:115,spe:78},  ability:'メガランチャー' }],
  15:  [{ name:'メガスピアー',     bs:{hp:65,atk:150,def:40, spa:15, spd:80, spe:145}, ability:'てきおうりょく' }],
  18:  [{ name:'メガピジョット',   bs:{hp:83,atk:80, def:75, spa:135,spd:80, spe:121}, ability:'ノーガード' }],
  65:  [{ name:'メガフーディン',   bs:{hp:55,atk:50, def:65, spa:175,spd:105,spe:150}, ability:'トレース' }],
  80:  [{ name:'メガヤドラン',     bs:{hp:95,atk:75, def:180,spa:130,spd:80, spe:30},  ability:'シェルアーマー' }],
  94:  [{ name:'メガゲンガー',     bs:{hp:60,atk:65, def:80, spa:170,spd:95, spe:130}, ability:'かげふみ' }],
  115: [{ name:'メガガルーラ',     bs:{hp:105,atk:125,def:100,spa:60,spd:100,spe:100}, ability:'おやこあい' }],
  127: [{ name:'メガカイロス',     bs:{hp:65,atk:155,def:120,spa:65,spd:90, spe:105}, ability:'かたいツメ' }],
  130: [{ name:'メガギャラドス',   bs:{hp:95,atk:155,def:109,spa:70,spd:130,spe:81},  ability:'かみなりのまもり', types:['water','dark'] }],
  142: [{ name:'メガプテラ',       bs:{hp:80,atk:135,def:85, spa:70, spd:95, spe:150}, ability:'タフネス' }],
  181: [{ name:'メガデンリュウ',   bs:{hp:90,atk:75, def:85, spa:165,spd:110,spe:45},  ability:'メロメロボディ',  types:['electric','dragon'] }],
  208: [{ name:'メガハガネール',   bs:{hp:75,atk:125,def:230,spa:55,spd:95, spe:30},  ability:'すなのちから' }],
  212: [{ name:'メガハッサム',     bs:{hp:70,atk:150,def:140,spa:65,spd:100,spe:75},  ability:'テクニシャン' }],
  214: [{ name:'メガヘラクロス',   bs:{hp:80,atk:185,def:115,spa:40,spd:105,spe:75},  ability:'スキルリンク' }],
  229: [{ name:'メガヘルガー',     bs:{hp:75,atk:90, def:90, spa:140,spd:90, spe:115}, ability:'ひでり' }],
  248: [{ name:'メガバンギラス',   bs:{hp:100,atk:164,def:150,spa:95,spd:120,spe:71},  ability:'すなおこし' }],
  282: [{ name:'メガサーナイト',   bs:{hp:68,atk:85, def:65, spa:165,spd:135,spe:100}, ability:'ピクシーパワー' }],
  302: [{ name:'メガヤミラミ',     bs:{hp:50,atk:85, def:125,spa:85,spd:115,spe:20},  ability:'マジックミラー' }],
  306: [{ name:'メガボスゴドラ',   bs:{hp:70,atk:140,def:230,spa:60,spd:80, spe:50},  ability:'フィルター',      types:['steel'] }],
  308: [{ name:'メガチャーレム',   bs:{hp:60,atk:100,def:75, spa:75, spd:85, spe:100}, ability:'ヨガパワー' }],
  310: [{ name:'メガライボルト',   bs:{hp:70,atk:75, def:80, spa:135,spd:80, spe:135}, ability:'きんちょうかん' }],
  319: [{ name:'メガサメハダー',   bs:{hp:70,atk:140,def:70, spa:110,spd:65, spe:105}, ability:'きょうこう' }],
  323: [{ name:'メガバクーダ',     bs:{hp:70,atk:120,def:100,spa:145,spd:105,spe:20},  ability:'ちからもち' }],
  334: [{ name:'メガチルタリス',   bs:{hp:75,atk:70, def:90, spa:97, spd:100,spe:80},  ability:'ピクシーパワー',  types:['dragon','fairy'] }],
  354: [{ name:'メガジュペッタ',   bs:{hp:45,atk:145,def:75, spa:75, spd:105,spe:73},  ability:'よりそう' }],
  359: [{ name:'メガアブソル',     bs:{hp:65,atk:150,def:60, spa:115,spd:60, spe:115}, ability:'マジックミラー' }],
  362: [{ name:'メガオニゴーリ',   bs:{hp:80,atk:120,def:80, spa:120,spd:80, spe:100}, ability:'れいとうボディ' }],
  428: [{ name:'メガミミロップ',   bs:{hp:65,atk:136,def:94, spa:54, spd:96, spe:135}, ability:'まけんき' }],
  445: [{ name:'メガガブリアス',   bs:{hp:108,atk:170,def:115,spa:120,spd:95,spe:92},  ability:'サンドパワー' }],
  448: [{ name:'メガルカリオ',     bs:{hp:70,atk:145,def:88, spa:140,spd:70, spe:112}, ability:'てきおうりょく' }],
  460: [{ name:'メガユキノオー',   bs:{hp:90,atk:132,def:105,spa:132,spd:105,spe:30},  ability:'ゆきふらし' }],
  475: [{ name:'メガエルレイド',   bs:{hp:68,atk:165,def:65, spa:65, spd:115,spe:110}, ability:'がんじょう' }],
  531: [{ name:'メガタブンネ',     bs:{hp:103,atk:60,def:126,spa:80,spd:126,spe:50},   ability:'かいふくりょく' }],

  // ===== チャンピオンズ独自メガシンカ =====
  36:  [{ name:'メガピクシー',     bs:{hp:95,atk:80, def:93, spa:135,spd:110,spe:70},  ability:'マジックミラー' }],
  71:  [{ name:'メガウツボット',   bs:{hp:80,atk:125,def:85, spa:135,spd:95, spe:70},  ability:'とびだすなかみ' }],
  121: [{ name:'メガスターミー',   bs:{hp:60,atk:100,def:105,spa:130,spd:105,spe:120}, ability:'ちからもち' }],
  149: [{ name:'メガカイリュー',   bs:{hp:91,atk:124,def:115,spa:145,spd:125,spe:100}, ability:'マルチスケイル' }],
  154: [{ name:'メガメガニウム',   bs:{hp:80,atk:92, def:115,spa:143,spd:115,spe:80},  ability:'メガソーラー' }],
  160: [{ name:'メガオーダイル',   bs:{hp:85,atk:160,def:125,spa:89, spd:93, spe:78},  ability:'ドラゴンスキン',  types:['water','dragon'] }],
  227: [{ name:'メガエアームド',   bs:{hp:65,atk:140,def:110,spa:40, spd:100,spe:110}, ability:'すじがねいり' }],
  358: [{ name:'メガチリーン',     bs:{hp:75,atk:50, def:110,spa:135,spd:120,spe:65},  ability:'ふゆう' }],
  478: [{ name:'メガユキメノコ',   bs:{hp:70,atk:80, def:70, spa:140,spd:100,spe:120}, ability:'ゆきふらし' }],
  500: [{ name:'メガエンブオー',   bs:{hp:110,atk:148,def:75,spa:110,spd:110,spe:75},  ability:'かたやぶり',      types:['fire','water'] }],
  530: [{ name:'メガドリュウズ',   bs:{hp:110,atk:165,def:100,spa:65,spd:65, spe:103}, ability:'かんつうドリル' }],
  609: [{ name:'メガシャンデラ',   bs:{hp:60,atk:75, def:110,spa:175,spd:110,spe:90},  ability:'すりぬけ' }],
  623: [{ name:'メガゴルーグ',     bs:{hp:89,atk:159,def:105,spa:70, spd:105,spe:55},  ability:'ふかしのこぶし' }],
  652: [{ name:'メガブリガロン',   bs:{hp:88,atk:137,def:172,spa:74, spd:115,spe:44},  ability:'ぼうだん',        types:['grass','steel'] }],
  655: [{ name:'メガマフォクシー', bs:{hp:75,atk:69, def:72, spa:159,spd:125,spe:134}, ability:'ふゆう' }],
  658: [{ name:'メガゲッコウガ',   bs:{hp:72,atk:125,def:77, spa:133,spd:81, spe:142}, ability:'へんげんじざい' }],
  678: [{ name:'メガニャオニクス', bs:{hp:74,atk:48, def:76, spa:143,spd:101,spe:124}, ability:'トレース' }],
  701: [{ name:'メガルチャブル',   bs:{hp:78,atk:137,def:100,spa:74, spd:93, spe:118}, ability:'ノーガード' }],
  740: [{ name:'メガケケンカニ',   bs:{hp:97,atk:157,def:122,spa:62, spd:107,spe:33},  ability:'てつのこぶし',    types:['water','fighting'] }],
  780: [{ name:'メガジジーロン',   bs:{hp:78,atk:85, def:110,spa:160,spd:116,spe:36},  ability:'ぎゃくじょう',    types:['electric','dragon'] }],
  952: [{ name:'メガスコヴィラン', bs:{hp:65,atk:138,def:85, spa:138,spd:85, spe:75},  ability:'とびだすハバネロ', types:['fire','dark'] }],
  970: [{ name:'メガキラフロル',   bs:{hp:83,atk:90, def:105,spa:150,spd:96, spe:101}, ability:'てきおうりょく' }],
  670: [{ name:'メガフラエッテ',   bs:{hp:74,atk:85, def:87, spa:155,spd:148,spe:102}, ability:'フェアリーオーラ' }],
};

export function getMegaData(pokemonId, megaFormIndex = 0) {
  const forms = MEGA_EVOLUTIONS[pokemonId];
  if (!forms) return null;
  return forms[megaFormIndex] || forms[0];
}
