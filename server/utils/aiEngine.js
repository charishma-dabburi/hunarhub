// Lightweight, dependency-free "AI" features. No paid LLM/API calls -
// these use deterministic keyword extraction and template generation.
// Documented here (and in the API docstrings) rather than presented as
// true machine learning, to be transparent about how they work.

const CRAFT_KEYWORDS = {
  pottery: ['pottery', 'clay', 'terracotta', 'ceramic'],
  leather: ['leather', 'chappal', 'chappals', 'footwear', 'shoes', 'sandals'],
  tailoring: ['tailoring', 'stitching', 'clothes', 'garment', 'tailor'],
  handicrafts: ['handicraft', 'handicrafts', 'craft', 'crafts'],
  furniture: ['furniture', 'wood', 'woodwork', 'carving', 'carved'],
  bamboo: ['bamboo', 'cane', 'wicker'],
  jewellery: ['jewellery', 'jewelry', 'ornament', 'earrings', 'necklace'],
  painting: ['painting', 'art', 'canvas', 'mural'],
  handloom: ['handloom', 'saree', 'sari', 'weave', 'weaving', 'textile', 'textiles', 'fabric'],
};

/**
 * Extracts a price ceiling/floor, a location, and a craft keyword from a
 * free-text query, returning structured filters compatible with the
 * existing GET /api/products query params (search/category/location/
 * minPrice/maxPrice/minRating).
 *
 * knownLocations / knownCategories are passed in from the caller (real DB
 * values) so this stays data-driven rather than hardcoding assumptions.
 */
function parseSearchQuery(rawQuery, { knownLocations = [], knownCategories = [] } = {}) {
  let text = ` ${rawQuery.toLowerCase().trim()} `;
  const result = {};

  const underMatch = text.match(/(?:under|below|less than|cheaper than)\s*(?:rs\.?|₹|inr)?\s*(\d+)/i);
  if (underMatch) {
    result.maxPrice = Number(underMatch[1]);
    text = text.replace(underMatch[0], ' ');
  }
  const overMatch = text.match(/(?:above|over|more than|costlier than)\s*(?:rs\.?|₹|inr)?\s*(\d+)/i);
  if (overMatch) {
    result.minPrice = Number(overMatch[1]);
    text = text.replace(overMatch[0], ' ');
  }

  const ratingMatch = text.match(/(\d(?:\.\d)?)\s*(?:\+|star)/i);
  if (ratingMatch) {
    result.minRating = Number(ratingMatch[1]);
    text = text.replace(ratingMatch[0], ' ');
  }

  for (const loc of knownLocations) {
    const cityPart = loc.split(',')[0].trim().toLowerCase();
    if (cityPart && text.includes(cityPart)) {
      result.location = loc;
      text = text.replace(new RegExp(cityPart, 'i'), ' ');
      break;
    }
  }

  for (const cat of knownCategories) {
    if (text.includes(cat.name.toLowerCase())) {
      result.category = cat._id;
      text = text.replace(new RegExp(cat.name, 'i'), ' ');
      break;
    }
  }
  if (!result.category) {
    for (const [keyword, synonyms] of Object.entries(CRAFT_KEYWORDS)) {
      const hit = synonyms.find((s) => text.includes(s));
      if (hit) {
        const match = knownCategories.find((c) => c.name.toLowerCase().includes(keyword));
        if (match) result.category = match._id;
        text = text.replace(new RegExp(hit, 'i'), ' ');
        break;
      }
    }
  }

  const fillerWords = new Set(['show', 'me', 'find', 'in', 'a', 'an', 'the', 'for', 'with', 'please', 'i', 'want', 'need', 'looking']);
  const remaining = text.split(/\s+/).filter((w) => w && !fillerWords.has(w)).join(' ').trim();
  if (remaining) result.search = remaining;

  return result;
}

