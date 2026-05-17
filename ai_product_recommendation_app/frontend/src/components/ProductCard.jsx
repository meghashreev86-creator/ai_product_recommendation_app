import React from 'react';
import { Heart, ShoppingCart, Star } from 'lucide-react';

function getReviewCount(product) {
  if (product.reviewCount) return product.reviewCount;
  return Math.max(12, Math.round((Number(product.rating) || 4) * 43));
}

function renderStars(rating) {
  const rounded = Math.round(Number(rating) || 0);
  return Array.from({ length: 5 }, (_, index) => (
    <Star key={index} size={14} fill={index < rounded ? 'currentColor' : 'none'} />
  ));
}

export default function ProductCard({ product, isWishlisted, onToggleWishlist, onAddToCart, onView }) {
  return (
    <article className="card product-card-minimal" onClick={onView}>
      <div className="card-image-wrap">
        <img src={product.image} alt={product.name} />
        <button
          className={`icon-btn wish-btn ${isWishlisted ? 'active' : ''}`}
          onClick={event => {
            event.stopPropagation();
            onToggleWishlist();
          }}
          aria-label="Toggle wishlist"
        >
          <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="card-content">
        <span className="category-pill">{product.category}</span>
        <h3>{product.name}</h3>
        <p className="price">₹{Number(product.price).toLocaleString('en-IN')}</p>
        <div className="rating-row">
          <span className="stars">{renderStars(product.rating)}</span>
          <small>{Number(product.rating).toFixed(1)} ({getReviewCount(product)})</small>
        </div>

        <div className="card-actions">
          <button
            className="icon-btn"
            onClick={event => {
              event.stopPropagation();
              onAddToCart();
            }}
            aria-label="Add to cart"
          >
            <ShoppingCart size={16} />
          </button>
          <button
            onClick={event => {
              event.stopPropagation();
              onView();
            }}
          >
            View
          </button>
        </div>
      </div>
    </article>
  );
}
