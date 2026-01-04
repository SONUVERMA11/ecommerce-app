import React, { useState, useEffect, useMemo, useCallback } from 'react';

// Product Card Component
const ProductCard = ({ product, onAddToCart, isInCart }) => {
  const [isAdding, setIsAdding] = useState(false);
  
  const handleAddToCart = () => {
    setIsAdding(true);
    onAddToCart(product);
    setTimeout(() => setIsAdding(false), 600);
  };
  
  const inStock = product.stock > 0;
  
  return (
    <div className="product-card">
      <div className="product-image-container">
        <img 
          src={product.thumbnail || product.image} 
          alt={product.title} 
          className="product-image"
        />
        <div className={`stock-badge ${inStock ? 'in-stock' : 'out-stock'}`}>
          {inStock ? 'IN STOCK' : 'OUT OF STOCK'}
        </div>
      </div>
      
      <div className="product-info">
        <div className="product-category">{product.category}</div>
        <h3 className="product-title">{product.title}</h3>
        <div className="product-footer">
          <span className="product-price">${product.price.toFixed(2)}</span>
          <button 
            className={`add-to-cart-btn ${!inStock ? 'disabled' : ''} ${isAdding ? 'adding' : ''}`}
            onClick={handleAddToCart}
            disabled={!inStock}
          >
            {isAdding ? '✓' : '+'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Cart Item Component
const CartItem = ({ item, onUpdateQuantity, onRemove }) => {
  const handleDecrease = () => {
    if (item.quantity > 1) {
      onUpdateQuantity(item.id, item.quantity - 1);
    } else {
      onRemove(item.id);
    }
  };
  
  const handleIncrease = () => {
    if (item.quantity < item.stock) {
      onUpdateQuantity(item.id, item.quantity + 1);
    }
  };
  
  return (
    <div className="cart-item">
      <img src={item.thumbnail || item.image} alt={item.title} className="cart-item-image" />
      <div className="cart-item-details">
        <div className="cart-item-title">{item.title}</div>
        <div className="cart-item-price">${item.price.toFixed(2)}</div>
      </div>
      <div className="cart-item-controls">
        <div className="quantity-controls">
          <button onClick={handleDecrease} className="qty-btn">−</button>
          <span className="quantity">{item.quantity}</span>
          <button 
            onClick={handleIncrease} 
            className="qty-btn"
            disabled={item.quantity >= item.stock}
          >+</button>
        </div>
        <button onClick={() => onRemove(item.id)} className="remove-btn">×</button>
      </div>
    </div>
  );
};

// Main App Component
export default function EcommerceApp() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortOrder, setSortOrder] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  // Load products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch('https://dummyjson.com/products?limit=20');
        const data = await response.json();
        setProducts(data.products);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching products:', error);
        setLoading(false);
      }
    };
    
    fetchProducts();
  }, []);
  
  // Load cart from localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);
  
  // Save cart to localStorage
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);
  
  // Get unique categories
  const categories = useMemo(() => {
    const cats = [...new Set(products.map(p => p.category))];
    return cats.sort();
  }, [products]);
  
  // Filter and sort products
  const filteredProducts = useMemo(() => {
    let filtered = products;
    
    // Search by name
    if (searchQuery) {
      filtered = filtered.filter(p => 
        p.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }
    
    // Sort by price
    if (sortOrder === 'asc') {
      filtered = [...filtered].sort((a, b) => a.price - b.price);
    } else if (sortOrder === 'desc') {
      filtered = [...filtered].sort((a, b) => b.price - a.price);
    }
    
    return filtered;
  }, [products, searchQuery, selectedCategory, sortOrder]);
  
  // Cart operations
  const addToCart = useCallback((product) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      if (existingItem) {
        if (existingItem.quantity < product.stock) {
          return prevCart.map(item =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        }
        return prevCart;
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  }, []);
  
  const updateQuantity = useCallback((productId, newQuantity) => {
    setCart(prevCart =>
      prevCart.map(item =>
        item.id === productId
          ? { ...item, quantity: Math.min(newQuantity, item.stock) }
          : item
      )
    );
  }, []);
  
  const removeFromCart = useCallback((productId) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  }, []);
  
  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSortOrder('');
  };
  
  // Cart totals
  const cartTotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }, [cart]);
  
  const cartItemCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0);
  }, [cart]);
  
  const hasActiveFilters = searchQuery || selectedCategory !== 'all' || sortOrder;
  
  return (
    <div className="app">
      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          background: #fafafa;
          color: #1a1a1a;
        }
        
        .app {
          min-height: 100vh;
        }
        
        /* Header */
        .header {
          background: #1a1a1a;
          color: white;
          padding: 2rem;
          position: sticky;
          top: 0;
          z-index: 100;
          box-shadow: 0 2px 20px rgba(0,0,0,0.1);
        }
        
        .header-content {
          max-width: 1400px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .logo {
          font-size: 2rem;
          font-weight: 900;
          letter-spacing: -0.02em;
          background: linear-gradient(135deg, #ffffff 0%, #a0a0a0 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        
        .cart-button {
          background: white;
          color: #1a1a1a;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 50px;
          font-weight: 700;
          font-size: 0.95rem;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          transition: all 0.2s ease;
          position: relative;
        }
        
        .cart-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(255,255,255,0.2);
        }
        
        .cart-count {
          background: #ff4444;
          color: white;
          border-radius: 50%;
          width: 20px;
          height: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: 900;
        }
        
        /* Filters */
        .filters {
          max-width: 1400px;
          margin: 2rem auto;
          padding: 0 2rem;
        }
        
        .filters-grid {
          display: grid;
          grid-template-columns: 1fr auto auto;
          gap: 1rem;
          align-items: end;
        }
        
        .filter-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        
        .filter-label {
          font-size: 0.75rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #666;
        }
        
        .search-input {
          padding: 0.875rem 1.25rem;
          border: 2px solid #e0e0e0;
          border-radius: 12px;
          font-size: 1rem;
          transition: all 0.2s ease;
          background: white;
          width: 100%;
        }
        
        .search-input:focus {
          outline: none;
          border-color: #1a1a1a;
          box-shadow: 0 0 0 4px rgba(26,26,26,0.05);
        }
        
        .filter-select {
          padding: 0.875rem 1.25rem;
          border: 2px solid #e0e0e0;
          border-radius: 12px;
          font-size: 1rem;
          background: white;
          cursor: pointer;
          transition: all 0.2s ease;
          font-weight: 500;
          min-width: 200px;
        }
        
        .filter-select:focus {
          outline: none;
          border-color: #1a1a1a;
          box-shadow: 0 0 0 4px rgba(26,26,26,0.05);
        }
        
        .sort-buttons {
          display: flex;
          gap: 0.5rem;
        }
        
        .sort-btn {
          padding: 0.875rem 1.5rem;
          border: 2px solid #e0e0e0;
          background: white;
          border-radius: 12px;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .sort-btn:hover {
          border-color: #1a1a1a;
        }
        
        .sort-btn.active {
          background: #1a1a1a;
          color: white;
          border-color: #1a1a1a;
        }
        
        .clear-filters-btn {
          padding: 0.875rem 1.5rem;
          border: 2px solid #ff4444;
          background: white;
          color: #ff4444;
          border-radius: 12px;
          font-size: 0.875rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        
        .clear-filters-btn:hover {
          background: #ff4444;
          color: white;
        }
        
        /* Products Grid */
        .products-section {
          max-width: 1400px;
          margin: 2rem auto;
          padding: 0 2rem;
        }
        
        .products-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 2rem;
          animation: fadeIn 0.5s ease;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .product-card {
          background: white;
          border-radius: 16px;
          overflow: hidden;
          transition: all 0.3s ease;
          cursor: pointer;
          border: 2px solid transparent;
        }
        
        .product-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 40px rgba(0,0,0,0.1);
          border-color: #1a1a1a;
        }
        
        .product-image-container {
          position: relative;
          aspect-ratio: 1;
          overflow: hidden;
          background: #f5f5f5;
        }
        
        .product-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s ease;
        }
        
        .product-card:hover .product-image {
          transform: scale(1.05);
        }
        
        .stock-badge {
          position: absolute;
          top: 1rem;
          right: 1rem;
          padding: 0.375rem 0.875rem;
          border-radius: 50px;
          font-size: 0.7rem;
          font-weight: 900;
          letter-spacing: 0.05em;
        }
        
        .stock-badge.in-stock {
          background: #00ff88;
          color: #1a1a1a;
        }
        
        .stock-badge.out-stock {
          background: #ff4444;
          color: white;
        }
        
        .product-info {
          padding: 1.5rem;
        }
        
        .product-category {
          font-size: 0.7rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          color: #999;
          margin-bottom: 0.5rem;
        }
        
        .product-title {
          font-size: 1.1rem;
          font-weight: 700;
          margin-bottom: 1rem;
          line-height: 1.3;
          color: #1a1a1a;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        
        .product-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        
        .product-price {
          font-size: 1.5rem;
          font-weight: 900;
          color: #1a1a1a;
        }
        
        .add-to-cart-btn {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          border: 2px solid #1a1a1a;
          background: #1a1a1a;
          color: white;
          font-size: 1.5rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .add-to-cart-btn:hover:not(.disabled) {
          transform: scale(1.1);
          background: white;
          color: #1a1a1a;
        }
        
        .add-to-cart-btn.disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }
        
        .add-to-cart-btn.adding {
          background: #00ff88;
          border-color: #00ff88;
          color: #1a1a1a;
        }
        
        /* Empty State */
        .empty-state {
          text-align: center;
          padding: 4rem 2rem;
          animation: fadeIn 0.5s ease;
        }
        
        .empty-state h3 {
          font-size: 2rem;
          font-weight: 900;
          margin-bottom: 1rem;
          color: #1a1a1a;
        }
        
        .empty-state p {
          font-size: 1.1rem;
          color: #666;
        }
        
        /* Loading */
        .loading {
          text-align: center;
          padding: 4rem 2rem;
          font-size: 1.5rem;
          font-weight: 700;
          color: #666;
        }
        
        /* Cart Sidebar */
        .cart-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.5);
          z-index: 200;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.3s ease;
        }
        
        .cart-overlay.open {
          opacity: 1;
          pointer-events: all;
        }
        
        .cart-sidebar {
          position: fixed;
          top: 0;
          right: 0;
          width: 100%;
          max-width: 480px;
          height: 100%;
          background: white;
          z-index: 201;
          transform: translateX(100%);
          transition: transform 0.3s ease;
          display: flex;
          flex-direction: column;
          box-shadow: -10px 0 40px rgba(0,0,0,0.2);
        }
        
        .cart-sidebar.open {
          transform: translateX(0);
        }
        
        .cart-header {
          padding: 2rem;
          border-bottom: 2px solid #f0f0f0;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #1a1a1a;
          color: white;
        }
        
        .cart-title {
          font-size: 1.5rem;
          font-weight: 900;
          letter-spacing: -0.02em;
        }
        
        .close-cart-btn {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          border: 2px solid white;
          background: transparent;
          color: white;
          font-size: 1.5rem;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .close-cart-btn:hover {
          background: white;
          color: #1a1a1a;
        }
        
        .cart-items {
          flex: 1;
          overflow-y: auto;
          padding: 2rem;
        }
        
        .cart-item {
          display: flex;
          gap: 1rem;
          padding: 1rem;
          background: #fafafa;
          border-radius: 12px;
          margin-bottom: 1rem;
          transition: all 0.2s ease;
        }
        
        .cart-item:hover {
          background: #f0f0f0;
        }
        
        .cart-item-image {
          width: 80px;
          height: 80px;
          object-fit: cover;
          border-radius: 8px;
          background: white;
        }
        
        .cart-item-details {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }
        
        .cart-item-title {
          font-weight: 700;
          font-size: 0.95rem;
          margin-bottom: 0.25rem;
          line-height: 1.3;
        }
        
        .cart-item-price {
          font-size: 1.1rem;
          font-weight: 900;
          color: #1a1a1a;
        }
        
        .cart-item-controls {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: flex-end;
          gap: 0.5rem;
        }
        
        .quantity-controls {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: white;
          border-radius: 50px;
          padding: 0.25rem;
        }
        
        .qty-btn {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          border: none;
          background: #1a1a1a;
          color: white;
          font-size: 1.2rem;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
        }
        
        .qty-btn:hover:not(:disabled) {
          transform: scale(1.1);
        }
        
        .qty-btn:disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }
        
        .quantity {
          min-width: 32px;
          text-align: center;
          font-weight: 700;
          font-size: 1rem;
        }
        
        .remove-btn {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          border: 2px solid #ff4444;
          background: white;
          color: #ff4444;
          font-size: 1.5rem;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
        }
        
        .remove-btn:hover {
          background: #ff4444;
          color: white;
        }
        
        .cart-footer {
          padding: 2rem;
          border-top: 2px solid #f0f0f0;
          background: #fafafa;
        }
        
        .cart-total {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }
        
        .total-label {
          font-size: 1.1rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        
        .total-amount {
          font-size: 2rem;
          font-weight: 900;
          color: #1a1a1a;
        }
        
        .checkout-btn {
          width: 100%;
          padding: 1.25rem;
          background: #1a1a1a;
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 1.1rem;
          font-weight: 900;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .checkout-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(0,0,0,0.2);
        }
        
        .empty-cart {
          text-align: center;
          padding: 4rem 2rem;
        }
        
        .empty-cart h3 {
          font-size: 1.5rem;
          font-weight: 900;
          margin-bottom: 1rem;
          color: #1a1a1a;
        }
        
        .empty-cart p {
          font-size: 1rem;
          color: #666;
        }
        
        /* Responsive */
        @media (max-width: 768px) {
          .filters-grid {
            grid-template-columns: 1fr;
          }
          
          .sort-buttons {
            flex-wrap: wrap;
          }
          
          .products-grid {
            grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
            gap: 1rem;
          }
          
          .cart-sidebar {
            max-width: 100%;
          }
        }
      `}</style>
      
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <h1 className="logo">SHOP</h1>
          <button className="cart-button" onClick={() => setIsCartOpen(true)}>
            <span>Cart</span>
            {cartItemCount > 0 && <span className="cart-count">{cartItemCount}</span>}
          </button>
        </div>
      </header>
      
      {/* Filters */}
      <div className="filters">
        <div className="filters-grid">
          <div className="filter-group">
            <label className="filter-label">Search Products</label>
            <input
              type="text"
              className="search-input"
              placeholder="Search by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="filter-group">
            <label className="filter-label">Category</label>
            <select 
              className="filter-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          
          <div className="filter-group">
            <label className="filter-label">Sort by Price</label>
            <div className="sort-buttons">
              <button 
                className={`sort-btn ${sortOrder === 'asc' ? 'active' : ''}`}
                onClick={() => setSortOrder(sortOrder === 'asc' ? '' : 'asc')}
              >
                Low → High
              </button>
              <button 
                className={`sort-btn ${sortOrder === 'desc' ? 'active' : ''}`}
                onClick={() => setSortOrder(sortOrder === 'desc' ? '' : 'desc')}
              >
                High → Low
              </button>
            </div>
          </div>
        </div>
        
        {hasActiveFilters && (
          <div style={{ marginTop: '1rem' }}>
            <button className="clear-filters-btn" onClick={clearFilters}>
              Clear All Filters
            </button>
          </div>
        )}
      </div>
      
      {/* Products */}
      <div className="products-section">
        {loading ? (
          <div className="loading">Loading products...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-state">
            <h3>No Products Found</h3>
            <p>Try adjusting your filters or search query</p>
          </div>
        ) : (
          <div className="products-grid">
            {filteredProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={addToCart}
                isInCart={cart.some(item => item.id === product.id)}
              />
            ))}
          </div>
        )}
      </div>
      
      {/* Cart Sidebar */}
      <div 
        className={`cart-overlay ${isCartOpen ? 'open' : ''}`}
        onClick={() => setIsCartOpen(false)}
      />
      
      <div className={`cart-sidebar ${isCartOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <h2 className="cart-title">Your Cart</h2>
          <button className="close-cart-btn" onClick={() => setIsCartOpen(false)}>
            ×
          </button>
        </div>
        
        <div className="cart-items">
          {cart.length === 0 ? (
            <div className="empty-cart">
              <h3>Your cart is empty</h3>
              <p>Add some products to get started!</p>
            </div>
          ) : (
            cart.map(item => (
              <CartItem
                key={item.id}
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeFromCart}
              />
            ))
          )}
        </div>
        
        {cart.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total">
              <span className="total-label">Total</span>
              <span className="total-amount">${cartTotal.toFixed(2)}</span>
            </div>
            <button className="checkout-btn">Checkout</button>
          </div>
        )}
      </div>
    </div>
  );
}