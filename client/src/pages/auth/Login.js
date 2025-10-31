import React, { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../../contexts/AuthContext"

const Login = () => {
  const [phoneNumber, setPhoneNumber] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)

    const phoneRegex = /^9[6-9]\d{8}$/
    if (!phoneNumber || !phoneRegex.test(phoneNumber)) {
      setLoading(false)
      return alert("Enter a valid Nepal phone number")
    }

    if (!password || password.length < 6) {
      setLoading(false)
      return alert("Password must be at least 6 characters")
    }

    const res = await login(phoneNumber, password)

    if (res.success) {
      setPhoneNumber("")
      setPassword("")
      navigate("/") // ✅ redirect
    }

    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          Login
        </h2>
        <form onSubmit={handleLogin} className="space-y-4">
          {/* Phone Input */}
          <div className="flex">
            <span className="inline-flex items-center px-3 rounded-l border border-r-0 bg-gray-200 text-gray-700">
              +977
            </span>
            <input
              type="tel"
              placeholder="98xxxxxxxx"
              value={phoneNumber}
              onChange={(e) => {
                const input = e.target.value
                if (/^\d{0,10}$/.test(input)) setPhoneNumber(input)
              }}
              className="w-full border border-gray-300 rounded-r px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* Password Input */}
          <input
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-green-500"
            required
          />

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  )
}

export default Login
