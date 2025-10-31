import React, { useEffect, useState } from "react"
import axios from "axios"
import { useParams } from "react-router-dom"

const OrderDetail = () => {
  const { id } = useParams()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await axios.get(`/api/orders/${id}`)
        setOrder(res.data.data.order)
      } catch (e) {
        setError(e.response?.data?.message || "Failed to load order")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) return <div className="p-6">Loading...</div>
  if (error) return <div className="p-6 text-red-600">{error}</div>
  if (!order) return null

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Order #{order.orderNumber}</h1>
        <span className="px-3 py-1 rounded-full bg-gray-100">{order.orderStatus}</span>
      </div>

      <div className="bg-white rounded-2xl shadow">
        {order.items.map((i) => (
          <div key={i._id} className="p-4 flex items-center justify-between border-b last:border-none">
            <div>
              <div className="font-medium">{i.name}</div>
              <div className="text-sm text-gray-500">Rs. {i.price} × {i.quantity}</div>
            </div>
            <div className="font-semibold">Rs. {i.totalPrice}</div>
          </div>
        ))}
        <div className="p-4 flex items-center justify-between font-bold">
          <span>Total</span>
          <span>Rs. {order.total}</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow p-4">
        <h2 className="font-semibold mb-2">Shipping</h2>
        <div className="text-sm text-gray-700">
          <div>{order.shippingAddress.name}</div>
          <div>{order.shippingAddress.address}</div>
          <div>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</div>
          <div>{order.shippingAddress.country}</div>
          <div>Phone: {order.shippingAddress.phone}</div>
        </div>
      </div>
    </div>
  )
}

export default OrderDetail