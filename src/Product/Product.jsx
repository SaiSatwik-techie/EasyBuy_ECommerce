import './Product.css';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../contexts/CartContext';
import { useWishlist } from '../contexts/WishlistContext';

function Product() {
    const {id} = useParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const { addToWishlist, isInWishlist } = useWishlist();
    const [productData, setProductData] = useState(null);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    const [selectedImage, setSelectedImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState('description');

    useEffect(() => {
        async function productDetails() {
            try {
                setIsLoading(true);
                setError(null);
                // Fetch from dummyjson API
                const response = await fetch(`https://dummyjson.com/products/${id}`);
                if (!response.ok) throw new Error('Product not found');
                const product = await response.json();
                setProductData(product);
                
                // Fetch related products from same category
                try {
                    const relatedRes = await fetch(`https://dummyjson.com/products/category/${product.category}?limit=5`);
                    const relatedData = await relatedRes.json();
                    const related = relatedData.products?.filter(p => p.id !== product.id) || [];
                    setRelatedProducts(related.slice(0, 4));
                } catch (err) {
                    console.warn('Could not fetch related products:', err);
                    setRelatedProducts([]);
                }
            } catch (err) {
                console.error('Error fetching product:', err);
                setError('Failed to load product details');
            } finally {
                setIsLoading(false);
            }
        }
        productDetails();
    }, [id]);

    const renderStars = (rating) => {
        const stars = [];
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;

        for (let i = 0; i < fullStars; i++) {
            stars.push('⭐');
        }
        if (hasHalfStar) {
            stars.push('⭐');
        }
        return stars.join('');
    };

    // Show loading state
    if (isLoading) {
        return (
            <div className='productPage' style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '600px' }}>
                <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '1.1rem', color: 'var(--text-light)' }}>Loading product details...</p>
                </div>
            </div>
        );
    }

    // Show error state
    if (error || !productData) {
        return (
            <div className='productPage' style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '600px' }}>
                <div style={{ textAlign: 'center' }}>
                    <p style={{ fontSize: '1.1rem', color: 'var(--danger)' }}>{error || 'Product not found'}</p>
                    <button onClick={() => navigate('/')} className='add-to-cart-btn' style={{ marginTop: '20px' }}>
                        Back to Home
                    </button>
                </div>
            </div>
        );
    }

    const discountPercent = productData.discountPercentage ? Math.round(productData.discountPercentage) : 0;
    const productName = productData.title || productData.name;
    const productRating = productData.rating || productData.ratings?.average || 0;
    const productImages = productData.images || [productData.thumbnail];

    return (
        <>
            <div className='productPage'>
                {/* Main Product Section */}
                <div className='product-main-section'>
                    <div className='productImagesDiv'>
                        {/* Main Image */}
                        <div className='main-image-container'>
                            <img
                                src={productImages[selectedImage]}
                                alt={productName}
                                loading="lazy"
                            />
                            {discountPercent > 0 && (
                                <div className='product-discount-badge'>-{discountPercent}%</div>
                            )}
                        </div>

                        {/* Thumbnail Images */}
                        <div className='image-thumbnails'>
                            {productImages.map((img, index) => (
                                <img
                                    key={index}
                                    src={img}
                                    alt={`Thumbnail ${index + 1}`}
                                    className={`thumbnail ${selectedImage === index ? 'active' : ''}`}
                                    onClick={() => setSelectedImage(index)}
                                    loading="lazy"
                                />
                            ))}
                        </div>
                    </div>

                    <div className='productInfoDiv'>
                        <h1 className='product-title'>{productName}</h1>
                        
                        <div className='product-rating'>
                            <span className='stars'>{renderStars(productRating)}</span>
                            <span className='rating-text'>({productRating.toFixed(1)} out of 5)</span>
                        </div>

                        <div className='product-price-section'>
                            <span className='product-price'>${productData.price.toFixed(2)}</span>
                            {discountPercent > 0 && (
                                <span className='original-price'>${(productData.price / (1 - discountPercent / 100)).toFixed(2)}</span>
                            )}
                        </div>

                        <div className='product-meta'>
                            <span className='meta-item'>🏷️ Category: {productData.category}</span>
                            <span className={`meta-item ${productData.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                                {productData.stock > 0 ? `✓ In Stock (${productData.stock} available)` : '✗ Out of Stock'}
                            </span>
                        </div>

                        <div className='quantity-selector'>
                            <span>Quantity:</span>
                            <button
                                className='quantity-btn'
                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                            >
                                −
                            </button>
                            <input
                                type='number'
                                className='quantity-input'
                                value={quantity}
                                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                                min='1'
                                max={productData.stock}
                            />
                            <button
                                className='quantity-btn'
                                onClick={() => setQuantity(Math.min(productData.stock, quantity + 1))}
                            >
                                +
                            </button>
                        </div>

                        <div className='product-actions'>
                            <button 
                                className='add-to-cart-btn'
                                onClick={() => addToCart(productData, quantity)}
                                disabled={productData.stock === 0}
                            >
                                🛒 Add to Cart - ${(productData.price * quantity).toFixed(2)}
                            </button>
                            <button 
                                className='wishlist-btn'
                                onClick={() => addToWishlist(productData)}
                            >
                                {isInWishlist(productData.id) ? '❤️ Remove from Wishlist' : '🤍 Add to Wishlist'}
                            </button>
                        </div>

                        <div className='product-benefits'>
                            <div className='benefit'>✓ Free Shipping</div>
                            <div className='benefit'>✓ 30-Day Returns</div>
                            <div className='benefit'>✓ Secure Payment</div>
                        </div>
                    </div>
                </div>

                {/* Tabs Section */}
                <div className='product-tabs-section'>
                    <div className='tabs-header'>
                        <button 
                            className={`tab-btn ${activeTab === 'description' ? 'active' : ''}`}
                            onClick={() => setActiveTab('description')}
                        >
                            Description
                        </button>
                        <button 
                            className={`tab-btn ${activeTab === 'specifications' ? 'active' : ''}`}
                            onClick={() => setActiveTab('specifications')}
                        >
                            Specifications
                        </button>
                        <button 
                            className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
                            onClick={() => setActiveTab('reviews')}
                        >
                            Reviews
                        </button>
                    </div>

                    <div className='tabs-content'>
                        {activeTab === 'description' && (
                            <div className='tab-pane'>
                                <h3>About this product</h3>
                                <p>{productData.description}</p>
                            </div>
                        )}

                        {activeTab === 'specifications' && (
                            <div className='tab-pane'>
                                <h3>Product Specifications</h3>
                                <div className='spec-grid'>
                                    <div className='spec-item'>
                                        <span className='spec-label'>Category:</span>
                                        <span className='spec-value'>{productData.category}</span>
                                    </div>
                                    <div className='spec-item'>
                                        <span className='spec-label'>Price:</span>
                                        <span className='spec-value'>${productData.price.toFixed(2)}</span>
                                    </div>
                                    <div className='spec-item'>
                                        <span className='spec-label'>Discount:</span>
                                        <span className='spec-value'>{discountPercent}%</span>
                                    </div>
                                    <div className='spec-item'>
                                        <span className='spec-label'>Stock:</span>
                                        <span className='spec-value'>{productData.stock} units</span>
                                    </div>
                                    <div className='spec-item'>
                                        <span className='spec-label'>Rating:</span>
                                        <span className='spec-value'>{productRating.toFixed(1)} / 5</span>
                                    </div>
                                    <div className='spec-item'>
                                        <span className='spec-label'>SKU:</span>
                                        <span className='spec-value'>PRD-{productData._id?.substring(0, 8)}</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        {activeTab === 'reviews' && (
                            <div className='tab-pane'>
                                <h3>Customer Reviews</h3>
                                <p style={{ color: 'var(--text-light)', marginBottom: '20px' }}>
                                    This product has an average rating of <strong>{productRating.toFixed(1)}</strong> out of 5 stars
                                </p>
                                <div className='review-summary'>
                                    <div className='rating-bar'>
                                        <span>5 ★</span>
                                        <div className='bar'><div style={{ width: '60%' }}></div></div>
                                        <span>60%</span>
                                    </div>
                                    <div className='rating-bar'>
                                        <span>4 ★</span>
                                        <div className='bar'><div style={{ width: '25%' }}></div></div>
                                        <span>25%</span>
                                    </div>
                                    <div className='rating-bar'>
                                        <span>3 ★</span>
                                        <div className='bar'><div style={{ width: '10%' }}></div></div>
                                        <span>10%</span>
                                    </div>
                                    <div className='rating-bar'>
                                        <span>2 ★</span>
                                        <div className='bar'><div style={{ width: '3%' }}></div></div>
                                        <span>3%</span>
                                    </div>
                                    <div className='rating-bar'>
                                        <span>1 ★</span>
                                        <div className='bar'><div style={{ width: '2%' }}></div></div>
                                        <span>2%</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Related Products */}
                {relatedProducts.length > 0 && (
                    <div className='related-products-section'>
                        <h2>Related Products</h2>
                        <div className='related-products-grid'>
                            {relatedProducts.map(product => (
                                <div 
                                    key={product.id} 
                                    className='related-product-card'
                                    onClick={() => navigate(`/Product/${product.id}`)}
                                >
                                    <img src={product.thumbnail || product.images?.[0]} alt={product.name} />
                                    <h4>{(product.name || product.title).substring(0, 25)}...</h4>
                                    <p>${product.price.toFixed(2)}</p>
                                    <div className='related-rating'>⭐ {(product.ratings?.average || product.rating || 0).toFixed(1)}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </>
    )
}

export default Product;
