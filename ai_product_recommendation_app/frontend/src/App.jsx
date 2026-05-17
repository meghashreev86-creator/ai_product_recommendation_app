import React, { useEffect, useMemo, useState } from 'react';
import { ShoppingCart, Sparkles } from 'lucide-react';
import Home from './pages/Home';
import Login from './pages/Login';
import LegalModal from './components/LegalModal';

function storageKey(prefix, user) {
  return `${prefix}_${user?.id || 'guest'}`;
}

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'));
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [legalModalType, setLegalModalType] = useState('');
  const [cartItems, setCartItems] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [orders, setOrders] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [privacyPrefs, setPrivacyPrefs] = useState({
    cookies: true,
    personalization: true,
    marketing: false
  });

  const cartCount = useMemo(() => cartItems.reduce((sum, item) => sum + item.quantity, 0), [cartItems]);

  useEffect(() => {
    const storedPrefs = JSON.parse(localStorage.getItem('privacy_prefs') || 'null');
    if (storedPrefs) setPrivacyPrefs(storedPrefs);
  }, []);

  useEffect(() => {
    localStorage.setItem('privacy_prefs', JSON.stringify(privacyPrefs));
  }, [privacyPrefs]);

  useEffect(() => {
    const cart = JSON.parse(localStorage.getItem(storageKey('cart', user)) || '[]');
    const wishlist = JSON.parse(localStorage.getItem(storageKey('wishlist', user)) || '[]');
    const ordersData = JSON.parse(localStorage.getItem(storageKey('orders', user)) || '[]');
    const activity = JSON.parse(localStorage.getItem(storageKey('activity', user)) || '[]');
    setCartItems(Array.isArray(cart) ? cart : []);
    setWishlistIds(Array.isArray(wishlist) ? wishlist : []);
    setOrders(Array.isArray(ordersData) ? ordersData : []);
    setRecentActivity(Array.isArray(activity) ? activity : []);
  }, [user]);

  useEffect(() => {
    localStorage.setItem(storageKey('cart', user), JSON.stringify(cartItems));
  }, [cartItems, user]);

  useEffect(() => {
    localStorage.setItem(storageKey('wishlist', user), JSON.stringify(wishlistIds));
  }, [wishlistIds, user]);

  useEffect(() => {
    localStorage.setItem(storageKey('orders', user), JSON.stringify(orders));
  }, [orders, user]);

  useEffect(() => {
    localStorage.setItem(storageKey('activity', user), JSON.stringify(recentActivity));
  }, [recentActivity, user]);

  function scrollToSection(sectionId) {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function addActivity(action, product) {
    const entry = {
      id: `a_${Date.now()}`,
      action,
      productId: product?.id || '',
      productName: product?.name || '',
      timestamp: new Date().toISOString()
    };
    setRecentActivity(prev => [entry, ...prev].slice(0, 30));
  }

  function handleLogout() {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    setIsLoginOpen(false);
  }

  function addToCart(product, quantity = 1) {
    const safeQty = Math.max(1, Number(quantity) || 1);
    setCartItems(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + safeQty } : item);
      }
      return [...prev, { product, quantity: safeQty }];
    });
    addActivity('Added to cart', product);
  }

  function updateCartQuantity(productId, quantity) {
    const safeQty = Math.max(1, Number(quantity) || 1);
    setCartItems(prev => prev.map(item => item.product.id === productId ? { ...item, quantity: safeQty } : item));
  }

  function removeFromCart(productId) {
    const removed = cartItems.find(item => item.product.id === productId);
    setCartItems(prev => prev.filter(item => item.product.id !== productId));
    if (removed) addActivity('Removed from cart', removed.product);
  }

  function toggleWishlist(product) {
    setWishlistIds(prev => {
      if (prev.includes(product.id)) {
        addActivity('Removed from wishlist', product);
        return prev.filter(id => id !== product.id);
      }
      addActivity('Added to wishlist', product);
      return [...prev, product.id];
    });
  }

  function placeOrder() {
    if (!cartItems.length) return;
    const newOrder = {
      id: `o_${Date.now()}`,
      items: cartItems,
      total: cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
      createdAt: new Date().toISOString(),
      status: 'Placed'
    };
    setOrders(prev => [newOrder, ...prev]);
    cartItems.forEach(item => addActivity('Ordered product', item.product));
    setCartItems([]);
  }

  function openLoginModal() {
    setIsLoginOpen(true);
  }

  return (
    <div className="app-shell">
      <nav className="nav">
        <button className="brand" onClick={() => scrollToSection('hero')}>
          <Sparkles size={24} />
          AI Recommend
        </button>
        <div className="nav-actions">
          <button onClick={() => scrollToSection('products')}>Products</button>
          <button onClick={() => scrollToSection('about')}>About</button>
          <button onClick={() => scrollToSection('dashboard')}>Dashboard</button>
          <button onClick={() => scrollToSection('contact')}>Contact Us</button>
          <button className="cart-btn" onClick={() => scrollToSection('cart')}>
            <ShoppingCart size={16} />
            Cart
            <span className="cart-count">{cartCount}</span>
          </button>
          {!user ? (
            <button className="primary" onClick={openLoginModal}>Login</button>
          ) : (
            <button onClick={handleLogout}>Logout ({user.name})</button>
          )}
        </div>
      </nav>

      <Home
        user={user}
        cartItems={cartItems}
        wishlistIds={wishlistIds}
        orders={orders}
        recentActivity={recentActivity}
        onRequestLogin={openLoginModal}
        onAddToCart={addToCart}
        onToggleWishlist={toggleWishlist}
        onPlaceOrder={placeOrder}
        onRemoveFromCart={removeFromCart}
        onUpdateCartQuantity={updateCartQuantity}
        onAddActivity={addActivity}
        onLogout={handleLogout}
        onOpenLegalModal={setLegalModalType}
        onNavigate={scrollToSection}
      />

      <Login
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onAuthSuccess={loggedInUser => {
          localStorage.setItem('user', JSON.stringify(loggedInUser));
          setUser(loggedInUser);
          setIsLoginOpen(false);
        }}
      />

      <LegalModal
        type={legalModalType}
        prefs={privacyPrefs}
        onPrefsChange={setPrivacyPrefs}
        onClose={() => setLegalModalType('')}
      />
    </div>
  );
}
