/**
 * Advanced caching system for API requests
 * Implements memory cache, IndexedDB persistence, and automatic invalidation
 */

import type { Product, Review } from "./types";

// Cache configuration
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes default cache duration
const MEMORY_CACHE_SIZE = 100; // Maximum items in memory cache

// Type definitions
type CacheEntry<T> = {
  data: T;
  timestamp: number;
  expiresAt: number;
};

type CacheMap<T> = Map<string, CacheEntry<T>>;

// Memory cache
const productCache: CacheMap<Product> = new Map();
const productsCache: CacheMap<Product[]> = new Map();
const reviewsCache: CacheMap<Review[]> = new Map();

/**
 * Get an item from cache
 * @param cache The cache to retrieve from
 * @param key The cache key
 * @returns The cached item or null if not found or expired
 */
function getFromCache<T>(cache: CacheMap<T>, key: string): T | null {
  const entry = cache.get(key);
  
  if (!entry) return null;
  
  // Check if entry has expired
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return null;
  }
  
  return entry.data;
}

/**
 * Store an item in cache
 * @param cache The cache to store in
 * @param key The cache key
 * @param data The data to cache
 * @param duration Optional custom cache duration in ms
 */
function setInCache<T>(cache: CacheMap<T>, key: string, data: T, duration = CACHE_DURATION): void {
  // Ensure cache doesn't grow too large
  if (cache.size >= MEMORY_CACHE_SIZE) {
    // Remove oldest entry
    const oldestKey = cache.keys().next().value;
    if (oldestKey) {
      cache.delete(oldestKey);
    }
  }
  
  const now = Date.now();
  cache.set(key, {
    data,
    timestamp: now,
    expiresAt: now + duration
  });
  
  // Also persist to IndexedDB if in browser
  if (typeof window !== 'undefined') {
    try {
      persistToIndexedDB(key, {
        data,
        timestamp: now,
        expiresAt: now + duration
      });
    } catch (e) {
      console.warn('Failed to persist to IndexedDB:', e);
    }
  }
}

/**
 * Persist cache entry to IndexedDB
 */
async function persistToIndexedDB<T>(key: string, entry: CacheEntry<T>): Promise<void> {
  if (typeof window === 'undefined') return;
  
  try {
    const dbRequest = indexedDB.open('apiCache', 1);
    
    dbRequest.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains('cache')) {
        db.createObjectStore('cache');
      }
    };
    
    dbRequest.onsuccess = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      const transaction = db.transaction(['cache'], 'readwrite');
      const store = transaction.objectStore('cache');
      store.put(entry, key);
    };
  } catch (e) {
    console.warn('IndexedDB not available:', e);
  }
}

/**
 * Load cache from IndexedDB on startup
 */
async function loadCacheFromIndexedDB(): Promise<void> {
  if (typeof window === 'undefined') return;
  
  try {
    const dbRequest = indexedDB.open('apiCache', 1);
    
    dbRequest.onsuccess = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      const transaction = db.transaction(['cache'], 'readonly');
      const store = transaction.objectStore('cache');
      const request = store.getAll();
      
      request.onsuccess = () => {
        const entries = request.result;
        const now = Date.now();
        
        // Load non-expired entries into memory cache
        entries.forEach((entry: CacheEntry<any> & { key: string }) => {
          if (entry.expiresAt > now) {
            if (entry.key.startsWith('product:')) {
              productCache.set(entry.key, entry);
            } else if (entry.key.startsWith('products:')) {
              productsCache.set(entry.key, entry);
            } else if (entry.key.startsWith('reviews:')) {
              reviewsCache.set(entry.key, entry);
            }
          }
        });
      };
    };
  } catch (e) {
    console.warn('Failed to load cache from IndexedDB:', e);
  }
}

/**
 * Clear expired cache entries
 */
function clearExpiredCache(): void {
  const now = Date.now();
  
  // Clear memory cache
  [productCache, productsCache, reviewsCache].forEach(cache => {
    for (const [key, entry] of cache.entries()) {
      if (entry.expiresAt <= now) {
        cache.delete(key);
      }
    }
  });
  
  // Clear IndexedDB
  if (typeof window !== 'undefined') {
    try {
      const dbRequest = indexedDB.open('apiCache', 1);
      
      dbRequest.onsuccess = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        const transaction = db.transaction(['cache'], 'readwrite');
        const store = transaction.objectStore('cache');
        const request = store.openCursor();
        
        request.onsuccess = (event) => {
          const cursor = (event.target as IDBRequest).result;
          if (cursor) {
            const entry = cursor.value;
            if (entry.expiresAt <= now) {
              cursor.delete();
            }
            cursor.continue();
          }
        };
      };
    } catch (e) {
      console.warn('Failed to clear expired cache from IndexedDB:', e);
    }
  }
}

/**
 * Invalidate specific cache entries
 * @param pattern Regex pattern to match cache keys to invalidate
 */
function invalidateCache(pattern: RegExp): void {
  [productCache, productsCache, reviewsCache].forEach(cache => {
    for (const key of cache.keys()) {
      if (pattern.test(key)) {
        cache.delete(key);
      }
    }
  });
  
  // Also invalidate in IndexedDB
  if (typeof window !== 'undefined') {
    try {
      const dbRequest = indexedDB.open('apiCache', 1);
      
      dbRequest.onsuccess = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        const transaction = db.transaction(['cache'], 'readwrite');
        const store = transaction.objectStore('cache');
        const request = store.getAllKeys();
        
        request.onsuccess = () => {
          const keys = request.result;
          const transaction = db.transaction(['cache'], 'readwrite');
          const store = transaction.objectStore('cache');
          
          keys.forEach((key) => {
            if (typeof key === 'string' && pattern.test(key)) {
              store.delete(key);
            }
          });
        };
      };
    } catch (e) {
      console.warn('Failed to invalidate cache in IndexedDB:', e);
    }
  }
}

// Initialize cache
if (typeof window !== 'undefined') {
  loadCacheFromIndexedDB();
  
  // Set up periodic cache cleanup
  setInterval(clearExpiredCache, 60 * 1000); // Clean up every minute
}

// Export cache functions
export const cache = {
  getProduct: (id: string): Product | null => getFromCache(productCache, `product:${id}`),
  setProduct: (id: string, data: Product): void => setInCache(productCache, `product:${id}`, data),
  getProducts: (key: string): Product[] | null => getFromCache(productsCache, `products:${key}`),
  setProducts: (key: string, data: Product[]): void => setInCache(productsCache, `products:${key}`, data),
  getReviews: (productId: string): Review[] | null => getFromCache(reviewsCache, `reviews:${productId}`),
  setReviews: (productId: string, data: Review[]): void => setInCache(reviewsCache, `reviews:${productId}`, data),
  invalidate: invalidateCache,
  clear: (): void => {
    productCache.clear();
    productsCache.clear();
    reviewsCache.clear();
  }
}; 