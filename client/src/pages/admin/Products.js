import React, { useEffect, useState } from "react"
import axios from "axios"
import { Link } from "react-router-dom"

const AdminProducts = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await axios.get("/api/products", { params: { limit: 50 } })
      setProducts(res.data.data.products)
    } catch (e) {
      setError(e.response?.data?.message || "Failed to load products")
    } finally {
      setLoading(false)
    }
  }

  useEffect(()=>{ load() }, [])

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Products</h1>
        <Link to="/admin/products/add" className="px-3 py-2 rounded-xl bg-black text-white">Add product</Link>
      </div>
      {loading && <p>Loading...</p>}
      {error && <p className="text-red-600">{error}</p>}
      <div className="bg-white rounded-2xl shadow divide-y">
        {products.map((p)=>(
          <div key={p._id} className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src={p.images?.[0] || "https://via.placeholder.com/60"} alt={p.name} className="w-14 h-14 object-cover rounded-xl"/>
              <div>
                <div className="font-semibold">{p.name}</div>
                <div className="text-sm text-gray-500">Rs. {p.price}</div>
              </div>
            </div>
            <Link to={`/admin/products/edit/${p._id}`} className="text-blue-600">Edit</Link>
          </div>
        ))}
      </div>
    </div>
  )
}

export default AdminProducts