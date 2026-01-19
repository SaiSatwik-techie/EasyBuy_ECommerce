import './Home.css'
import React, { useRef } from 'react'
import Carousel from '../../Components/Navbar/Carousel/Carousel'
import CategoryCard from '../../Components/CategoryCard.jsx'
import SearchBar from '../../Components/SearchBar.jsx'
import { useEffect, useState } from 'react'
import ProductCard from '../../Components/ProductCard.jsx'
import { useLazyLoadProducts, useIntersectionObserver } from '../../hooks/useLazyLoad'
import { ProductSkeleton, CategorySkeleton, ProductSkeletonGrid, CategorySkeletonGrid } from '../../Components/SkeletonLoader'

function Home() {
    const [storeProducts, setStoreProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchActive, setSearchActive] = useState(false);
    const [filterInfo, setFilterInfo] = useState(null);
    const loadMoreRef = useRef(null);
    
    // Use lazy loading hook
    const { visibleProducts, hasMore, loadMore } = useLazyLoadProducts(
        searchActive ? filteredProducts : storeProducts, 
        12
    );
    const shouldLoadMore = useIntersectionObserver(loadMoreRef);

    // Load more products when scroll reaches bottom
    useEffect(() => {
        if (shouldLoadMore && hasMore) {
            loadMore();
        }
    }, [shouldLoadMore, hasMore, loadMore]);

    // Fetch products once on component mount from dummyjson API
    useEffect(() => {
        async function getProducts() {
            try {
                setIsLoading(true);
                console.log('Fetching products...');
                
                // Fetch products from dummyjson API with shorter timeout
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 4000); // 4 second timeout (reduced from 10s)
                
                const response = await fetch('https://dummyjson.com/products?limit=100', {
                    signal: controller.signal,
                    headers: { 'Accept': 'application/json' }
                });
                clearTimeout(timeoutId);
                
                if (!response.ok) {
                    throw new Error(`API responded with status: ${response.status}`);
                }
                
                const data = await response.json();
                const products = data.products || [];
                
                if (!products || products.length === 0) {
                    throw new Error('No products returned from API');
                }
                
                console.log('✓ Products loaded:', products.length);
                setStoreProducts(products);
                setFilteredProducts(products);
            } catch (error) {
                console.warn('⚠️ Using fallback products:', error.message);
                
                // Fallback: Use sample products immediately
                const fallbackProducts = [
                    {
                        id: 1,
                        title: 'Wireless Headphones',
                        category: 'electronics',
                        price: 99.99,
                        rating: 4.5,
                        stock: 15,
                        discountPercentage: 10,
                        thumbnail: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300',
                        description: 'Premium wireless headphones with noise cancellation'
                    },
                    {
                        id: 2,
                        title: 'Smart Watch',
                        category: 'electronics',
                        price: 199.99,
                        rating: 4.8,
                        stock: 8,
                        discountPercentage: 5,
                        thumbnail: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300',
                        description: 'Advanced smartwatch with health tracking'
                    },
                    {
                        id: 3,
                        title: 'Running Shoes',
                        category: 'clothing',
                        price: 129.99,
                        rating: 4.6,
                        stock: 20,
                        discountPercentage: 15,
                        thumbnail: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300',
                        description: 'Comfortable running shoes for all terrains'
                    },
                    {
                        id: 4,
                        title: 'Coffee Maker',
                        category: 'kitchen',
                        price: 79.99,
                        rating: 4.4,
                        stock: 12,
                        discountPercentage: 8,
                        thumbnail: 'https://images.unsplash.com/photo-1517668808822-9ebb02ae2a0e?w=300',
                        description: 'Programmable coffee maker with timer'
                    },
                    {
                        id: 5,
                        title: 'Yoga Mat',
                        category: 'sports',
                        price: 39.99,
                        rating: 4.7,
                        stock: 25,
                        discountPercentage: 12,
                        thumbnail: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=300',
                        description: 'Premium non-slip yoga mat'
                    },
                    {
                        id: 6,
                        title: 'Phone Case',
                        category: 'accessories',
                        price: 19.99,
                        rating: 4.3,
                        stock: 3,
                        discountPercentage: 20,
                        thumbnail: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=300',
                        description: 'Protective phone case with impact protection'
                    }
                ];
                
                setStoreProducts(fallbackProducts);
                setFilteredProducts(fallbackProducts);
                console.log('✓ Fallback products loaded:', fallbackProducts.length);
            } finally {
                setIsLoading(false);
            }
        }
        getProducts();
    }, []);

    const handleSearch = (results, filters) => {
        setFilteredProducts(results);
        setSearchActive(true);
        setFilterInfo(filters);
    };

    return (
        <>
            <Carousel/>
            <div className='home-container'>
                {/* Search Bar */}
                <SearchBar onSearch={handleSearch} allProducts={storeProducts} />

                {/* Search Results Info */}
                {searchActive && (
                    <div className='search-results-info'>
                        <p>
                            Found <strong>{filteredProducts.length}</strong> product{filteredProducts.length !== 1 ? 's' : ''} 
                            {filterInfo?.searchTerm && ` matching "${filterInfo.searchTerm}"`}
                            {filterInfo?.category && ` in ${filterInfo.category}`}
                        </p>
                        <button 
                            className='clear-search-btn'
                            onClick={() => {
                                setSearchActive(false);
                                setFilterInfo(null);
                            }}
                        >
                            ✕ Clear Search
                        </button>
                    </div>
                )}

                {!searchActive && (
                    <section className='categories-section'>
                        <h1>Categories</h1>
                        {isLoading ? (
                            <CategorySkeletonGrid count={5} />
                        ) : (
                            <div className='categories-grid'>
                                <CategoryCard fileName={'food.jpg'} categoryName="Food"/>
                                <CategoryCard fileName={'clothes.jpg'} categoryName="Clothing"/>
                                <CategoryCard fileName={'Electric.jpg'} categoryName="Electronics"/>
                                <CategoryCard fileName={'books.jpg'} categoryName="Books"/>
                                <CategoryCard fileName={'toys.jpg'} categoryName="Toys"/>
                            </div>
                        )}
                    </section>
                )}

                <section className='products-section'>
                    <h1>{searchActive ? 'Search Results' : 'Products'}</h1>
                    {isLoading ? (
                        <ProductSkeletonGrid count={12} />
                    ) : filteredProducts.length === 0 ? (
                        <div className='no-products'>
                            <p>No products found. Try adjusting your search or filters.</p>
                        </div>
                    ) : (
                        <>
                            <div className='products-grid'>
                                {visibleProducts && visibleProducts.length > 0 ? visibleProducts.map((product) => (
                                    <ProductCard key={product._id || product.id} product={product} />
                                )) : (
                                    <p>No visible products to display</p>
                                )}
                            </div>
                            
                            {hasMore && (
                                <div 
                                    ref={loadMoreRef} 
                                    className='load-more-trigger'
                                    style={{ padding: '2rem', textAlign: 'center' }}
                                >
                                    <p className='text-muted-custom'>Scroll to load more products...</p>
                                </div>
                            )}
                        </>
                    )}
                </section>
            </div>
        </>
    )
}

export default Home