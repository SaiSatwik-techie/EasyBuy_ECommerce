import { useEffect, useState, useCallback } from 'react';

/**
 * Custom hook for lazy loading products using Intersection Observer API
 * Loads products only when they become visible in the viewport
 * 
 * @param {Array} products - Initial products array to lazy load
 * @param {number} batchSize - Number of products to load per scroll
 * @returns {Object} { visibleProducts, hasMore, loadMore }
 */
export function useLazyLoadProducts(products, batchSize = 12) {
  const [visibleProducts, setVisibleProducts] = useState([]);
  const [loadedCount, setLoadedCount] = useState(batchSize);
  const [hasMore, setHasMore] = useState(true);

  // Initialize with first batch
  useEffect(() => {
    if (products.length > 0) {
      setVisibleProducts(products.slice(0, batchSize));
      setLoadedCount(batchSize);
      setHasMore(products.length > batchSize);
    }
  }, [products, batchSize]);

  // Load more products
  const loadMore = useCallback(() => {
    if (loadedCount < products.length) {
      const newCount = Math.min(loadedCount + batchSize, products.length);
      setVisibleProducts(products.slice(0, newCount));
      setLoadedCount(newCount);
      setHasMore(newCount < products.length);
    }
  }, [loadedCount, products, batchSize]);

  return { visibleProducts, hasMore, loadMore };
}

/**
 * Custom hook for Intersection Observer (detects when element enters viewport)
 * Perfect for triggering lazy load, animations, or analytics
 */
export function useIntersectionObserver(ref, options = {}) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        // Optional: stop observing after first intersection
        observer.unobserve(entry.target);
      }
    }, {
      threshold: 0.1,
      ...options
    });

    observer.observe(ref.current);

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [ref, options]);

  return isVisible;
}
