import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  ShoppingCart, Star, ShieldCheck, Truck, CheckCircle, ArrowLeft, MapPin, Sparkles,
  Heart, Share2, Copy, Check, ZoomIn, X, MessageCircle, Clock3, ImagePlus
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useWishlist } from '../../context/WishlistContext';
import PageTitle from '../../components/PageTitle';
import { recordRecentlyViewed, getRecentlyViewed } from '../../utils/recentlyViewed';

const XIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

// lucide-react no longer ships brand/logo icons (e.g. Facebook), so this is
// a small inline SVG in the same spirit as XIcon above.
const FacebookIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.891h-2.33v6.987C18.343 21.128 22 16.991 22 12z" />
  </svg>
);

const ProductDetails = () => {
  const { id } = useParams();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [activeImage, setActiveImage] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState('50% 50%');
  const imageRef = useRef(null);

  const [related, setRelated] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [copied, setCopied] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  // Reviews (display + submission with optional images)
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewImageFiles, setReviewImageFiles] = useState([]);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const fetchAllProductData = async () => {
      setLoading(true);
      setReviewsLoading(true);
      setNotFound(false);
      setActiveImage(0);
      try {
        const [prodRes, relatedRes, reviewsRes] = await Promise.all([
          axios.get(`/api/products/${id}`),
          axios.get(`/api/products/${id}/related`).catch((err) => {
            console.error('Error fetching related products', err);
            return { data: [] };
          }),
          axios.get(`/api/reviews/${id}`).catch((err) => {
            console.error('Error fetching reviews', err);
            return { data: [] };
          })
        ]);
        if (cancelled) return;
        const data = prodRes.data;
        setProduct(data);
        setRelated(relatedRes.data || []);
        setReviews(reviewsRes.data || []);
        recordRecentlyViewed(data);
        setRecentlyViewed(getRecentlyViewed().filter((p) => p._id !== data._id));
      } catch (error) {
        if (!cancelled) {
          console.error('Error fetching product', error);
          setProduct(null);
          setNotFound(true);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
          setReviewsLoading(false);
        }
      }
    };
    fetchAllProductData();
    return () => { cancelled = true; };
  }, [id]);

  const hasAlreadyReviewed = user && reviews.some((r) => r.user?._id === user._id || r.user === user._id);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) return;
    setSubmittingReview(true);
    setReviewError('');
    try {
      // Upload any attached images first (reuses the existing generic
      // upload endpoint - no new upload infrastructure needed).
      const uploadedUrls = [];
      for (const file of reviewImageFiles.slice(0, 5)) {
        const formData = new FormData();
        formData.append('image', file);
        try {
          const { data } = await axios.post('/api/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${user.token}` }
          });
          if (data?.url) uploadedUrls.push(data.url);
        } catch (uploadErr) {
          console.warn('Review image upload failed, continuing without it', uploadErr);
        }
      }

      await axios.post('/api/reviews', {
        targetType: 'Product',
        targetId: product._id,
        rating: reviewRating,
        comment: reviewComment,
        images: uploadedUrls
      }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });

      setReviewSubmitted(true);
      setReviewComment('');
      setReviewImageFiles([]);
      // Refresh the reviews list and product rating.
      const [{ data: newReviews }, { data: freshProduct }] = await Promise.all([
        axios.get(`/api/reviews/${product._id}`),
        axios.get(`/api/products/${product._id}`)
      ]);
      setReviews(newReviews || []);
      setProduct(freshProduct);
    } catch (err) {
      setReviewError(err.response?.data?.message || 'Failed to submit your review. Please try again.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleMouseMove = useCallback((e) => {
    if (!imageRef.current) return;
    const rect = imageRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin(`${x}% ${y}%`);
  }, []);

  const productUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(productUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Copy failed', err);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: product?.name, text: `Check out ${product?.name} on HunarHub`, url: productUrl });
      } catch (err) {
        // User cancelled the share sheet - not an error worth logging
      }
    }
  };

  const handleAddToCart = () => {
    addToCart(product);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleWishlistClick = () => {
    if (!user) {
      window.location.href = '/login';
      return;
    }
    toggleWishlist(product._id);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-[#F8FAFC] dark:bg-[#050816]" role="status" aria-label="Loading product">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600" />
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#F8FAFC] dark:bg-[#050816] px-4 text-center">
        <ShieldCheck className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" aria-hidden="true" />
        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white">Product Not Found</h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 max-w-md">
          This product may have been removed or the link is incorrect. Browse the marketplace to find something else you'll love.
        </p>
        <Link
          to="/marketplace"
          className="mt-6 px-8 py-3 bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white font-extrabold text-xs rounded-full shadow-lg shadow-purple-500/25 hover:shadow-cyan-500/30 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#050816]"
        >
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const images = product.images?.length ? product.images : ['https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800'];
  const inWishlist = isInWishlist(product._id);

  return (
    <div className="bg-[#F8FAFC] dark:bg-[#050816] min-h-screen py-12 transition-colors relative">

      <div className="absolute top-1/4 left-10 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <PageTitle title={product.name} />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">

        <Link to="/marketplace" className="inline-flex items-center gap-2 text-xs font-extrabold text-gray-500 dark:text-gray-400 hover:text-purple-600 dark:hover:text-cyan-400 mb-8 transition-colors group rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" aria-hidden="true" /> <span>Back to Marketplace</span>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-white/80 dark:bg-[#111827]/80 backdrop-blur-xl rounded-3xl p-6 sm:p-12 shadow-2xl shadow-purple-500/5 border border-gray-200/80 dark:border-white/[0.08] lg:grid lg:grid-cols-2 lg:gap-14"
        >

          {/* Image Gallery */}
          <div>
            <div
              ref={imageRef}
              className="relative rounded-3xl overflow-hidden bg-gray-100 dark:bg-[#1E293B] shadow-lg aspect-square border border-gray-200/50 dark:border-white/[0.04] cursor-zoom-in select-none"
              onMouseMove={handleMouseMove}
              onMouseEnter={() => setIsZoomed(true)}
              onMouseLeave={() => setIsZoomed(false)}
              onClick={() => setIsZoomed((z) => !z)}
              role="button"
              tabIndex={0}
              aria-label={isZoomed ? 'Tap to zoom out of product image' : 'Tap to zoom into product image'}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setIsZoomed((z) => !z); } }}
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeImage}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  src={images[activeImage]}
                  alt={`${product.name} - view ${activeImage + 1}`}
                  className="w-full h-full object-cover transition-transform duration-300"
                  style={{
                    transform: isZoomed ? 'scale(1.9)' : 'scale(1)',
                    transformOrigin: zoomOrigin
                  }}
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-40 pointer-events-none" />

              {product.discount > 0 && (
                <span className="absolute top-5 left-5 bg-gradient-to-r from-rose-600 to-pink-600 text-white text-xs font-black px-4 py-1.5 rounded-full shadow-lg">
                  -{product.discount}% OFF
                </span>
              )}

              <span className="absolute bottom-4 right-4 bg-black/50 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 pointer-events-none">
                <ZoomIn className="w-3 h-3" aria-hidden="true" /> {isZoomed ? 'Tap to zoom out' : 'Hover / tap to zoom'}
              </span>
            </div>

            {/* Thumbnail Selector */}
            {images.length > 1 && (
              <div className="mt-4 flex items-center gap-3 overflow-x-auto pb-1 scrollbar-none" role="tablist" aria-label="Product images">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    role="tab"
                    aria-selected={activeImage === idx}
                    aria-label={`View image ${idx + 1} of ${images.length}`}
                    onClick={() => setActiveImage(idx)}
                    className={`relative flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 ${
                      activeImage === idx ? 'border-purple-500 shadow-md shadow-purple-500/30' : 'border-gray-200 dark:border-white/[0.08] opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" loading="lazy" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Share & QR */}
            <div className="mt-6 p-5 bg-gray-50 dark:bg-[#1E293B]/70 rounded-2xl border border-gray-200/80 dark:border-white/[0.06] flex items-center justify-between gap-4 flex-wrap">
              <div>
                <span className="text-[10px] uppercase font-extrabold text-gray-400 block tracking-wider mb-2">Share This Item</span>
                <div className="flex items-center gap-2 flex-wrap">
                  {typeof navigator !== 'undefined' && navigator.share && (
                    <button onClick={handleNativeShare} aria-label="Share via device share sheet" className="p-2.5 bg-white dark:bg-[#111827] rounded-full border border-gray-200 dark:border-white/[0.08] text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-cyan-400 hover:border-purple-500/40 transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500">
                      <Share2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                  <button onClick={handleCopyLink} aria-label="Copy product link" className="p-2.5 bg-white dark:bg-[#111827] rounded-full border border-gray-200 dark:border-white/[0.08] text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-cyan-400 hover:border-purple-500/40 transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500">
                    {copied ? <Check className="w-4 h-4 text-emerald-500" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
                  </button>
                  <a href={`https://wa.me/?text=${encodeURIComponent(`${product.name} - ${productUrl}`)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp" className="p-2.5 bg-white dark:bg-[#111827] rounded-full border border-gray-200 dark:border-white/[0.08] text-gray-700 dark:text-gray-300 hover:text-emerald-500 hover:border-emerald-500/40 transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(productUrl)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook" className="p-2.5 bg-white dark:bg-[#111827] rounded-full border border-gray-200 dark:border-white/[0.08] text-gray-700 dark:text-gray-300 hover:text-blue-600 hover:border-blue-500/40 transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                    <FacebookIcon className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(productUrl)}&text=${encodeURIComponent(product.name)}`} target="_blank" rel="noopener noreferrer" aria-label="Share on X (Twitter)" className="p-2.5 bg-white dark:bg-[#111827] rounded-full border border-gray-200 dark:border-white/[0.08] text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:border-gray-500/40 transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-500">
                    <XIcon className="w-4 h-4" />
                  </a>
                </div>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <div className="p-2 bg-white rounded-xl shadow-sm border border-gray-200">
                  <QRCodeSVG value={productUrl} size={72} bgColor="#ffffff" fgColor="#111827" />
                </div>
                <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Scan to View</span>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="mt-8 lg:mt-0 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-purple-600 dark:text-cyan-400 uppercase tracking-widest bg-purple-500/10 dark:bg-purple-500/20 border border-purple-500/20 px-3.5 py-1 rounded-full">
                  <Sparkles className="w-3 h-3" aria-hidden="true" /> {product.category?.name || 'Handicraft'}
                </span>
                <span className="flex items-center gap-1 text-xs font-extrabold text-gray-500 dark:text-gray-400">
                  <MapPin className="w-3.5 h-3.5 text-rose-500" aria-hidden="true" /> {product.location || 'India'}
                </span>
              </div>

              <div className="flex items-start justify-between gap-4">
                <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mt-2 leading-tight" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                  {product.name}
                </h1>
                <motion.button
                  whileTap={{ scale: 0.85 }}
                  onClick={handleWishlistClick}
                  aria-pressed={inWishlist}
                  aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                  className="flex-shrink-0 mt-2 p-3 rounded-full bg-gray-50 dark:bg-[#1E293B] border border-gray-200 dark:border-white/[0.08] shadow-sm hover:border-rose-400/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                >
                  <motion.div
                    animate={inWishlist ? { scale: [1, 1.4, 1] } : { scale: 1 }}
                    transition={{ duration: 0.35 }}
                  >
                    <Heart className={`w-5 h-5 transition-colors ${inWishlist ? 'text-rose-500 fill-current' : 'text-gray-400'}`} aria-hidden="true" />
                  </motion.div>
                </motion.button>
              </div>

              {/* Rating */}
              <div className="mt-4 flex items-center gap-2" style={{ fontFamily: 'Manrope, monospace' }}>
                <div className="flex items-center text-amber-400" role="img" aria-label={`Rated ${product.averageRating || 4.8} out of 5`}>
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`h-4 w-4 ${i < Math.round(product.averageRating || 4.8) ? 'fill-current' : 'text-gray-300 dark:text-gray-700'}`} aria-hidden="true" />
                  ))}
                </div>
                <span className="text-sm font-black text-gray-900 dark:text-white">{product.averageRating || 4.8}</span>
                <span className="text-xs text-gray-500 font-semibold">({product.numOfReviews || 0} customer reviews)</span>
              </div>

              {/* Price */}
              <div className="mt-6 flex items-baseline gap-3" style={{ fontFamily: 'Manrope, monospace' }}>
                <span className="text-4xl font-black text-gray-900 dark:text-white">₹{product.price}</span>
                {product.originalPrice > product.price && (
                  <span className="text-lg text-gray-400 line-through font-bold">₹{product.originalPrice}</span>
                )}
              </div>

              {/* Artisan Box */}
              <div className="mt-6 p-5 bg-gray-50 dark:bg-[#1E293B]/70 rounded-2xl border border-gray-200/80 dark:border-white/[0.06] flex items-center justify-between shadow-sm">
                <div>
                  <span className="text-[10px] uppercase font-extrabold text-gray-400 block tracking-wider">Crafted &amp; Sold By</span>
                  <div className="flex items-center gap-1.5 mt-1">
                    <CheckCircle className="w-4 h-4 text-emerald-500 flex-shrink-0" aria-hidden="true" />
                    <span className="text-sm font-extrabold text-gray-900 dark:text-white">{product.entrepreneur?.businessName || 'Verified Artisan'}</span>
                  </div>
                </div>
                {product.entrepreneur?._id && (
                  <Link
                    to={`/entrepreneur/${product.entrepreneur._id}`}
                    className="px-4 py-2 bg-white dark:bg-[#111827] text-gray-800 dark:text-gray-200 rounded-full text-xs font-extrabold border border-gray-200 dark:border-white/[0.08] hover:border-purple-500/40 hover:text-purple-600 dark:hover:text-cyan-400 transition-all shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                  >
                    View Profile
                  </Link>
                )}
              </div>

              {/* Description */}
              <div className="mt-6">
                <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-widest mb-2">Item Description</h3>
                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed font-normal">{product.description}</p>
              </div>

              {/* Guarantees */}
              <div className="mt-6 grid grid-cols-2 gap-3 text-xs text-gray-600 dark:text-gray-300">
                <div className="flex items-center gap-2.5 bg-emerald-500/10 dark:bg-emerald-500/10 p-3.5 rounded-2xl border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold">
                  <ShieldCheck className="h-5 w-5 text-emerald-500 flex-shrink-0" aria-hidden="true" />
                  <span>100% Quality &amp; Authenticity Verified</span>
                </div>
                <div className="flex items-center gap-2.5 bg-purple-500/10 dark:bg-purple-500/10 p-3.5 rounded-2xl border border-purple-500/20 text-purple-700 dark:text-purple-300 font-bold">
                  <Truck className="h-5 w-5 text-purple-500 flex-shrink-0" aria-hidden="true" />
                  <span>Pan-India Secure Packaging &amp; Shipping</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-8 pt-6 border-t border-gray-100 dark:border-white/[0.06] flex items-center gap-4">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="flex-1 flex items-center justify-center rounded-full bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] py-4 px-8 text-sm font-extrabold text-white shadow-xl shadow-purple-500/25 hover:shadow-cyan-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111827]"
              >
                <AnimatePresence mode="wait">
                  {addedToCart ? (
                    <motion.span key="added" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center">
                      <Check className="mr-2 h-5 w-5" aria-hidden="true" /> Added to Bag!
                    </motion.span>
                  ) : (
                    <motion.span key="add" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center">
                      <ShoppingCart className="mr-2 h-5 w-5" aria-hidden="true" /> {product.stock === 0 ? 'Out of Stock' : 'Add to Shopping Bag'}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </div>
          </div>

        </motion.div>

        {/* Reviews */}
        <section className="mt-16">
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <Star className="w-5 h-5 text-amber-400 fill-current" aria-hidden="true" /> Customer Reviews
          </h2>

          {reviewsLoading ? (
            <div className="flex justify-center py-8" role="status" aria-label="Loading reviews">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600" />
            </div>
          ) : (
            <div className="space-y-4 mb-8">
              {reviews.length === 0 ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">No reviews yet — be the first to share your experience.</p>
              ) : (
                reviews.map((r) => (
                  <div key={r._id} className="p-5 bg-white dark:bg-[#1E293B] border border-gray-200/80 dark:border-white/[0.08] rounded-2xl">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-gray-900 dark:text-white text-sm">{r.user?.fullName || 'Anonymous'}</span>
                        <span className="flex items-center gap-0.5" role="img" aria-label={`${r.rating} out of 5 stars`}>
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className={`w-3.5 h-3.5 ${i < r.rating ? 'text-amber-400 fill-current' : 'text-gray-300 dark:text-gray-700'}`} aria-hidden="true" />
                          ))}
                        </span>
                      </div>
                      <span className="text-[11px] text-gray-400">{new Date(r.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 leading-relaxed">{r.comment}</p>
                    {r.images?.length > 0 && (
                      <div className="flex gap-2 mt-3 flex-wrap">
                        {r.images.map((img, i) => (
                          <img key={i} src={img} alt={`Review photo ${i + 1}`} loading="lazy" className="w-16 h-16 rounded-lg object-cover border border-gray-200 dark:border-white/[0.08]" />
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {!user ? (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              <Link to="/login" className="text-purple-600 dark:text-cyan-400 font-bold hover:underline">Log in</Link> to write a review.
            </p>
          ) : hasAlreadyReviewed || reviewSubmitted ? (
            <p className="text-sm text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1.5">
              <CheckCircle className="w-4 h-4" aria-hidden="true" /> Thanks — you've already reviewed this product.
            </p>
          ) : (
            <form onSubmit={handleSubmitReview} className="p-5 bg-gray-50 dark:bg-[#111827] border border-gray-200 dark:border-white/[0.08] rounded-2xl space-y-4">
              <h3 className="text-sm font-extrabold text-gray-900 dark:text-white">Write a Review</h3>
              {reviewError && (
                <div role="alert" className="text-xs font-bold text-rose-600 dark:text-rose-400">{reviewError}</div>
              )}
              <div>
                <span className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1.5">Your Rating</span>
                <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      role="radio"
                      aria-checked={reviewRating === star}
                      aria-label={`${star} star${star === 1 ? '' : 's'}`}
                      onClick={() => setReviewRating(star)}
                      className="p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 rounded"
                    >
                      <Star className={`w-6 h-6 transition-colors ${star <= reviewRating ? 'text-amber-400 fill-current' : 'text-gray-300 dark:text-gray-600'}`} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="review-comment" className="block text-xs font-bold text-gray-600 dark:text-gray-400 mb-1.5">Your Review</label>
                <textarea
                  id="review-comment"
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  required
                  className="w-full border border-gray-300 dark:border-white/[0.08] dark:bg-[#1E293B] dark:text-white rounded-xl p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                  placeholder="Share your experience with this product..."
                />
              </div>
              <div>
                <label htmlFor="review-images" className="inline-flex items-center gap-1.5 text-xs font-bold text-gray-600 dark:text-gray-400 cursor-pointer hover:text-purple-600 dark:hover:text-cyan-400 transition-colors">
                  <ImagePlus className="w-4 h-4" aria-hidden="true" />
                  {reviewImageFiles.length > 0 ? `${reviewImageFiles.length} photo(s) selected` : 'Add photos (optional)'}
                </label>
                <input
                  id="review-images"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => setReviewImageFiles([...e.target.files].slice(0, 5))}
                  className="sr-only"
                />
              </div>
              <button
                type="submit"
                disabled={submittingReview}
                className="px-6 py-2.5 bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white font-extrabold text-xs rounded-full shadow-sm hover:shadow-md transition-all disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#111827]"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          )}
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-6">You May Also Like</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
              {related.map((p, idx) => (
                <motion.div
                  key={p._id}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                >
                  <Link
                    to={`/product/${p._id}`}
                    className="block bg-white dark:bg-[#1E293B] rounded-2xl overflow-hidden border border-gray-200/80 dark:border-white/[0.08] hover:border-purple-500/40 shadow-sm hover:shadow-lg transition-all group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                  >
                    <div className="aspect-square bg-gray-100 dark:bg-[#111827] overflow-hidden">
                      <img src={p.images?.[0] || 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=400'} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    </div>
                    <div className="p-3">
                      <h3 className="text-xs font-bold text-gray-900 dark:text-white line-clamp-1">{p.name}</h3>
                      <p className="text-sm font-black text-purple-600 dark:text-cyan-400 mt-1">₹{p.price}</p>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* Recently Viewed */}
        {recentlyViewed.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <Clock3 className="w-5 h-5 text-gray-400" aria-hidden="true" /> Recently Viewed
            </h2>
            <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-none">
              {recentlyViewed.map((p) => (
                <Link
                  key={p._id}
                  to={`/product/${p._id}`}
                  className="flex-shrink-0 w-36 bg-white dark:bg-[#1E293B] rounded-2xl overflow-hidden border border-gray-200/80 dark:border-white/[0.08] hover:border-purple-500/40 shadow-sm hover:shadow-lg transition-all group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
                >
                  <div className="aspect-square bg-gray-100 dark:bg-[#111827] overflow-hidden">
                    {(p.images?.[0] || p.image) ? (
                      <img src={p.images?.[0] || p.image} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300 dark:text-gray-600">
                        <ShoppingCart className="w-8 h-8" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <div className="p-2.5">
                    <h3 className="text-[11px] font-bold text-gray-900 dark:text-white line-clamp-1">{p.name}</h3>
                    <p className="text-xs font-black text-purple-600 dark:text-cyan-400 mt-0.5">₹{p.price}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

      </div>
    </div>
  );
};

export default ProductDetails;
