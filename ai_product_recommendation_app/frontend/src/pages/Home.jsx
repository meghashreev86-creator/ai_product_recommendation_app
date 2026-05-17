import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  BrainCircuit,
  UserRoundCheck,
  ShieldCheck,
  Zap,
  Facebook,
  Instagram,
  Linkedin,
  Twitter,
  ShoppingCart,
  Heart,
  PackageCheck
} from 'lucide-react';
import { api } from '../utils/api';
import ProductCard from '../components/ProductCard';
import ProductDetailsModal from '../components/ProductDetailsModal';

const dashboardTabs = ['Overview', 'Recommendations', 'My Orders', 'Wishlist', 'Profile', 'Settings', 'Logout'];

function formatCurrency(value) {
  return `₹${Number(value).toLocaleString('en-IN')}`;
}

function formatDate(dateString) {
  return new Date(dateString).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export default function Home({
  user,
  cartItems,
  wishlistIds,
  orders,
  recentActivity,
  onRequestLogin,
  onAddToCart,
  onToggleWishlist,
  onPlaceOrder,
  onRemoveFromCart,
  onUpdateCartQuantity,
  onAddActivity,
  onLogout,
  onOpenLegalModal,
  onNavigate
}) {
  const [allProducts, setAllProducts] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [todaysRecommendations, setTodaysRecommendations] = useState([]);
  const [algorithm, setAlgorithm] = useState('');
  const [search, setSearch] = useState('');
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [dashboardTab, setDashboardTab] = useState('Overview');
  const [isLoading, setIsLoading] = useState(true);

  async function loadData() {
    setIsLoading(true);
    try {
      const [products, rec, today] = await Promise.all([
        api('/products'),
        api(`/recommendations/${user?.id || 'guest'}?limit=8`),
        api('/recommendations/popular/all?limit=6')
      ]);
      setAllProducts(products || []);
      setRecommendations(rec?.recommendations || []);
      setAlgorithm(rec?.algorithm || 'Hybrid recommendation model');
      setTodaysRecommendations(today || []);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadData().catch(console.error);
  }, [user]);

  const reasonMap = useMemo(
    () => Object.fromEntries(recommendations.map(item => [item.id, item.reason || 'Recommended based on your activity'])),
    [recommendations]
  );

  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return allProducts;
    return allProducts.filter(product => {
      const haystack = [
        product.name,
        product.category,
        product.brand,
        ...(product.tags || [])
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [allProducts, search]);

  const displayProducts = useMemo(() => {
    if (showAllProducts) return filteredProducts;
    return filteredProducts.slice(0, 8);
  }, [filteredProducts, showAllProducts]);

  const wishlistProducts = useMemo(
    () => allProducts.filter(product => wishlistIds.includes(product.id)),
    [allProducts, wishlistIds]
  );

  const cartTotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cartItems]
  );

  const dashboardStats = useMemo(() => {
    const productsViewed = recentActivity.filter(entry => entry.action.toLowerCase().includes('view')).length;
    return {
      totalRecommendations: recommendations.length,
      productsViewed,
      wishlistItems: wishlistIds.length,
      ordersPlaced: orders.length
    };
  }, [recommendations, recentActivity, wishlistIds, orders]);

  function openProductDetails(product) {
    const withReason = {
      ...product,
      reason: product.reason || reasonMap[product.id] || 'Recommended by our hybrid ML model'
    };
    setSelectedProduct(withReason);
    onAddActivity('Viewed product details', product);
  }

  function handleDashboardTab(tab) {
    if (tab === 'Logout') {
      onLogout();
      setDashboardTab('Overview');
      return;
    }
    setDashboardTab(tab);
  }

  return (
    <main>
      <section className="hero" id="hero">
        <div>
          <span className="hero-badge">Machine Learning Shopping Assistant</span>
          <h1>AI Powered Product Recommendation Using Machine Learning</h1>
          <p>
            Our hybrid recommendation engine combines user behavior, content similarity, and popularity signals
            to deliver personalized product suggestions in real time.
          </p>
          <button className="primary" onClick={onRequestLogin}>Login to Personalize</button>
        </div>
        <div className="hero-metrics card">
          <h3>Model Metrics</h3>
          <div className="metrics-list">
            <div><span>RMSE</span><strong>0.843</strong></div>
            <div><span>Precision@10</span><strong>0.718</strong></div>
            <div><span>NDCG@10</span><strong>0.697</strong></div>
          </div>
        </div>
      </section>

      <section className="container search-section">
        <div className="search-box">
          <Search size={18} />
          <input
            value={search}
            placeholder="Search by name, category, brand, tags..."
            onChange={event => setSearch(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Enter') event.preventDefault();
            }}
          />
          <button onClick={() => setShowAllProducts(true)}>Search</button>
        </div>
      </section>

      <section className="container" id="products">
        <div className="section-title">
          <h2>Products</h2>
          <span>{filteredProducts.length} results</span>
        </div>
        {isLoading ? (
          <div className="card info-banner">Loading products...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="card info-banner">No products found</div>
        ) : (
          <>
            <div className="grid">
              {displayProducts.map(product => (
                <ProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleWishlist={() => onToggleWishlist(product)}
                  onAddToCart={() => onAddToCart(product, 1)}
                  onView={() => openProductDetails(product)}
                />
              ))}
            </div>
            {filteredProducts.length > 8 && (
              <div className="center-row">
                <button onClick={() => setShowAllProducts(prev => !prev)}>
                  {showAllProducts ? 'Show Less' : 'View All'}
                </button>
              </div>
            )}
          </>
        )}
      </section>

      <section className="container">
        <div className="section-title">
          <h2>Recommended For You</h2>
          <span>{algorithm}</span>
        </div>
        <div className="grid compact-grid">
          {recommendations.slice(0, 4).map(product => (
            <div className="card mini-card" key={product.id} onClick={() => openProductDetails(product)}>
              <img src={product.image} alt={product.name} />
              <div>
                <h4>{product.name}</h4>
                <p>{formatCurrency(product.price)}</p>
                <small>{product.reason || 'Personalized recommendation'}</small>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container">
        <div className="section-title">
          <h2>Today&apos;s Recommendations</h2>
          <span>Trending now</span>
        </div>
        <div className="grid compact-grid">
          {todaysRecommendations.map(product => (
            <div className="card mini-card" key={product.id} onClick={() => openProductDetails(product)}>
              <img src={product.image} alt={product.name} />
              <div>
                <h4>{product.name}</h4>
                <p>{formatCurrency(product.price)}</p>
                <small>{product.category}</small>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container about-section" id="about">
        <div className="about-image-wrap">
          <img
            src="https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1000&q=80"
            alt="AI recommendation"
          />
        </div>
        <div className="about-content">
          <h2>About Us</h2>
          <p>
            AI Recommend is an intelligent product recommendation platform that uses machine learning to suggest
            the best products based on your preferences and behavior.
          </p>
          <div className="feature-grid">
            <div className="feature-card"><BrainCircuit size={18} /> AI Powered</div>
            <div className="feature-card"><UserRoundCheck size={18} /> Personalized</div>
            <div className="feature-card"><ShieldCheck size={18} /> Secure</div>
            <div className="feature-card"><Zap size={18} /> Fast</div>
          </div>
        </div>
      </section>

      <section className="container" id="dashboard">
        <div className="section-title">
          <h2>Dashboard Overview</h2>
          <span>User analytics and actions</span>
        </div>
        <div className="dashboard-layout">
          <aside className="dashboard-sidebar card">
            {dashboardTabs.map(tab => (
              <button
                key={tab}
                className={`sidebar-btn ${dashboardTab === tab ? 'active' : ''}`}
                onClick={() => handleDashboardTab(tab)}
              >
                {tab}
              </button>
            ))}
          </aside>
          <div className="dashboard-main">
            {(dashboardTab === 'Overview' || dashboardTab === 'Recommendations') && (
              <div className="stats-grid">
                <div className="card stat-card"><p>Total Recommendations</p><h3>{dashboardStats.totalRecommendations}</h3></div>
                <div className="card stat-card"><p>Products Viewed</p><h3>{dashboardStats.productsViewed}</h3></div>
                <div className="card stat-card"><p>Wishlist Items</p><h3>{dashboardStats.wishlistItems}</h3></div>
                <div className="card stat-card"><p>Orders Placed</p><h3>{dashboardStats.ordersPlaced}</h3></div>
              </div>
            )}

            {dashboardTab === 'Overview' && (
              <div className="dashboard-grid">
                <div className="card">
                  <h3>Recommended For You</h3>
                  <ul className="simple-list">
                    {recommendations.slice(0, 5).map(item => (
                      <li key={item.id}>
                        <span>{item.name}</span>
                        <strong>{formatCurrency(item.price)}</strong>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="card">
                  <h3>Recent Activity</h3>
                  <ul className="activity-list">
                    {recentActivity.slice(0, 6).map(entry => (
                      <li key={entry.id}>
                        <span>{entry.action}: {entry.productName || 'N/A'}</span>
                        <small>{formatDate(entry.timestamp)}</small>
                      </li>
                    ))}
                    {recentActivity.length === 0 && <li>No recent activity yet</li>}
                  </ul>
                </div>
              </div>
            )}

            {dashboardTab === 'Recommendations' && (
              <div className="card">
                <h3>Recommendation Queue</h3>
                <ul className="simple-list">
                  {recommendations.map(item => (
                    <li key={item.id}>
                      <span>{item.name}</span>
                      <button onClick={() => openProductDetails(item)}>View</button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {dashboardTab === 'My Orders' && (
              <div className="card">
                <h3>My Orders</h3>
                <ul className="activity-list">
                  {orders.map(order => (
                    <li key={order.id}>
                      <span>{order.id} - {order.status}</span>
                      <small>{formatCurrency(order.total)} • {formatDate(order.createdAt)}</small>
                    </li>
                  ))}
                  {orders.length === 0 && <li>No orders yet</li>}
                </ul>
              </div>
            )}

            {dashboardTab === 'Wishlist' && (
              <div className="card">
                <h3>Wishlist</h3>
                <ul className="simple-list">
                  {wishlistProducts.map(product => (
                    <li key={product.id}>
                      <span>{product.name}</span>
                      <button onClick={() => openProductDetails(product)}>View</button>
                    </li>
                  ))}
                  {wishlistProducts.length === 0 && <li>No wishlist items yet</li>}
                </ul>
              </div>
            )}

            {dashboardTab === 'Profile' && (
              <div className="card">
                <h3>Profile</h3>
                {!user ? (
                  <p>Please login to see profile details.</p>
                ) : (
                  <div className="profile-block">
                    <p><strong>Name:</strong> {user.name}</p>
                    <p><strong>Email:</strong> {user.email}</p>
                    <p><strong>Role:</strong> {user.role}</p>
                  </div>
                )}
              </div>
            )}

            {dashboardTab === 'Settings' && (
              <div className="card">
                <h3>Settings</h3>
                <p>Use Privacy Preferences in footer to manage cookies, personalization, and marketing choices.</p>
                <button onClick={() => onOpenLegalModal('preferences')}>Open Privacy Preferences</button>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="container" id="cart">
        <div className="section-title">
          <h2>Cart</h2>
          <span>{cartItems.reduce((sum, item) => sum + item.quantity, 0)} items</span>
        </div>
        <div className="card">
          {cartItems.length === 0 ? (
            <p>Your cart is empty. Use the cart icon on product cards to add items.</p>
          ) : (
            <>
              <ul className="cart-list">
                {cartItems.map(item => (
                  <li key={item.product.id}>
                    <div>
                      <p>{item.product.name}</p>
                      <small>{formatCurrency(item.product.price)}</small>
                    </div>
                    <div className="cart-actions">
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={event => onUpdateCartQuantity(item.product.id, Number(event.target.value))}
                      />
                      <button onClick={() => onRemoveFromCart(item.product.id)}>Remove</button>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="cart-summary">
                <strong>Total: {formatCurrency(cartTotal)}</strong>
                <button className="primary" onClick={onPlaceOrder}>Place Order</button>
              </div>
            </>
          )}
        </div>
      </section>

      <section className="container footer-section" id="contact">
        <div className="footer-grid">
          <div>
            <h3>Contact Us</h3>
            <p>Email: support@airecommend.local</p>
            <p>Phone: +91 90000 00000</p>
            <p>Address: Bengaluru, India</p>
          </div>
          <div>
            <h3>Quick Links</h3>
            <div className="link-list">
              <button onClick={() => onNavigate('products')}>Products</button>
              <button onClick={() => onNavigate('about')}>About</button>
              <button onClick={() => onNavigate('dashboard')}>Dashboard</button>
              <button onClick={() => onNavigate('contact')}>Contact Us</button>
            </div>
          </div>
          <div>
            <h3>Follow Us</h3>
            <div className="social-links">
              <a href="https://www.facebook.com" target="_blank" rel="noreferrer"><Facebook size={18} /> Facebook</a>
              <a href="https://x.com" target="_blank" rel="noreferrer"><Twitter size={18} /> Twitter/X</a>
              <a href="https://www.instagram.com" target="_blank" rel="noreferrer"><Instagram size={18} /> Instagram</a>
              <a href="https://www.linkedin.com" target="_blank" rel="noreferrer"><Linkedin size={18} /> LinkedIn</a>
            </div>
          </div>
        </div>

        <div className="legal-row">
          <button onClick={() => onOpenLegalModal('privacy')}>Privacy Policy</button>
          <button onClick={() => onOpenLegalModal('terms')}>Terms of Service</button>
          <button onClick={() => onOpenLegalModal('preferences')}>Manage Privacy Preferences</button>
        </div>

        <p className="copyright">© {new Date().getFullYear()} AI Recommend. All rights reserved.</p>
      </section>

      <ProductDetailsModal
        product={selectedProduct}
        isWishlisted={selectedProduct ? wishlistIds.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={(product, quantity) => onAddToCart(product, quantity)}
        onToggleWishlist={product => onToggleWishlist(product)}
      />
    </main>
  );
}
