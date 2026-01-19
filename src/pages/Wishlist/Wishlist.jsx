import React from 'react';
import { useWishlist } from '../../contexts/WishlistContext';
import './Wishlist.css';

// Step 1: Import necessary components
// We need Button from react-bootstrap for the remove button
import Button from 'react-bootstrap/Button';
import Card from 'react-bootstrap/Card';

// Step 2: Create the main Wishlist component
const Wishlist = () => {
  // Step 3: Use the wishlist hook to access wishlist data and functions
  // This gives us access to items, removeFromWishlist, clearWishlist, etc.
  const { items, removeFromWishlist, clearWishlist } = useWishlist();

  // Step 4: Handle the remove item function
  // This function will be called when user clicks remove button
  const handleRemoveFromWishlist = (id) => {
    removeFromWishlist(id);
  };

  // Step 5: Handle clear entire wishlist
  const handleClearWishlist = () => {
    clearWishlist();
  };

  return (
    // Step 6: Main container with CSS class for styling
    <div className="wishlist-container">
      {/* Step 7: Page header */}
      <div className="wishlist-header">
        <h1>My Wishlist</h1>
        {/* Step 8: Show item count and clear button if items exist */}
        {items.length > 0 && (
          <div className="wishlist-actions">
            <span className="item-count">{items.length} item{items.length !== 1 ? 's' : ''}</span>
            <Button variant="outline-danger" onClick={handleClearWishlist}>
              Clear All
            </Button>
          </div>
        )}
      </div>

      {/* Step 9: Check if wishlist is empty */}
      {items.length === 0 ? (
        // Step 10: Empty state - show message when no items
        <div className="empty-wishlist">
          <h3>Your wishlist is empty</h3>
          <p>Add items you love to your wishlist to keep track of them!</p>
        </div>
      ) : (
        // Step 11: Grid layout for wishlist items
        // Using Bootstrap's grid system (row and col classes)
        <div className="wishlist-grid">
          {/* Step 12: Map through each wishlist item */}
          {items.map((item) => (
            // Step 13: Each item in a column (responsive grid)
            <div key={item.id} className="wishlist-item-col">
              {/* Step 14: Card component for each wishlist item */}
              <Card className="wishlist-card">
                {/* Step 15: Product image */}
                <Card.Img
                  variant="top"
                  src={item.thumbnail}
                  alt={item.title}
                  className="wishlist-item-image"
                />

                {/* Step 16: Card body with product details */}
                <Card.Body className="wishlist-card-body">
                  {/* Step 17: Product title */}
                  <Card.Title className="wishlist-item-title">
                    {item.title}
                  </Card.Title>

                  {/* Step 18: Product price */}
                  <Card.Text className="wishlist-item-price">
                    ${item.price}
                  </Card.Text>

                  {/* Step 19: Remove button */}
                  <Button
                    variant="outline-danger"
                    size="sm"
                    onClick={() => handleRemoveFromWishlist(item.id)}
                    className="remove-from-wishlist-btn"
                  >
                    Remove from Wishlist
                  </Button>
                </Card.Body>
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Step 20: Export the component so it can be imported elsewhere
export default Wishlist;