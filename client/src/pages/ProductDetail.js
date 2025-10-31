import React, { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import axios from "axios"
import { useCart } from "../contexts/CartContext"
import { Toaster, toast } from "react-hot-toast"

const ProductDetail = () => {
  const { id } = useParams()
  const { addItem } = useCart()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [qty, setQty] = useState(1)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await axios.get(`/api/products/${id}`)
        setProduct(res.data.data.product)
      } catch (e) {
        setError(e.response?.data?.message || "Failed to load product")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const addToCart = () => {
    if (!product) return
    addItem({
      productId: product._id,
      name: product.name,
      price: product.price,
      quantity: qty,
      image: product.images?.[0] || "",
    })
    toast.success("Added to cart")
  }

  if (loading) return <div className="p-6">Loading...</div>
  if (error) return <div className="p-6 text-red-600">{error}</div>
  if (!product) return null

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <Toaster />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-8">
        <img
          src={product.images?.[0] || "https://via.placeholder.com/600x400?text=No+Image"}
          alt={product.name}
          className="w-full rounded-2xl shadow"
        />
        <div>
          <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
          <p className="text-gray-600 mb-4">{product.description}</p>
          <div className="flex items-center gap-3 mb-6">
            <span className="text-2xl font-bold">Rs. {product.price}</span>
            <input
              type="number"
              min="1"
              value={qty}
              onChange={(e) => setQty(parseInt(e.target.value) || 1)}
              className="border rounded-xl px-3 py-2 w-24"
            />
          </div>
          <button onClick={addToCart} className="px-5 py-3 rounded-xl bg-black text-white">
            Add to cart
          </button>
        </div>
      </div>
    </div>
  )
}

export default ProductDetail