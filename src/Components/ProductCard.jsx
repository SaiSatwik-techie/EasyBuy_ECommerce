import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';
import { Link } from 'react-router-dom';
import { memo } from 'react';
import './ProductCard.css';

function ProductCard({ product }) {
  // Handle both backend and dummyjson field names
  const productId = product._id || product.id;
  const productName = product.name || product.title;
  const productRating = product.ratings?.average || product.rating || 0;
  const discountPercent = product.discount || product.discountPercentage || 0;
  
  // Generate star rating based on rating
  const renderStars = (rating) => {
    const stars = [];
    const roundedRating = Math.round(rating);
    
    for (let i = 0; i < 5; i++) {
      stars.push(
        <span key={i} className={i < roundedRating ? 'star filled' : 'star empty'}>
          ★
        </span>
      );
    }
    return stars;
  };

  return (
    <Link to={`/Product/${productId}`} style={{ textDecoration: 'none' }}>
      <Card className='product-card'>
        {/* Product Image Container */}
        <div className='product-image-container'>
          <Card.Img 
            variant="top" 
            src={product.thumbnail || product.images?.[0] || "holder.js/100px180"} 
            loading="lazy"
            alt={productName}
            className='product-image'
          />
          
          {/* Discount Badge */}
          {discountPercent > 0 && (
            <div className='discount-badge'>
              -{Math.round(discountPercent)}%
            </div>
          )}

          {/* Stock Status Badge */}
          {product.stock && product.stock > 0 ? (
            product.stock < 5 && (
              <div className='stock-badge low-stock'>
                Only {product.stock} left!
              </div>
            )
          ) : (
            <div className='stock-badge out-of-stock'>
              Out of Stock
            </div>
          )}
        </div>

        <Card.Body className='product-body'>
          {/* Product Title */}
          <Card.Title className='product-title'>
            {productName}
          </Card.Title>

          {/* Rating */}
          <div className='product-rating'>
            <div className='stars'>
              {renderStars(productRating)}
            </div>
            <span className='rating-value'>
              {productRating ? productRating.toFixed(1) : 'N/A'}
            </span>
          </div>

          {/* Description */}
          <Card.Text className='product-description'>
            {product.description && product.description.length > 60
              ? product.description.substring(0, 60) + '...'
              : product.description}
          </Card.Text>

          {/* Category */}
          <Card.Text className='product-category'>
            <span className='category-badge'>{product.category}</span>
          </Card.Text>

          {/* Price */}
          <div className='product-price'>
            <span className='price-current'>
              ${product.price.toFixed(2)}
            </span>
            {discountPercent > 0 && (
              <span className='price-original'>
                ${(product.price / (1 - discountPercent / 100)).toFixed(2)}
              </span>
            )}
          </div>

          {/* Add to Cart Button */}
          <Button 
            variant="primary" 
            className='add-to-cart-btn'
            disabled={product.stock === 0}
          >
            {product.stock === 0 ? 'Out of Stock' : 'View Details'}
          </Button>
        </Card.Body>
      </Card>
    </Link>
  );
}

export default memo(ProductCard);