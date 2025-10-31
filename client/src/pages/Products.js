import React, { useEffect, useState } from "react"
import axios from "axios"
import { useCart } from "../contexts/CartContext"
import { Link } from "react-router-dom"
import { Toaster, toast } from "react-hot-toast"

const Products = () => {
  const { addItem } = useCart()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [products, setProducts] = useState([])
  const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1, limit: 12 })
  const [filters, setFilters] = useState({ search: "", category: "", sortBy: "createdAt", order: "desc" })

  const fetchProducts = async (page = 1) => {
    setLoading(true)
    setError(null)
    try {
      const params = {
        page,
        limit: pagination.limit,
        search: filters.search || undefined,
        category: filters.category || undefined,
        sortBy: filters.sortBy,
        order: filters.order,
      }
      const res = await axios.get("/api/products", { params })
      setProducts(res.data.data.products)
      setPagination(res.data.data.pagination)
    } catch (e) {
      setError(e.response?.data?.message || "Failed to load products")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.sortBy, filters.order])

  const handleAdd = (p) => {
    addItem({
      productId: p._id,
      name: p.name,
      price: p.price,
      quantity: 1,
      image: p.images?.[0] || "",
    })
    toast.success("Added to cart")
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <Toaster />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Products</h1>
          <div className="flex gap-2">
            <input
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              onKeyDown={(e) => e.key === "Enter" && fetchProducts(1)}
              placeholder="Search products..."
              className="border rounded-xl px-3 py-2"
            />
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters({ ...filters, sortBy: e.target.value })}
              className="border rounded-xl px-3 py-2"
            >
              <option value="createdAt">Newest</option>
              <option value="price">Price</option>
              <option value="name">Name</option>
            </select>
            <select
              value={filters.order}
              onChange={(e) => setFilters({ ...filters, order: e.target.value })}
              className="border rounded-xl px-3 py-2"
            >
              <option value="desc">Desc</option>
              <option value="asc">Asc</option>
            </select>
            <button
              onClick={() => fetchProducts(1)}
              className="px-4 py-2 rounded-xl bg-black text-white"
            >
              Apply
            </button>
          </div>
        </div>

        {loading && <p className="text-gray-600">Loading...</p>}
        {error && <p className="text-red-600">{error}</p>}

        {!loading && !error && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((p) => (
                <div key={p._id} className="bg-white rounded-2xl shadow p-4 flex flex-col">
                  <Link to={`/products/${p._id}`} className="block">
                    <img
                      src={p.images?.[0] || "https://via.placeholder.com/400x300?text=No+Image"}
                      alt={p.name}
                      className="w-full h-40 object-cover rounded-xl mb-3"
                    />
                    <h3 className="font-semibold text-lg">{p.name}</h3>
                  </Link>
                  <p className="text-sm text-gray-500 line-clamp-2">{p.description}</p>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <span className="font-bold">Rs. {p.price}</span>
                    <button
                      onClick={() => handleAdd(p)}
                      className="px-3 py-2 rounded-xl bg-emerald-600 text-white"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-center items-center gap-3 mt-8">
              <button
                className="px-3 py-2 rounded-xl border"
                onClick={() => fetchProducts(Math.max(1, (pagination.currentPage || 1) - 1))}
                disabled={!(pagination?.hasPrevPage)}
              >
                Prev
              </button>
              <span>
                Page {pagination?.currentPage || 1} / {pagination?.totalPages || 1}
              </span>
              <button
                className="px-3 py-2 rounded-xl border"
                onClick={() => fetchProducts((pagination.currentPage || 1) + 1)}
                disabled={!pagination?.hasNextPage}
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default Products