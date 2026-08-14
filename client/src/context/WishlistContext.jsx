import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState(() => {
    try {
      const stored = localStorage.getItem('hunarhub_wishlist');
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      return [];
    }
  });
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    let cancelled = false;
    const fetchWishlist = async () => {
      if (!user?.token) return;
      setLoading(true);
      try {
        const { data } = await axios.get('/api/auth/wishlist', {
          headers: { Authorization: `Bearer ${user.token}` }
        });
        if (!cancelled && Array.isArray(data)) {
          setWishlist(data);
          try {
            localStorage.setItem('hunarhub_wishlist', JSON.stringify(data));
          } catch (e) {
            // ignore localStorage quota error
          }
        }
      } catch (error) {
        console.error('Error fetching wishlist:', error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchWishlist();
    return () => { cancelled = true; };
  }, [user]);

  const isInWishlist = useCallback((productId) => {
    if (!productId) return false;
    return wishlist.some((item) => (item._id || item) === productId || item === productId);
  }, [wishlist]);

  const toggleWishlist = useCallback(async (product) => {
    if (!product?._id && typeof product !== 'string') return;
    const productId = product._id || product;
    const exists = wishlist.some((item) => (item._id || item) === productId || item === productId);

    let nextWishlist;
    if (exists) {
      nextWishlist = wishlist.filter((item) => (item._id || item) !== productId && item !== productId);
    } else {
      const itemToAdd = typeof product === 'object' ? product : { _id: productId };
      nextWishlist = [...wishlist, itemToAdd];
    }

    setWishlist(nextWishlist);
    try {
      localStorage.setItem('hunarhub_wishlist', JSON.stringify(nextWishlist));
    } catch (e) {
      // ignore
    }

    if (user?.token) {
      try {
        await axios.post(`/api/auth/wishlist/${productId}`, {}, {
          headers: { Authorization: `Bearer ${user.token}` }
        });
      } catch (error) {
        console.error('Error syncing wishlist with server:', error);
      }
    }
  }, [wishlist, user]);

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        loading,
        isInWishlist,
        toggleWishlist
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};
