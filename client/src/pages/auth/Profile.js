import React, { useEffect, useState } from "react"
import { useAuth } from "../../contexts/AuthContext"
import axios from "axios"

const Profile = () => {
  const { user, logout } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/orders/my-orders",
          {
            withCredentials: true, // send cookies (JWT)
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        )
        setOrders(res.data.orders || [])
      } catch (error) {
        console.error("Error fetching orders:", error)
      } finally {
        setLoading(false)
      }
    }

    if (user) fetchOrders()
  }, [user])

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 flex items-center justify-center">
        <p className="text-gray-600 text-lg">No profile data available.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Profile</h1>

        {/* Profile Card */}
        <div className="bg-white shadow rounded-lg p-6 mb-8">
          <div className="flex items-center space-x-6">
            <div className="h-20 w-20 rounded-full bg-primary-600 flex items-center justify-center text-white text-2xl font-bold">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {user?.name}
              </h2>
              <p className="text-gray-600">{user?.email || user?.phone}</p>
              <span className="text-sm text-gray-500 capitalize">
                {user?.role}
              </span>
            </div>
          </div>

          {/* Logout button */}
          <div className="mt-6">
            <button
              onClick={logout}
              className="px-4 py-2 bg-red-600 text-white rounded-lg shadow hover:bg-red-700 transition"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Order History */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            Order History
          </h2>

          {loading ? (
            <p className="text-gray-500">Loading orders...</p>
          ) : orders.length === 0 ? (
            <p className="text-gray-500">No orders found.</p>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="border rounded-lg p-4 hover:shadow transition"
                >
                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-gray-800">
                      Order #{order._id.slice(-6)}
                    </h3>
                    <span
                      className={`px-3 py-1 text-sm rounded-full ${
                        order.status === "delivered"
                          ? "bg-green-100 text-green-600"
                          : order.status === "pending"
                          ? "bg-yellow-100 text-yellow-600"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <p className="text-gray-500 text-sm">
                    Placed on: {new Date(order.createdAt).toLocaleDateString()}
                  </p>

                  {/* Items */}
                  <ul className="mt-2 text-gray-700 text-sm list-disc pl-5">
                    {order.items.map((item) => (
                      <li key={item._id}>
                        {item.product?.name} × {item.quantity}
                      </li>
                    ))}
                  </ul>

                  <p className="mt-2 font-semibold text-gray-900">
                    Total: ${order.totalPrice.toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Profile
