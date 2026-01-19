import React, { useState } from 'react';
import './SearchBar.css';

function SearchBar({ onSearch, allProducts = [] }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    minPrice: '',
    maxPrice: '',
    minRating: ''
  });
  const [showFilters, setShowFilters] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  // Get unique categories
  const categories = [...new Set(allProducts.map(p => p.category))];

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);

    if (value.trim()) {
      const filtered = allProducts
        .filter(p => 
          p.title.toLowerCase().includes(value.toLowerCase()) ||
          p.description.toLowerCase().includes(value.toLowerCase())
        )
        .slice(0, 5);
      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    performSearch();
  };

  const performSearch = () => {
    let results = allProducts;

    // Text search
    if (searchTerm.trim()) {
      results = results.filter(p =>
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (filters.category) {
      results = results.filter(p => p.category === filters.category);
    }

    // Price filter
    if (filters.minPrice) {
      results = results.filter(p => p.price >= parseFloat(filters.minPrice));
    }
    if (filters.maxPrice) {
      results = results.filter(p => p.price <= parseFloat(filters.maxPrice));
    }

    // Rating filter
    if (filters.minRating) {
      results = results.filter(p => p.rating >= parseFloat(filters.minRating));
    }

    setSuggestions([]);
    onSearch(results, { searchTerm, ...filters });
  };

  const handleSuggestionClick = (product) => {
    setSearchTerm(product.title);
    setSuggestions([]);
    const results = allProducts.filter(p => p.id === product.id);
    onSearch(results, { searchTerm: product.title, ...filters });
  };

  const resetFilters = () => {
    setSearchTerm('');
    setFilters({
      category: '',
      minPrice: '',
      maxPrice: '',
      minRating: ''
    });
    setSuggestions([]);
    onSearch(allProducts, { searchTerm: '', category: '', minPrice: '', maxPrice: '', minRating: '' });
  };

  return (
    <div className='search-container'>
      <form className='search-form' onSubmit={handleSearch}>
        <div className='search-input-wrapper'>
          <input
            type='text'
            className='search-input'
            placeholder='Search products, brands, categories...'
            value={searchTerm}
            onChange={handleSearchChange}
          />
          <button type='submit' className='search-btn'>
            🔍 Search
          </button>
          <button 
            type='button' 
            className={`filter-toggle ${showFilters ? 'active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            ⚙️ Filters
          </button>
        </div>

        {/* Suggestions Dropdown */}
        {suggestions.length > 0 && (
          <div className='suggestions-dropdown'>
            {suggestions.map(product => (
              <div 
                key={product.id} 
                className='suggestion-item'
                onClick={() => handleSuggestionClick(product)}
              >
                <img src={product.thumbnail} alt={product.title} />
                <div className='suggestion-content'>
                  <p className='suggestion-title'>{product.title}</p>
                  <p className='suggestion-price'>${product.price}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Filter Section */}
        {showFilters && (
          <div className='filters-section'>
            <div className='filters-grid'>
              <div className='filter-group'>
                <label>Category</label>
                <select 
                  name='category' 
                  value={filters.category}
                  onChange={handleFilterChange}
                >
                  <option value=''>All Categories</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className='filter-group'>
                <label>Min Price</label>
                <input 
                  type='number' 
                  name='minPrice'
                  placeholder='Min'
                  value={filters.minPrice}
                  onChange={handleFilterChange}
                />
              </div>

              <div className='filter-group'>
                <label>Max Price</label>
                <input 
                  type='number' 
                  name='maxPrice'
                  placeholder='Max'
                  value={filters.maxPrice}
                  onChange={handleFilterChange}
                />
              </div>

              <div className='filter-group'>
                <label>Min Rating</label>
                <select 
                  name='minRating'
                  value={filters.minRating}
                  onChange={handleFilterChange}
                >
                  <option value=''>All Ratings</option>
                  <option value='3'>3+ Stars</option>
                  <option value='4'>4+ Stars</option>
                  <option value='4.5'>4.5+ Stars</option>
                </select>
              </div>
            </div>

            <div className='filter-actions'>
              <button 
                type='button'
                className='apply-filters-btn'
                onClick={performSearch}
              >
                Apply Filters
              </button>
              <button 
                type='button'
                className='reset-filters-btn'
                onClick={resetFilters}
              >
                Reset All
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}

export default SearchBar;
