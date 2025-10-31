import React, { useEffect, useState } from "react"
import axios from "axios"
import { useParams, useNavigate } from "react-router-dom"

const EditProduct = () => {
  const { id } = useParams()
  const [form, setForm] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(()=>{
    const load = async () => {
      try {
        const res = await axios.get(`/api/products/${id}`)
        const p = res.data.data.product
        setForm({ name: p.name, description: p.description, category: p.category, price: p.price, stock: p.stock, images: p.images || [] })
      } catch (e) {
        alert("Failed to load product")
      } finally {
        setLoading(false)
      }
    }
    load()
  },[id])

  const onFile = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const formData = new FormData()
    formData.append("image", file)
    setUploading(true)
    try {
      const res = await axios.post("/api/upload", formData, { headers: { "Content-Type": "multipart/form-data" } })
      const url = res.data?.data?.imageUrl
      setForm((prev) => ({ ...prev, images: url ? [url] : [] }))
    } catch (err) {
      alert(err.response?.data?.message || "Upload failed")
    } finally {
      setUploading(false)
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    try {
      await axios.put(`/api/products/${id}`, form)
      navigate("/admin/products")
    } catch (e) {
      alert(e.response?.data?.message || "Failed to update product")
    }
  }

  if (loading || !form) return <div className="p-6">Loading...</div>

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Edit Product</h1>
      <form onSubmit={submit} className="space-y-3">
        {["name","description","category"].map((k)=>(
          <input key={k} placeholder={k} value={form[k]} onChange={(e)=>setForm({ ...form, [k]: e.target.value })} className="w-full border rounded-xl px-3 py-2" />
        ))}
        <div className="grid grid-cols-2 gap-3">
          <input type="number" placeholder="price" value={form.price} onChange={(e)=>setForm({ ...form, price: Number(e.target.value) })} className="w-full border rounded-xl px-3 py-2" />
          <input type="number" placeholder="stock" value={form.stock} onChange={(e)=>setForm({ ...form, stock: Number(e.target.value) })} className="w-full border rounded-xl px-3 py-2" />
        </div>

        <div className="space-y-2">
          <label className="block text-sm font-medium">Product Image</label>
          <input type="file" accept="image/*" onChange={onFile} className="block" />
          {uploading && <div className="text-sm text-gray-500">Uploading...</div>}
          {form.images?.[0] && (
            <img src={form.images[0]} alt="preview" className="w-28 h-28 rounded-xl object-cover border" />
          )}
        </div>

        <button className="px-4 py-2 rounded-xl bg-black text-white">Save</button>
      </form>
    </div>
  )
}

export default EditProduct