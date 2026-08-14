const RECENTLY_VIEWED_KEY = 'hunarhub_recently_viewed';
const MAX_RECENT_ITEMS = 10;

export const recordRecentlyViewed = (product) => {
  if (!product || !product._id) return;
  try {
    const existing = getRecentlyViewed();
    const filtered = existing.filter((item) => item._id !== product._id);
    const itemToStore = {
      _id: product._id,
      name: product.name,
      price: product.price,
      originalPrice: product.originalPrice,
      discount: product.discount,
      images: product.images,
      category: product.category,
      location: product.location,
      averageRating: product.averageRating
    };
    filtered.unshift(itemToStore);
    if (filtered.length > MAX_RECENT_ITEMS) {
      filtered.length = MAX_RECENT_ITEMS;
    }
    localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Failed to record recently viewed product:', error);
  }
};

export const getRecentlyViewed = () => {
  try {
    const stored = localStorage.getItem(RECENTLY_VIEWED_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    return [];
  }
};
