import React, { useEffect, useState } from "react"
import axios from "axios"
import { Link } from "react-router-dom"

const OrderHistory = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await axios.get("/api/orders")
        setOrders(res.data.data.orders)
      } catch (e) {
        setError(e.response?.data?.message || "Failed to load orders")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <div className="p-6">Loading...</div>
  if (error) return <div className="p-6 text-red-600">{error}</div>

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">My Orders</h1>
      <div className="bg-white rounded-2xl shadow divide-y">
        {orders.map((o) => (
          <Link key={o._id} to={`/orders/${o._id}`} className="p-4 flex items-center justify-between hover:bg-gray-50">
            <div>
              <div className="font-semibold">#{o.orderNumber}</div>
              <div className="text-sm text-gray-500">{new Date(o.createdAt).toLocaleString()}</div>
            </div>
            <div className="flex items-center gap-6">
              <span className="text-sm px-2 py-1 rounded-full bg-gray-100">{o.orderStatus}</span>
              <div className="font-bold">Rs. {o.total}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export default OrderHistory