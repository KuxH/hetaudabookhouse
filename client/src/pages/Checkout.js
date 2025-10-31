import React, { useState } from "react"
import axios from "axios"
import { useCart } from "../contexts/CartContext"
import { useAuth } from "../contexts/AuthContext"
import { Toaster, toast } from "react-hot-toast"
import { useNavigate } from "react-router-dom"

const Checkout = () => {
  const { items, total, clearCart } = useCart()
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: "",
    address: "",
    city: "",
    state: "",
    postalCode: "",
    country: "Nepal",
    phone: "",
    paymentMethod: "cash_on_delivery",
    notes: "",
  })
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!isAuthenticated) {
      toast.error("Please login first")
      navigate("/login")
      return
    }
    if (items.length === 0) {
      toast.error("Your cart is empty")
      return
    }
    setLoading(true)
    try {
      const payload = {
        items: items.map((i) => ({
          product: i.productId,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          image: i.image,
        })),
        shippingAddress: {
          name: form.name,
          address: form.address,
          city: form.city,
          state: form.state,
          postalCode: form.postalCode,
          country: form.country,
          phone: form.phone,
        },
        paymentMethod: form.paymentMethod,
        notes: form.notes || undefined,
      }
      const res = await axios.post("/api/orders", payload)
      clearCart()
      toast.success("Order placed")
      navigate(`/orders/${res.data.data.order._id}`)
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to place order")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <Toaster />
      <div className="max-w-5xl mx-auto px-4 grid md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-2xl font-bold mb-4">Shipping</h2>
          <form onSubmit={submit} className="space-y-3">
            {["name","address","city","state","postalCode","phone"].map((key) => (
              <input
                key={key}
                required
                placeholder={key.charAt(0).toUpperCase()+key.slice(1)}
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="w-full border rounded-xl px-3 py-2"
              />
            ))}
            <div className="grid grid-cols-2 gap-3">
              <input
                placeholder="Country"
                value={form.country}
                onChange={(e) => setForm({ ...form, country: e.target.value })}
                className="w-full border rounded-xl px-3 py-2"
              />
              <select
                value={form.paymentMethod}
                onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                className="w-full border rounded-xl px-3 py-2"
              >
                <option value="cash_on_delivery">Cash on Delivery</option>
                <option value="esewa">eSewa</option>
                <option value="khalti">Khalti</option>
                <option value="bank_transfer">Bank Transfer</option>
              </select>
            </div>
            <textarea
              placeholder="Notes (optional)"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full border rounded-xl px-3 py-2"
              rows={3}
            />
            <button disabled={loading} className="px-5 py-3 rounded-xl bg-black text-white">
              {loading ? "Placing..." : "Place order"}
            </button>
          </form>
        </div>

        <div>
          <h2 className="text-2xl font-bold mb-4">Summary</h2>
          <div className="bg-white rounded-2xl shadow divide-y">
            {items.map((i) => (
              <div key={i.productId} className="p-3 flex items-center justify-between">
                <span>{i.name} × {i.quantity}</span>
                <span>Rs. {i.price * i.quantity}</span>
              </div>
            ))}
            <div className="p-4 flex items-center justify-between font-bold">
              <span>Total</span>
              <span>Rs. {total}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Checkout