const FEATURE_BANK = {
  pottery: ["Hand-thrown on a traditional potter's wheel", 'Finished with natural, food-safe glazes', 'Each piece is unique due to the handmade process'],
  leather: ['Crafted from genuine, ethically-sourced leather', 'Hand-stitched for durability', 'Develops a natural patina with age'],
  tailoring: ['Made-to-measure for a precise fit', 'Finished with reinforced stitching', 'Fabric sourced from trusted regional mills'],
  handicrafts: ['Entirely handmade using traditional techniques', 'No two pieces are exactly alike', 'Supports generational craft knowledge'],
  furniture: ['Solid wood construction', 'Hand-carved detailing', 'Finished with a food-safe, non-toxic polish'],
  bamboo: ['Sustainably sourced bamboo', 'Lightweight yet durable', 'Naturally biodegradable materials'],
  jewellery: ['Handcrafted with meticulous attention to detail', 'Uses traditional metalworking techniques', 'A distinctive, one-of-a-kind design'],
  painting: ['Original hand-painted artwork', 'Uses traditional pigments and techniques', 'Signed by the artisan'],
  handloom: ['Woven by hand on a traditional loom', 'Uses natural, breathable fibers', 'Reflects a regional weaving heritage'],
  default: ['Handcrafted with care by a skilled artisan', 'Made using traditional techniques passed down generations', 'A unique, one-of-a-kind piece'],
};

function categoryKeyFromName(categoryName = '') {
  const lower = categoryName.toLowerCase();
  return Object.keys(FEATURE_BANK).find((k) => lower.includes(k)) || 'default';
}

/**
 * Generates a description, feature bullets, SEO title, and SEO keywords
 * from structured product info. Template-based, not a generative model -
 * varies output using the given inputs so it doesn't read as boilerplate.
 */
function generateProductCopy({ name, categoryName, location, material, entrepreneurName }) {
  const key = categoryKeyFromName(categoryName);
  const features = FEATURE_BANK[key];
  const place = location ? ` in ${location}` : '';
  const maker = entrepreneurName ? ` by ${entrepreneurName}` : '';
  const materialPhrase = material ? ` using ${material}` : '';

  const description =
    `Introducing the ${name}, a beautifully handcrafted${categoryName ? ` ${categoryName.toLowerCase()}` : ''} piece made${materialPhrase}${place}${maker}. ` +
    `Every detail reflects genuine craftsmanship and traditional technique, making this a meaningful addition to your home or wardrobe. ` +
    `Own a piece of authentic Indian artistry that supports a real artisan's livelihood.`;

  const seoTitle = `${name} - Handmade ${categoryName || 'Craft'}${location ? ` from ${location.split(',')[0]}` : ''} | HunarHub`;

  const seoKeywordsBase = [name, categoryName, location?.split(',')[0], 'handmade', 'handcrafted', 'artisan', 'India'].filter(Boolean);
  const seoKeywords = [...new Set(seoKeywordsBase.map((k) => k.toLowerCase()))].join(', ');

  return { description, features, seoTitle, seoKeywords };
}

/**
 * Suggests the best-matching real category (from the DB) for a product
 * based on its name/description text, via keyword overlap scoring.
 */
function suggestCategory({ name = '', description = '' }, categories = []) {
  const text = `${name} ${description}`.toLowerCase();
  let best = null;
  let bestScore = 0;

  for (const cat of categories) {
    let score = 0;
    if (text.includes(cat.name.toLowerCase())) score += 5;
    const key = categoryKeyFromName(cat.name);
    if (key !== 'default') {
      const synonyms = CRAFT_KEYWORDS[key] || [];
      score += synonyms.filter((s) => text.includes(s)).length * 2;
    }
    if (score > bestScore) {
      bestScore = score;
      best = cat;
    }
  }

  return { category: best, confidence: bestScore > 0 ? Math.min(bestScore / 6, 1) : 0 };
}

module.exports = { parseSearchQuery, generateProductCopy, suggestCategory };
