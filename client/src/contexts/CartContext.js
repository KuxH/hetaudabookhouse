import React, { createContext, useContext, useReducer, useEffect } from "react"
import toast from "react-hot-toast"

const CartContext = createContext()

const initialState = {
  items: JSON.parse(localStorage.getItem("cart")) || [],
  total: 0,
  itemCount: 0,
}

const cartReducer = (state, action) => {
  let newItems

  switch (action.type) {
    case "ADD_ITEM": {
      const existingItem = state.items.find(
        (item) => item.product === action.payload.product
      )

      if (existingItem) {
        newItems = state.items.map((item) =>
          item.product === action.payload.product
            ? { ...item, quantity: item.quantity + action.payload.quantity }
            : item
        )
      } else {
        newItems = [...state.items, action.payload]
      }
      break
    }

    case "UPDATE_QUANTITY":
      newItems = state.items.map((item) =>
        item.product === action.payload.productId
          ? { ...item, quantity: action.payload.quantity }
          : item
      )
      break

    case "REMOVE_ITEM":
      newItems = state.items.filter((item) => item.product !== action.payload)
      break

    case "CLEAR_CART":
      return { items: [], total: 0, itemCount: 0 }

    case "SET_CART":
      newItems = action.payload
      break

    default:
      return state
  }

  // ✅ centralize recalculation here
  const newTotal = newItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )
  const newItemCount = newItems.reduce((sum, item) => sum + item.quantity, 0)

  return { items: newItems, total: newTotal, itemCount: newItemCount }
}

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState)

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(state.items))
  }, [state.items])

  // Add item to cart
  const addItem = (product, quantity = 1) => {
    const cartItem = {
      product: product._id,
      name: product.name,
      price:
        product.discount > 0
          ? product.price - (product.price * product.discount) / 100
          : product.price,
      // ✅ Safe optional chaining + fallback placeholder
      image: product.images?.[0]?.url || "/placeholder.png",
      quantity: quantity,
      stock: product.stock,
    }

    const existingItem = state.items.find(
      (item) => item.product === product._id
    )

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity
      if (newQuantity > product.stock) {
        toast.error(`Only ${product.stock} items available in stock`)
        return false
      }
    } else if (quantity > product.stock) {
      toast.error(`Only ${product.stock} items available in stock`)
      return false
    }

    dispatch({ type: "ADD_ITEM", payload: cartItem })
    toast.success(`${product.name} added to cart!`)
    return true
  }

  // Update item quantity
  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeItem(productId)
      return
    }

    const item = state.items.find((item) => item.product === productId)
    if (item && quantity > item.stock) {
      toast.error(`Only ${item.stock} items available in stock`)
      return false
    }

    dispatch({ type: "UPDATE_QUANTITY", payload: { productId, quantity } })
    return true
  }

  // Remove item from cart
  const removeItem = (productId) => {
    const item = state.items.find((item) => item.product === productId)
    if (item) {
      dispatch({ type: "REMOVE_ITEM", payload: productId })
      toast.success(`${item.name} removed from cart`)
    }
  }

  // Clear cart
  const clearCart = () => {
    dispatch({ type: "CLEAR_CART" })
    toast.success("Cart cleared")
  }

  // Restore/set cart
  const setCart = (items) => {
    dispatch({ type: "SET_CART", payload: items })
  }

  // Check if item is in cart
  const isInCart = (productId) =>
    state.items.some((item) => item.product === productId)

  // Get item quantity in cart
  const getItemQuantity = (productId) => {
    const item = state.items.find((item) => item.product === productId)
    return item ? item.quantity : 0
  }

  // Shipping cost
  const getShippingCost = () => (state.total > 1000 ? 0 : 100)

  // Tax
  const getTax = () => state.total * 0.13

  // Total with fees
  const getTotalWithFees = () => state.total + getShippingCost() + getTax()

  const value = {
    items: state.items,
    total: state.total,
    itemCount: state.itemCount,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    setCart,
    isInCart,
    getItemQuantity,
    getShippingCost,
    getTax,
    getTotalWithFees,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
