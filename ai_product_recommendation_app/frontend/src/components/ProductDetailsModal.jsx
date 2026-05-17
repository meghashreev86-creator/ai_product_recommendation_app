import React, { useEffect, useState } from 'react';
import { ArrowLeft, Heart, ShoppingCart } from 'lucide-react';

export default function ProductDetailsModal({ product, isWishlisted, onClose, onAddToCart, onToggleWishlist }) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product]);

  if (!product) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel product-modal" onClick={event => event.stopPropagation()}>
        <button className="back-btn" onClick={onClose}>
          <ArrowLeft size={16} />
          Back
        </button>

        <div className="product-detail-grid">
          <div className="zoom-image-wrap">
            <img src={product.image} alt={product.name} />
          </div>

          <div className="product-detail-content">
            <h2>{product.name}</h2>
            <p>{product.description}</p>
            <p><strong>Price:</strong> ₹{Number(product.price).toLocaleString('en-IN')}</p>
            <p><strong>Rating:</strong> {Number(product.rating).toFixed(1)} / 5</p>
            <p><strong>Category:</strong> {product.category}</p>
            <p><strong>Brand:</strong> {product.brand}</p>
            <p><strong>Stock Availability:</strong> {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}</p>
            <p><strong>Tags:</strong> {(product.tags || []).join(', ') || 'N/A'}</p>
            <p><strong>Recommendation Reason:</strong> {product.reason || 'Recommended for your shopping pattern'}</p>

            <div className="quantity-row">
              <label htmlFor="qty">Quantity</label>
              <input
                id="qty"
                type="number"
                min="1"
                max={Math.max(1, Number(product.stock) || 1)}
                value={quantity}
                onChange={event => setQuantity(Math.max(1, Number(event.target.value) || 1))}
              />
            </div>

            <div className="detail-actions">
              <button className="primary" onClick={() => onAddToCart(product, quantity)}>
                <ShoppingCart size={16} />
                Add to Cart
              </button>
              <button onClick={() => onToggleWishlist(product)} className={isWishlisted ? 'wish-active' : ''}>
                <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
                {isWishlisted ? 'Added to Wishlist' : 'Add to Wishlist'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
