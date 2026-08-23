import type { CatalogFilter, Material } from '../types';

const GROQ_MODEL = import.meta.env.VITE_GROQ_MODEL || 'qwen/qwen3.6-27b';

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

/** Build a useful local filter when no Groq key is configured or the request fails. */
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

/** Pull a JSON object out of a model response that may contain extra prose. */
function extractJson(text: string): unknown {
  const match = text.match(/\{[\s\S]*\}/);
  return match ? JSON.parse(match[0]) : null;
}

/** Ask Groq to turn a natural-language query into the catalog filter schema. */
export async function parseCatalogQueryWithGroq(apiKey: string, query: string): Promise<CatalogFilter> {
  if (!apiKey.trim() || !query.trim()) return EMPTY_FILTER;

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey.trim()}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      temperature: 0,
      messages: [
        {
          role: 'system',
          content:
            'Convert a material catalog search into JSON only. Use this exact shape: {"keywords":[],"categories":[],"finishes":[],"minPrice":null,"maxPrice":null,"sortBy":null,"sortOrder":"asc"}. Prices are numbers in INR. sortBy must be price, sku, recent, or null.',
        },
        { role: 'user', content: query },
      ],
    }),
  });

  if (!response.ok) throw new Error('Groq request failed');
  const data = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
  const raw = data.choices?.[0]?.message?.content ?? '';
  const parsed = extractJson(raw) as Partial<CatalogFilter> | null;
  if (!parsed) return localCatalogFilter(query);

  return {
    ...EMPTY_FILTER,
    ...parsed,
    keywords: Array.isArray(parsed.keywords) ? parsed.keywords.map(String) : [],
    categories: Array.isArray(parsed.categories) ? parsed.categories.map(String) : [],
    finishes: Array.isArray(parsed.finishes) ? parsed.finishes.map(String) : [],
    minPrice: typeof parsed.minPrice === 'number' ? parsed.minPrice : null,
    maxPrice: typeof parsed.maxPrice === 'number' ? parsed.maxPrice : null,
    sortBy: parsed.sortBy === 'price' || parsed.sortBy === 'sku' || parsed.sortBy === 'recent' ? parsed.sortBy : null,
    sortOrder: parsed.sortOrder === 'desc' ? 'desc' : 'asc',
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
