import React, { useState } from "react"
import axios from "axios"
import { useNavigate } from "react-router-dom"

const AddProduct = () => {
  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "",
    price: 0,
    stock: 0,
    images: [], // will store objects {url, alt, isPrimary}
  })
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  // 📌 Upload image and save as object (not just string)
  const onFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const formData = new FormData()
    formData.append("image", file)
    setUploading(true)
    try {
      const res = await axios.post("/api/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      const url = res.data?.data?.imageUrl
      if (url) {
        setForm((prev) => ({
          ...prev,
          images: [
            ...prev.images,
            {
              url,
              alt: prev.name || "product image",
              isPrimary: prev.images.length === 0, // first image = primary
            },
          ],
        }))
      }
    } catch (err) {
      alert(err.response?.data?.message || "Upload failed")
    } finally {
      setUploading(false)
    }
  }

  // 📌 Submit new product
  const submit = async (e) => {
    e.preventDefault()

    // ✅ Frontend validation
    if (!form.name.trim() || form.name.trim().length < 2) {
      return alert("Product name must be at least 2 characters")
    }
    if (!form.description.trim() || form.description.trim().length < 10) {
      return alert("Product description must be at least 10 characters")
    }
    if (
      ![
        "stationery",
        "sports",
        "toys",
        "books",
        "electronics",
        "musical instruments",
        "other",
      ].includes(form.category)
    ) {
      return alert("Please select a valid category")
    }
    if (!form.price || form.price <= 0) {
      return alert("Price must be greater than 0")
    }
    if (!form.stock || form.stock < 0) {
      return alert("Stock cannot be negative")
    }
    if (!form.images.length) {
      return alert("At least one product image is required")
    }

    setLoading(true)
    try {
      const token = localStorage.getItem("token") // 🔑 must exist after login

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        price: Number(form.price),
        stock: Number(form.stock),
        images: form.images.map((img) => ({ url: img.url })), // backend expects {url}
      }

      console.log("✅ Payload being sent:", payload)

      await axios.post("/api/products", payload, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // 🔑 required
        },
      })

      navigate("/admin/products")
    } catch (e) {
      console.error("❌ Add product error:", e.response?.data)
      alert(
        e.response?.data?.errors?.[0]?.msg ||
          e.response?.data?.message ||
          "Failed to add product"
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Add Product</h1>
      <form onSubmit={submit} className="space-y-3">
        {/* Name */}
        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full border rounded-xl px-3 py-2"
        />

        {/* Description */}
        <textarea
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full border rounded-xl px-3 py-2"
          rows={3}
        />

        {/* Category */}
        <div className="space-y-2">
          <label className="block text-sm font-medium">Category</label>
          <div className="grid grid-cols-2 gap-2">
            {[
              "stationery",
              "sports",
              "toys",
              "books",
              "electronics",
              "musical instruments",
              "other",
            ].map((cat) => (
              <label
                key={cat}
                className={`flex items-center space-x-2 border rounded-lg px-3 py-2 cursor-pointer ${
                  form.category === cat ? "bg-gray-200" : ""
                }`}
              >
                <input
                  type="radio"
                  name="category"
                  value={cat}
                  checked={form.category === cat}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                />
                <span className="capitalize">{cat}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Price & Stock */}
        <div className="grid grid-cols-2 gap-3">
          <input
            type="number"
            placeholder="Price"
            value={form.price}
            onChange={(e) =>
              setForm({ ...form, price: Number(e.target.value) })
            }
            className="w-full border rounded-xl px-3 py-2"
          />
          <input
            type="number"
            placeholder="Stock"
            value={form.stock}
            onChange={(e) =>
              setForm({ ...form, stock: Number(e.target.value) })
            }
            className="w-full border rounded-xl px-3 py-2"
          />
        </div>

        {/* File upload */}
        <div className="space-y-2">
          <label className="block text-sm font-medium">Product Image</label>
          <input
            type="file"
            accept="image/*"
            onChange={onFile}
            className="block"
          />
          {uploading && (
            <div className="text-sm text-gray-500">Uploading...</div>
          )}
          {form.images?.[0] && (
            <img
              src={form.images[0].url}
              alt="preview"
              className="w-28 h-28 rounded-xl object-cover border"
            />
          )}
        </div>

        <button
          disabled={loading}
          className="px-4 py-2 rounded-xl bg-black text-white"
        >
          {loading ? "Saving..." : "Save"}
        </button>
      </form>
    </div>
  )
}

export default AddProduct
