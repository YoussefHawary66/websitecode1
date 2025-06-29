"use client"

import type React from "react"

import { createContext, useContext, useReducer, type ReactNode } from "react"
import type { CartItem, Product } from "./types"

// Add cartItemId to CartItem interface
interface CartItemWithId extends CartItem {
  cartItemId: string;
}

interface WishlistItem {
  id: string;
  name: string;
  price: number;
  image: string;
}

interface StoreState {
  cart: CartItemWithId[]
  isCartOpen: boolean
  user: { id: string; name: string; email: string } | null
  wishlist: WishlistItem[]
}

type StoreAction =
  | { type: "ADD_TO_CART"; payload: CartItem }
  | { type: "REMOVE_FROM_CART"; payload: string } // payload is now cartItemId
  | { type: "UPDATE_QUANTITY"; payload: { cartItemId: string; quantity: number } }
  | { type: "CLEAR_CART" }
  | { type: "TOGGLE_CART" }
  | { type: "SET_USER"; payload: StoreState["user"] }
  | { type: "ADD_TO_WISHLIST"; payload: WishlistItem }
  | { type: "REMOVE_FROM_WISHLIST"; payload: string }

const initialState: StoreState = {
  cart: [],
  isCartOpen: false,
  user: null,
  wishlist: [],
}

function storeReducer(state: StoreState, action: StoreAction): StoreState {
  switch (action.type) {
    case "ADD_TO_CART":
      const cartItemId = `${action.payload.id}-${action.payload.size || ''}-${action.payload.color || ''}`;
      
      const existingItem = state.cart.find(item => item.cartItemId === cartItemId);

      if (existingItem) {
        return {
          ...state,
          cart: state.cart.map((item) =>
            item.cartItemId === cartItemId ? { ...item, quantity: item.quantity + action.payload.quantity } : item,
          ),
        }
      }

      return {
        ...state,
        cart: [...state.cart, { ...action.payload, cartItemId }],
      }

    case "REMOVE_FROM_CART":
      return {
        ...state,
        cart: state.cart.filter((item) => item.cartItemId !== action.payload),
      }

    case "UPDATE_QUANTITY":
      return {
        ...state,
        cart: state.cart.map((item) =>
          item.cartItemId === action.payload.cartItemId ? { ...item, quantity: action.payload.quantity } : item,
        ),
      }

    case "CLEAR_CART":
      return { ...state, cart: [] }

    case "TOGGLE_CART":
      return { ...state, isCartOpen: !state.isCartOpen }

    case "SET_USER":
      return { ...state, user: action.payload }

    case "ADD_TO_WISHLIST":
      // Check if item is already in wishlist
      if (state.wishlist.some(item => item.id === action.payload.id)) {
        return state;
      }
      return {
        ...state,
        wishlist: [...state.wishlist, action.payload],
      }

    case "REMOVE_FROM_WISHLIST":
      return {
        ...state,
        wishlist: state.wishlist.filter((item) => item.id !== action.payload),
      }

    default:
      return state
  }
}

interface StoreContextType {
  state: StoreState;
  dispatch: React.Dispatch<StoreAction>;
  // Helper functions
  addToCart: (item: CartItem) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  addToWishlist: (item: WishlistItem) => void;
  removeFromWishlist: (id: string) => void;
  // Derived values
  cart: CartItemWithId[];
  wishlist: WishlistItem[];
  isCartOpen: boolean;
  cartTotal: number;
  cartCount: number;
}

const StoreContext = createContext<StoreContextType | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(storeReducer, initialState)

  // Helper functions
  const addToCart = (item: CartItem) => {
    dispatch({ type: "ADD_TO_CART", payload: item })
  }

  const removeFromCart = (cartItemId: string) => {
    dispatch({ type: "REMOVE_FROM_CART", payload: cartItemId })
  }

  const updateQuantity = (cartItemId: string, quantity: number) => {
    dispatch({ type: "UPDATE_QUANTITY", payload: { cartItemId, quantity } })
  }

  const clearCart = () => {
    dispatch({ type: "CLEAR_CART" })
  }

  const toggleCart = () => {
    dispatch({ type: "TOGGLE_CART" })
  }

  const addToWishlist = (item: WishlistItem) => {
    dispatch({ type: "ADD_TO_WISHLIST", payload: item })
  }

  const removeFromWishlist = (id: string) => {
    dispatch({ type: "REMOVE_FROM_WISHLIST", payload: id })
  }

  // Derived values
  const cartTotal = state.cart.reduce((total, item) => total + item.price * item.quantity, 0)
  const cartCount = state.cart.reduce((count, item) => count + item.quantity, 0)

  const value = {
    state,
    dispatch,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    toggleCart,
    addToWishlist,
    removeFromWishlist,
    cart: state.cart,
    wishlist: state.wishlist,
    isCartOpen: state.isCartOpen,
    cartTotal,
    cartCount
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) {
    throw new Error("useStore must be used within a StoreProvider")
  }
  return context
}
