'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from 'react';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CartItem {
  productId: string;
  /** Optional variant id — null/undefined when the product has no variants. */
  variantId?: string | null;
  /** Optional variant name — shown in the drawer when a variant is selected. */
  variantName?: string | null;
  name: string;
  image: string;
  /** Price snapshot at the time the item was added (not a live reference). */
  price: number;
  quantity: number;
  storeId: string;
}

interface CartState {
  items: CartItem[];
}

type CartAction =
  | { type: 'ADD_ITEM'; item: CartItem; quantity: number }
  | { type: 'REMOVE_ITEM'; productId: string; variantId?: string | null }
  | { type: 'UPDATE_QUANTITY'; productId: string; variantId?: string | null; quantity: number }
  | { type: 'CLEAR_CART' }
  | { type: 'HYDRATE'; items: CartItem[] };

// ---------------------------------------------------------------------------
// Storage
//
// We persist the cart in localStorage (keyed per store: `sf_cart_${storeId}`)
// rather than a cookie. Rationale:
//   - Cart data is not sensitive (unlike the httpOnly session cookie), so it
//     does not need to be server-readable or httpOnly.
//   - localStorage has a much larger capacity than cookies and avoids sending
//     cart data on every HTTP request.
//   - It is still isolated per store via the `sf_cart_${storeId}` key, exactly
//     mirroring the per-store session cookie isolation.
// ---------------------------------------------------------------------------

function storageKey(storeId: string): string {
  return `sf_cart_${storeId}`;
}

function readStoredCart(storeId: string): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(storageKey(storeId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'HYDRATE':
      return { items: action.items };

    case 'ADD_ITEM': {
      const { item, quantity } = action;
      const existing = state.items.find(
        (i) =>
          i.productId === item.productId &&
          (i.variantId ?? null) === (item.variantId ?? null),
      );

      if (existing) {
        // Same product + variant already in cart → bump quantity instead of
        // adding a new line.
        return {
          items: state.items.map((i) =>
            i.productId === item.productId &&
            (i.variantId ?? null) === (item.variantId ?? null)
              ? { ...i, quantity: i.quantity + quantity }
              : i,
          ),
        };
      }

      return { items: [...state.items, { ...item, quantity }] };
    }

    case 'REMOVE_ITEM': {
      return {
        items: state.items.filter(
          (i) =>
            !(
              i.productId === action.productId &&
              (i.variantId ?? null) === (action.variantId ?? null)
            ),
        ),
      };
    }

    case 'UPDATE_QUANTITY': {
      const { productId, variantId, quantity } = action;
      // Quantity of 0 (or less) removes the item entirely.
      if (quantity <= 0) {
        return {
          items: state.items.filter(
            (i) =>
              !(
                i.productId === productId &&
                (i.variantId ?? null) === (variantId ?? null)
              ),
          ),
        };
      }
      return {
        items: state.items.map((i) =>
          i.productId === productId &&
          (i.variantId ?? null) === (variantId ?? null)
            ? { ...i, quantity }
            : i,
        ),
      };
    }

    case 'CLEAR_CART':
      return { items: [] };

    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

interface CartContextValue {
  items: CartItem[];
  /** Sum of price * quantity across all items (computed, not stored). */
  subtotal: number;
  /** Total number of units across all items (for the nav badge). */
  itemCount: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (
    item: Omit<CartItem, 'quantity' | 'storeId'>,
    quantity?: number,
  ) => void;
  removeItem: (productId: string, variantId?: string | null) => void;
  updateQuantity: (
    productId: string,
    variantId: string | null | undefined,
    quantity: number,
  ) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function CartProvider({
  storeId,
  children,
}: {
  storeId: string;
  children: React.ReactNode;
}) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });
  const [isOpen, setIsOpen] = useState(false);

  // Hydrate from localStorage once per storeId (client-only).
  useEffect(() => {
    dispatch({ type: 'HYDRATE', items: readStoredCart(storeId) });
  }, [storeId]);

  // Persist to localStorage whenever the cart changes (client-only).
  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(storageKey(storeId), JSON.stringify(state.items));
  }, [state.items, storeId]);

  const addItem = useCallback(
    (item: Omit<CartItem, 'quantity' | 'storeId'>, quantity = 1) => {
      dispatch({
        type: 'ADD_ITEM',
        item: { ...item, storeId, quantity },
        quantity,
      });
    },
    [storeId],
  );

  const removeItem = useCallback(
    (productId: string, variantId?: string | null) => {
      dispatch({ type: 'REMOVE_ITEM', productId, variantId });
    },
    [],
  );

  const updateQuantity = useCallback(
    (productId: string, variantId: string | null | undefined, quantity: number) => {
      dispatch({ type: 'UPDATE_QUANTITY', productId, variantId, quantity });
    },
    [],
  );

  const clearCart = useCallback(() => {
    dispatch({ type: 'CLEAR_CART' });
  }, []);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  // Computed values (derived from items, not separate state).
  const subtotal = useMemo(
    () => state.items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [state.items],
  );

  const itemCount = useMemo(
    () => state.items.reduce((sum, i) => sum + i.quantity, 0),
    [state.items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items: state.items,
      subtotal,
      itemCount,
      isOpen,
      openCart,
      closeCart,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    }),
    [
      state.items,
      subtotal,
      itemCount,
      isOpen,
      openCart,
      closeCart,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
