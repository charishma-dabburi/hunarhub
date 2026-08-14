import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
});

api.interceptors.request.use((config) => {
  try {
    const stored = localStorage.getItem('userInfo');
    if (stored) {
      const { token } = JSON.parse(stored);
      if (token) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
  } catch {
    // Ignore malformed/absent session data
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    error.friendlyMessage =
      error.response?.data?.message || error.message || 'Something went wrong. Please try again.';
    return Promise.reject(error);
  }
);

// ---------------------------------------------------------------------------
// Request Deduplication & In-Memory GET Caching for Instant Navigation
// ---------------------------------------------------------------------------
const originalGet = api.get.bind(api);
const inFlightRequests = new Map();
const getCache = new Map();
const CACHE_TTL = 3 * 60 * 1000; // 3 minutes TTL

api.get = async (url, config = {}) => {
  if (config.skipCache) {
    return originalGet(url, config);
  }

  const authHeader = config.headers?.Authorization || localStorage.getItem('userInfo') || '';
  const cacheKey = `${url}?${new URLSearchParams(config.params || {}).toString()}_${authHeader}`;

  // 1. Check In-Memory Cache
  if (getCache.has(cacheKey)) {
    const { timestamp, response } = getCache.get(cacheKey);
    if (Date.now() - timestamp < CACHE_TTL) {
      return Promise.resolve(JSON.parse(JSON.stringify(response)));
    } else {
      getCache.delete(cacheKey);
    }
  }

  // 2. Request Deduplication (prevent duplicate simultaneous requests)
  if (inFlightRequests.has(cacheKey)) {
    const res = await inFlightRequests.get(cacheKey);
    return JSON.parse(JSON.stringify(res));
  }

  // 3. Network Request
  const promise = originalGet(url, config)
    .then((res) => {
      getCache.set(cacheKey, {
        timestamp: Date.now(),
        response: JSON.parse(JSON.stringify(res)),
      });
      inFlightRequests.delete(cacheKey);
      return res;
    })
    .catch((err) => {
      inFlightRequests.delete(cacheKey);
      throw err;
    });

  inFlightRequests.set(cacheKey, promise);
  const res = await promise;
  return JSON.parse(JSON.stringify(res));
};

// Invalidate cache on mutations (POST, PUT, DELETE, PATCH)
const clearCache = () => getCache.clear();
api.clearCache = clearCache;

const originalPost = api.post.bind(api);
api.post = async (...args) => {
  clearCache();
  return originalPost(...args);
};

const originalPut = api.put.bind(api);
api.put = async (...args) => {
  clearCache();
  return originalPut(...args);
};

const originalDelete = api.delete.bind(api);
api.delete = async (...args) => {
  clearCache();
  return originalDelete(...args);
};

const originalPatch = api.patch.bind(api);
api.patch = async (...args) => {
  clearCache();
  return originalPatch(...args);
};

export default api;
