import React from "react"
import { useCart } from "../contexts/CartContext"
import { Link, useNavigate } from "react-router-dom"

const Cart = () => {
  const { items, total, updateQuantity, removeItem, clearCart } = useCart()
  const navigate = useNavigate()

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col gap-4">
        <p>Your cart is empty.</p>
        <Link
          to="/products"
          className="px-4 py-2 rounded-xl bg-black text-white"
        >
          Browse products
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4">
        <h1 className="text-3xl font-bold mb-6">Your Cart</h1>
        <div className="bg-white rounded-2xl shadow divide-y">
          {items.map((item) => (
            <div key={item.productId} className="p-4 flex items-center gap-4">
              <img
                src={item.image || "https://via.placeholder.com/80"}
                alt={item.name}
                className="w-20 h-20 object-cover rounded-xl"
              />
              <div className="flex-1">
                <div className="font-medium">{item.name}</div>
                <div className="text-sm text-gray-500">Rs. {item.price}</div>
              </div>
              <input
                type="number"
                min="1"
                value={item.quantity}
                onChange={(e) =>
                  updateQuantity(item.productId, parseInt(e.target.value) || 1)
                }
                className="border rounded-xl w-20 px-2 py-1"
              />
              <div className="w-24 text-right font-semibold">
                Rs. {item.price * item.quantity}
              </div>
              <button
                onClick={() => removeItem(item.productId)}
                className="ml-3 text-red-600"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between mt-6">
          <button onClick={clearCart} className="text-gray-600">
            Clear cart
          </button>
          <div className="flex items-center gap-4">
            <div className="text-xl font-bold">Total: Rs. {total}</div>
            <button
              onClick={() => navigate("/checkout")}
              className="px-5 py-3 rounded-xl bg-emerald-600 text-white"
            >
              Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cart
