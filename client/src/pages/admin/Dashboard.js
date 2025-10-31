import React, { useEffect, useState } from "react"
import axios from "axios"

const AdminDashboard = () => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await axios.get("/api/orders/stats/summary")
        setData(res.data.data.summary)
      } catch (e) {
        setError(e.response?.data?.message || "Failed to load stats")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <div className="p-6">Loading...</div>
  if (error) return <div className="p-6 text-red-600">{error}</div>
  if (!data) return null

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>
      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl shadow p-4">
          <div className="text-gray-500 text-sm">Total Orders</div>
          <div className="text-3xl font-bold">{data.totalOrders}</div>
        </div>
        <div className="bg-white rounded-2xl shadow p-4">
          <div className="text-gray-500 text-sm">Total Revenue</div>
          <div className="text-3xl font-bold">Rs. {data.totalRevenue}</div>
        </div>
        <div className="bg-white rounded-2xl shadow p-4">
          <div className="text-gray-500 text-sm">Today Orders</div>
          <div className="text-3xl font-bold">{data.todayOrders}</div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard