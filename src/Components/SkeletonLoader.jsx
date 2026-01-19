import './SkeletonLoader.css';

/**
 * Skeleton Loader Component
 * Shows as a placeholder while content loads
 */
export function ProductSkeleton() {
  return (
    <div className='skeleton-product-card'>
      <div className='skeleton skeleton-image'></div>
      <div className='skeleton-body'>
        <div className='skeleton skeleton-title'></div>
        <div className='skeleton skeleton-text'></div>
        <div className='skeleton skeleton-text short'></div>
        <div className='skeleton skeleton-button'></div>
      </div>
    </div>
  );
}

export function CategorySkeleton() {
  return (
    <div className='skeleton-category-card'>
      <div className='skeleton skeleton-image'></div>
    </div>
  );
}

/**
 * Show multiple skeletons
 */
export function ProductSkeletonGrid({ count = 12 }) {
  return (
    <div className='products-grid'>
      {Array.from({ length: count }).map((_, idx) => (
        <ProductSkeleton key={idx} />
      ))}
    </div>
  );
}

export function CategorySkeletonGrid({ count = 5 }) {
  return (
    <div className='categories-grid'>
      {Array.from({ length: count }).map((_, idx) => (
        <CategorySkeleton key={idx} />
      ))}
    </div>
  );
}