// Static lookup of real coordinates for Indian cities that appear in
// HunarHub's entrepreneur data. Avoids depending on a paid geocoding API -
// coordinates are looked up by matching the city name found in an
// entrepreneur's `cityState` string (e.g. "Agra, UP" -> "agra").
// Source: public city-centroid coordinates (approximate city centers).
const CITY_COORDINATES = {
  'agra': [27.1767, 78.0081],
  'jaipur': [26.9124, 75.7873],
  'khurja': [28.2544, 77.8511],
  'kutch': [23.7337, 69.8597],
  'bhuj': [23.2420, 69.6669],
  'saharanpur': [29.9640, 77.5460],
  'varanasi': [25.3176, 82.9739],
  'hyderabad': [17.3850, 78.4867],
  'ahmedabad': [23.0225, 72.5714],
  'guwahati': [26.1445, 91.7362],
  'lucknow': [26.8467, 80.9462],
  'kanpur': [26.4499, 80.3319],
  'kanchipuram': [12.8342, 79.7036],
  'kolkata': [22.5726, 88.3639],
  'new delhi': [28.6139, 77.2090],
  'delhi': [28.7041, 77.1025],
  'udaipur': [24.5854, 73.7125],
  'pune': [18.5204, 73.8567],
  'moradabad': [28.8386, 78.7733],
  'bhagalpur': [25.2425, 86.9842],
  'aligarh': [27.8974, 78.0880],
  'srinagar': [34.0837, 74.7973],
  'kochi': [9.9312, 76.2673],
  'kolhapur': [16.7050, 74.2433],
  'mumbai': [19.0760, 72.8777],
  'chennai': [13.0827, 80.2707],
  'bengaluru': [12.9716, 77.5946],
  'bangalore': [12.9716, 77.5946],
  'surat': [21.1702, 72.8311],
};

// Approximate geographic center of India - used only as a last-resort
// fallback so the map never silently drops an entrepreneur with an
// unrecognized city string.
const INDIA_CENTROID = [22.3511, 78.6677];

/**
 * Resolves [lat, lng] for a free-text "City, State" string by matching
 * the first recognizable city name inside it.
 */
function resolveCityCoordinates(cityState) {
  if (!cityState) return INDIA_CENTROID;
  const normalized = cityState.toLowerCase();
  for (const [city, coords] of Object.entries(CITY_COORDINATES)) {
    if (normalized.includes(city)) return coords;
  }
  return INDIA_CENTROID;
}

module.exports = { resolveCityCoordinates, CITY_COORDINATES, INDIA_CENTROID };
