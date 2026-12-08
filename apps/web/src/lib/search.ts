import type { Category, Product } from "./types";

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array<number>(b.length + 1);

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

function scoreTokenAgainstWords(token: string, words: string[]): number {
  let best = 0;
  for (const word of words) {
    if (word === token) return 100;
    if (word.startsWith(token)) {
      best = Math.max(best, 85);
      continue;
    }
    if (word.includes(token)) {
      best = Math.max(best, 70);
      continue;
    }
    if (token.length >= 3 && Math.abs(word.length - token.length) <= 2) {
      const dist = levenshtein(token, word);
      const maxAllowed = token.length <= 4 ? 1 : 2;
      if (dist <= maxAllowed) {
        best = Math.max(best, 60 - dist * 15);
      }
    }
  }
  return best;
}

/**
 * FR-02: Product search by name & category with typo tolerance and instant suggestions.
 */
export function searchProducts(products: Product[], rawQuery: string): Product[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return [];

  const tokens = query.split(/\s+/).filter(Boolean);
  const scored: { product: Product; score: number }[] = [];

  for (const product of products) {
    if (!product.isActive) continue;

    const haystackWords = [
      ...product.name.toLowerCase().split(/[^a-z0-9]+/),
      ...product.categoryName.toLowerCase().split(/[^a-z0-9]+/),
      ...(product.searchKeywords ?? []).map((k) => k.toLowerCase()),
    ].filter(Boolean);

    let totalScore = 0;
    let matchedAll = true;

    for (const token of tokens) {
      const s = scoreTokenAgainstWords(token, haystackWords);
      if (s === 0) {
        matchedAll = false;
        break;
      }
      totalScore += s;
    }

    if (matchedAll && totalScore > 0) {
      if (product.name.toLowerCase().includes(query)) totalScore += 40;
      if (product.stockStatus !== "out_of_stock") totalScore += 5;
      scored.push({ product, score: totalScore });
    }
  }

  return scored.sort((a, b) => b.score - a.score).map((item) => item.product);
}

export function searchCategories(categories: Category[], rawQuery: string): Category[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return [];
  const tokens = query.split(/\s+/).filter(Boolean);

  return categories.filter((cat) => {
    const words = `${cat.name} ${cat.slug} ${cat.description}`
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean);
    return tokens.every((t) => scoreTokenAgainstWords(t, words) >= 45);
  });
}
