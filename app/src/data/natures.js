// 性格補正（上昇ステータス → 下降ステータス → 性格名）
// 補正なし性格は省略（1.0倍）
export const NATURE_MODIFIERS = {
  さみしがり: { up: 'atk', down: 'def' },
  いじっぱり: { up: 'atk', down: 'spa' },
  やんちゃ:   { up: 'atk', down: 'spd' },
  ゆうかん:   { up: 'atk', down: 'spe' },
  ずぶとい:   { up: 'def', down: 'atk' },
  わんぱく:   { up: 'def', down: 'spa' },
  のうてんき: { up: 'def', down: 'spd' },
  のんき:     { up: 'def', down: 'spe' },
  ひかえめ:   { up: 'spa', down: 'atk' },
  おっとり:   { up: 'spa', down: 'def' },
  うっかりや: { up: 'spa', down: 'spd' },
  れいせい:   { up: 'spa', down: 'spe' },
  おだやか:   { up: 'spd', down: 'atk' },
  おとなしい: { up: 'spd', down: 'def' },
  しんちょう: { up: 'spd', down: 'spa' },
  なまいき:   { up: 'spd', down: 'spe' },
  おくびょう: { up: 'spe', down: 'atk' },
  せっかち:   { up: 'spe', down: 'def' },
  ようき:     { up: 'spe', down: 'spa' },
  むじゃき:   { up: 'spe', down: 'spd' },
};

export function getNatureMultiplier(nature, stat) {
  const mod = NATURE_MODIFIERS[nature];
  if (!mod) return 1;
  if (mod.up === stat) return 1.1;
  if (mod.down === stat) return 0.9;
  return 1;
}

export const NATURES = [
  'がんばりや', 'さみしがり', 'ゆうかん', 'いじっぱり', 'やんちゃ',
  'ずぶとい', 'どんかん', 'のんき', 'わんぱく', 'のうてんき',
  'おくびょう', 'せっかち', 'まじめ', 'ようき', 'むじゃき',
  'ひかえめ', 'おっとり', 'れいせい', 'うっかりや', 'あつかましい',
  'おだやか', 'おとなしい', 'なまいき', 'しんちょう', 'きまぐれ',
];
