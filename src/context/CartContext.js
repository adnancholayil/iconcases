'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from 'react';
import { useRouter } from 'next/navigation';
import {
  addCartItem,
  clearRemoteCart,
  fetchCart,
  removeCartItemById,
  updateCartItemQty,
} from '@/lib/api';
import { useAuth } from './AuthContext';

const emptyCart = {
  items: [],
  itemCount: 0,
  subtotal: 0,
  shippingPrice: 0,
  freeShippingThreshold: 1999,
  remainingForFreeShipping: 1999,
  total: 0,
};

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const router = useRouter();
  const { user, isAuthenticated, loading: authLoading, openAuthModal } = useAuth();
  const [cart, setCart] = useState(emptyCart);
  const [isOpen, setIsOpen] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [toast, setToast] = useState(null);
  const pendingActionRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 3000);
  }, []);

  const loadCart = useCallback(async () => {
    try {
      const res = await fetchCart();
      setCart(res.data || emptyCart);
    } catch {
      // Fail gracefully on initial render if API is momentarily unavailable
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      loadCart();
    }
  }, [authLoading, user, loadCart]);

  // Automatically replay a pending Add-to-Cart or Buy-Now action right after sign-in
  useEffect(() => {
    if (!isAuthenticated || !pendingActionRef.current) return;
    const pending = pendingActionRef.current;
    pendingActionRef.current = null;

    (async () => {
      setIsMutating(true);
      try {
        const res = await addCartItem(
          pending.productId,
          pending.quantity,
          pending.options
        );
        setCart(res.data);
        if (pending.redirectToCheckout) {
          showToast('Signed in · Proceeding to checkout');
          router.push('/checkout');
        } else {
          showToast('Added to your bag');
          if (pending.openDrawer) setIsOpen(true);
        }
      } catch (error) {
        showToast(error.message || 'Could not add item to bag', 'error');
      } finally {
        setIsMutating(false);
      }
    })();
  }, [isAuthenticated, router, showToast]);

  const addToCart = async (
    productId,
    quantity = 1,
    openDrawer = true,
    options = {},
    redirectToCheckout = false
  ) => {
    // Force login before adding to cart or buying (Amazon / Flipkart behavior)
    if (!isAuthenticated) {
      pendingActionRef.current = {
        productId,
        quantity,
        openDrawer,
        options,
        redirectToCheckout,
      };
      showToast(
        redirectToCheckout
          ? 'Sign in to buy this case'
          : 'Sign in to add items to your bag'
      );
      openAuthModal('auto');
      return false;
    }

    setIsMutating(true);
    try {
      const res = await addCartItem(productId, quantity, options);
      setCart(res.data);
      if (!redirectToCheckout) {
        showToast('Added to your bag');
        if (openDrawer) setIsOpen(true);
      }
      return true;
    } catch (error) {
      showToast(error.message || 'Could not add item to bag', 'error');
      return false;
    } finally {
      setIsMutating(false);
    }
  };

  const updateQuantity = async (productId, quantity, variant = {}) => {
    setIsMutating(true);
    try {
      const res = await updateCartItemQty(productId, quantity, variant);
      setCart(res.data);
    } catch (error) {
      showToast(error.message || 'Could not update quantity', 'error');
    } finally {
      setIsMutating(false);
    }
  };

  const removeItem = async (productId, variant = {}) => {
    setIsMutating(true);
    try {
      const res = await removeCartItemById(productId, variant);
      setCart(res.data);
      showToast('Removed from bag');
    } catch (error) {
      showToast(error.message || 'Could not remove item', 'error');
    } finally {
      setIsMutating(false);
    }
  };

  const clearCart = async () => {
    setIsMutating(true);
    try {
      const res = await clearRemoteCart();
      setCart(res.data || emptyCart);
    } finally {
      setIsMutating(false);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        itemCount: cart.itemCount,
        isOpen,
        isMutating,
        toast,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        refreshCart: loadCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        showToast,
        dismissToast: () => setToast(null),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}
