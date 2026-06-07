import { useEffect, useState } from 'react';
import { FaTimes, FaHeart, FaRegHeart, FaShoppingCart, FaStar } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getProducts, addProductToCart, isWishlisted, toggleWishlistProduct } from '../services/api';
import '../styles/promo-modal.css';

function PromoModal({ promo, isOpen, onClose }) {
  const navigate = useNavigate();
  // Add your carousel images here through `promo.images` in the caller.
  // Example: images: ['/products/a.jpg', '/products/b.jpg', '/products/c.jpg', '/products/d.jpg', '/products/e.jpg', '/products/f.jpg']
  const carouselImages = (promo?.images?.length ? promo.images : promo?.image ? [promo.image] : [])
    .filter(Boolean);

  const slideImages = carouselImages.length > 0
    ? carouselImages
    : [
        '/products/laptops/laptop-1.jpg',
        '/products/fashion/fashion-1.jpg',
        '/products/electronics/electronics-1.jpg',
      ];

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [promoProducts, setPromoProducts] = useState([]);
  const [wishlistState, setWishlistState] = useState({});
  const [loadingPromoProducts, setLoadingPromoProducts] = useState(true);

  useEffect(() => {
    setCurrentImageIndex(0);
  }, [isOpen, slideImages.length]);

  // Fetch 4 products for the promo modal
  useEffect(() => {
    if (!isOpen) return;

    const fetchPromoProducts = async () => {
      try {
        setLoadingPromoProducts(true);
        const allProducts = await getProducts();
        // Only include products from selected categories
        const allowed = new Set([
          'electronics',
          'beauty',
          'mobiles',
          'laptops',
          'watches',
          'jewelry',
          'jewellery',
          'jewellry',
        ]);

        const normalize = (v) => String(v || '')
          .trim()
          .toLowerCase()
          .replace(/&/g, 'and')
          .replace(/[^a-z0-9]/g, '');

        const selectedCategory = normalize(promo?.category || '');
        const filtered = allProducts.filter((p) => {
          const cat = p.category && typeof p.category === 'object' ? p.category.name : p.category;
          const name = normalize(cat || p.categoryName || p.category || '');

          if (selectedCategory === 'beauty') {
            return name === 'beauty';
          }

          return allowed.has(name);
        });

        // Get 4 random products from the allowed set
        const shuffled = filtered.sort(() => Math.random() - 0.5);
        setPromoProducts(shuffled.slice(0, 4));
      } catch (error) {
        console.error('Error fetching promo products:', error);
        setPromoProducts([]);
      } finally {
        setLoadingPromoProducts(false);
      }
    };

    fetchPromoProducts();
  }, [isOpen, promo?.category]);

  // Auto-rotate images every 2 seconds
  useEffect(() => {
    if (!isOpen) return;

    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % slideImages.length);
    }, 1500);

    return () => clearInterval(interval);
  }, [isOpen, slideImages.length]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !promo) return null;

  return (
    <div className="se-promo-modal-overlay" onClick={onClose} role="presentation">
      <div
        className="se-promo-modal-content"
        role="dialog"
        aria-modal="true"
        aria-labelledby="promo-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button className="se-promo-modal-close" onClick={onClose} title="Close" aria-label="Close promo modal">
          <FaTimes />
        </button>

        <div className="se-promo-layout">
          {/* Left Side - Image Carousel */}
          <div className="se-promo-carousel">
            <div className="se-carousel-image-container">
              <div
                className="se-carousel-track"
                style={{ transform: `translateX(-${currentImageIndex * 100}%)` }}
              >
                {slideImages.map((image, index) => (
                  <div className="se-carousel-slide" key={index}>
                    <img
                      src={image}
                      alt={`Promo slide ${index + 1}`}
                      className="se-carousel-image"
                      loading={index === 0 ? 'eager' : 'lazy'}
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/400x500?text=Slide+' + (index + 1);
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Carousel indicators */}
            <div className="se-carousel-indicators">
              {slideImages.map((_, index) => (
                <button
                  key={index}
                  className={`se-indicator ${index === currentImageIndex ? 'active' : ''}`}
                  onClick={() => setCurrentImageIndex(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  aria-pressed={index === currentImageIndex}
                />
              ))}
            </div>
          </div>

          {/* Right Side - Professional Cards */}
          <div className="se-promo-cards-container">
            <div className="se-promo-header">
              <h2 className="se-promo-main-title" id="promo-modal-title">
                {promo.title}
              </h2>
              <p className="se-promo-subtitle">Exclusive offers just for you</p>
            </div>

            <div className="se-promo-cards-grid se-promo-products-grid">
              {loadingPromoProducts ? (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '20px', color: '#666' }}>
                  <p>Loading products...</p>
                </div>
              ) : promoProducts.length > 0 ? (
                promoProducts.map((product) => {
                  const price = Number(product.finalPrice ?? product.price ?? 0);
                  const originalPrice = Number(product.originalPrice ?? price);
                  const stock = Number(product.stockQuantity ?? product.stock ?? 0);
                  const isOutOfStock = stock <= 0;
                  const image = product.imageUrl || product.images?.[0] || 'https://via.placeholder.com/300x300?text=ShopEase';
                  const discount = Number(product.discountPercent || (originalPrice > 0 ? ((originalPrice - price) / originalPrice) * 100 : 0));
                  const isWished = wishlistState[product.id] !== undefined ? wishlistState[product.id] : isWishlisted(product.id);

                  return (
                    <div key={product.id} className="se-promo-product-card">
                      <div className="se-promo-product-image-wrap">
                        <img src={image} alt={product.name} className="se-promo-product-image" loading="lazy" />
                        {discount > 0 && <span className="se-promo-discount-badge">{Math.round(discount)}% OFF</span>}
                        <button
                          type="button"
                          className="se-promo-wishlist-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            const result = toggleWishlistProduct(product);
                            setWishlistState((prev) => ({ ...prev, [product.id]: result.isWishlisted }));
                            toast.success(result.isWishlisted ? 'Added to wishlist' : 'Removed from wishlist');
                          }}
                        >
                          {isWished ? <FaHeart /> : <FaRegHeart />}
                        </button>
                      </div>
                      <div className="se-promo-product-info">
                        <h4 className="se-promo-product-name">{product.name}</h4>
                        <div className="se-promo-product-rating">
                          <span className="se-promo-rating-value"><FaStar /> {(Number(product.rating) || 4.2).toFixed(1)}</span>
                        </div>
                        <div className="se-promo-product-price">
                          <strong>₹{price.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</strong>
                          {originalPrice > price && <span className="se-promo-strike">₹{originalPrice.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span>}
                        </div>
                        <button
                          type="button"
                          className="se-promo-add-to-cart-btn"
                          onClick={() => {
                            addProductToCart(product);
                            toast.success('Added to cart!');
                          }}
                        >
                          <FaShoppingCart /> Add
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '20px', color: '#666' }}>
                  <p>No products available</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PromoModal;
