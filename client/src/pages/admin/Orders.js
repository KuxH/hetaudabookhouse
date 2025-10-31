import React, { useEffect, useState } from "react"
import axios from "axios"

const AdminOrders = () => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [status, setStatus] = useState("")

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await axios.get("/api/orders", { params: { status, page: 1, limit: 20 } })
      setOrders(res.data.data.orders)
    } catch (e) {
      setError(e.response?.data?.message || "Failed to load orders")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [status])

  const updateStatus = async (id, newStatus) => {
    try {
      await axios.patch(`/api/orders/${id}/status`, { orderStatus: newStatus })
      await load()
    } catch (e) {
      alert(e.response?.data?.message || "Failed to update")
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Orders</h1>
        <select value={status} onChange={(e)=>setStatus(e.target.value)} className="border rounded-xl px-3 py-2">
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="processing">Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>
      {loading && <p>Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}
      <div className="bg-white rounded-2xl shadow divide-y">
        {orders.map((o)=>(
          <div key={o._id} className="p-4 grid grid-cols-12 gap-4 items-center">
            <div className="col-span-3">
              <div className="font-semibold">#{o.orderNumber}</div>
              <div className="text-sm text-gray-500">{new Date(o.createdAt).toLocaleString()}</div>
            </div>
            <div className="col-span-3">{o.user?.name} <span className="text-gray-500 text-sm">({o.user?.email})</span></div>
            <div className="col-span-2 font-semibold">Rs. {o.total}</div>
            <div className="col-span-2">
              <span className="text-sm px-2 py-1 rounded-full bg-gray-100">{o.orderStatus}</span>
            </div>
            <div className="col-span-2 flex gap-2">
              {["confirmed","processing","shipped","delivered","cancelled"].map(s=>(
                <button key={s} onClick={()=>updateStatus(o._id, s)} className="text-xs px-2 py-1 border rounded-xl">{s}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default AdminOrders