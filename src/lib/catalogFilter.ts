import type { CatalogFilter, Material } from '../types';

const EMPTY_FILTER: CatalogFilter = {
  keywords: [],
  categories: [],
  finishes: [],
  minPrice: null,
  maxPrice: null,
  sortBy: null,
  sortOrder: 'asc',
};

/** Extract the first INR-style amount from a natural-language catalog query. */
function parseMoney(query: string): number | null {
  const match = query.match(/(?:₹|rs\.?|inr)\s?(\d[\d,]*)/i) ?? query.match(/(\d[\d,]*)\s?(?:rs|inr)/i);
  return match ? Number(match[1].replace(/,/g, '')) : null;
}

/** Build a useful local filter for common categories, finishes, and price ranges. */
export function localCatalogFilter(query: string): CatalogFilter {
  const normalized = query.toLowerCase();
  const price = parseMoney(normalized);
  const finishes = ['glossy', 'matte', 'textured', 'woodgrain', 'satin', 'metallic'].filter((word) =>
    normalized.includes(word),
  );
  const categories = ['laminate', 'veneer', 'acrylic', 'hdhmr', 'plywood', 'stone', 'glass'].filter((word) =>
    normalized.includes(word),
  );
  const keywords = normalized
    .replace(/(?:under|below|less than|upto|up to|₹|rs\.?|inr)\s?[\d,]+/g, '')
    .split(/\s+/)
    .map((word) => word.trim())
    .filter((word) => word.length > 2 && !['with', 'from', 'that', 'have', 'show', 'find'].includes(word))
    .slice(0, 8);

  return {
    ...EMPTY_FILTER,
    keywords,
    categories,
    finishes,
    maxPrice: /under|below|less than|upto|up to/.test(normalized) ? price : null,
    minPrice: /over|above|more than/.test(normalized) ? price : null,
    sortBy: /cheap|lowest|low price/.test(normalized) ? 'price' : null,
    sortOrder: /expensive|highest|high price/.test(normalized) ? 'desc' : 'asc',
  };
}

/** Apply a structured filter and stable sorting to the locally stored materials. */
export function filterMaterials(materials: Material[], filter: CatalogFilter | null): Material[] {
  if (!filter) return materials;
  const result = materials.filter((material) => {
    const haystack = `${material.sku} ${material.category} ${material.finish} ${material.notes}`.toLowerCase();
    const matchesKeywords = filter.keywords.length === 0 || filter.keywords.every((keyword) => haystack.includes(keyword.toLowerCase()));
    const matchesCategory = filter.categories.length === 0 || filter.categories.some((category) => material.category.toLowerCase().includes(category.toLowerCase()));
    const matchesFinish = filter.finishes.length === 0 || filter.finishes.some((finish) => material.finish.toLowerCase().includes(finish.toLowerCase()));
    const matchesMin = filter.minPrice === null || material.sheetPrice >= filter.minPrice;
    const matchesMax = filter.maxPrice === null || material.sheetPrice <= filter.maxPrice;
    return matchesKeywords && matchesCategory && matchesFinish && matchesMin && matchesMax;
  });

  return [...result].sort((a, b) => {
    if (filter.sortBy === 'price') return (a.sheetPrice - b.sheetPrice) * (filter.sortOrder === 'desc' ? -1 : 1);
    if (filter.sortBy === 'sku') return a.sku.localeCompare(b.sku) * (filter.sortOrder === 'desc' ? -1 : 1);
    if (filter.sortBy === 'recent') return (b.updatedAt - a.updatedAt) * (filter.sortOrder === 'desc' ? -1 : 1);
    return b.updatedAt - a.updatedAt;
  });
}
