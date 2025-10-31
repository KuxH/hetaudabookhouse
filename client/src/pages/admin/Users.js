import React, { useEffect, useState } from "react"
import axios from "axios"

const AdminUsers = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await axios.get("/api/users", { params: { limit: 50 } })
        setUsers(res.data.data.users)
      } catch (e) {
        setError(e.response?.data?.message || "Failed to load users")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return <div className="p-6">Loading...</div>
  if (error) return <div className="p-6 text-red-600">{error}</div>

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Users</h1>
      <div className="bg-white rounded-2xl shadow divide-y">
        {users.map((u) => (
          <div key={u._id} className="p-4 flex items-center justify-between">
            <div>
              <div className="font-semibold">{u.name}</div>
              <div className="text-sm text-gray-500">{u.phone}</div>
            </div>
            <div className="text-sm">{u.role}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default AdminUsers
