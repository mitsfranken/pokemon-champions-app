// ひらがな→カタカナ変換（「がぶ」→「ガブ」でガブリアスにヒット）
export const hiraToKata = str =>
  str.replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60));

export const matchesQuery = (name, query) => {
  if (!query) return true;
  return name.includes(query) || name.includes(hiraToKata(query));
};
