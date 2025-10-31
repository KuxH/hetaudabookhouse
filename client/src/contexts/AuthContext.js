import React, { createContext, useContext, useReducer, useEffect } from "react"
import axios from "axios"
import toast from "react-hot-toast"

const AuthContext = createContext()

// ✅ Configure axios globally
axios.defaults.baseURL = "http://localhost:5000"
axios.defaults.withCredentials = true

const initialState = {
  user: null,
  token: localStorage.getItem("token") || null,
  isAuthenticated: !!localStorage.getItem("token"),
  loading: true,
  error: null,
}

function authReducer(state, action) {
  switch (action.type) {
    case "AUTH_START":
      return { ...state, loading: true, error: null }
    case "AUTH_SUCCESS":
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        loading: false,
        error: null,
      }
    case "AUTH_FAIL":
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
        error: action.payload || null,
      }
    case "LOGOUT":
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
      }
    default:
      return state
  }
}

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState)

  // ✅ Sync token with axios + localStorage
  useEffect(() => {
    if (state.token) {
      axios.defaults.headers.common.Authorization = `Bearer ${state.token}`
      localStorage.setItem("token", state.token)
    } else {
      delete axios.defaults.headers.common.Authorization
      localStorage.removeItem("token")
    }
  }, [state.token])

  // ✅ Load user once on mount (restore session from localStorage)
  useEffect(() => {
    const loadUser = async () => {
      if (!state.token) {
        dispatch({ type: "AUTH_FAIL" })
        return
      }
      try {
        const res = await axios.get("http://localhost:5000/api/auth/me", {
          headers: { Authorization: `Bearer ${state.token}` }, // force header
        })
        dispatch({
          type: "AUTH_SUCCESS",
          payload: { user: res.data.user, token: state.token },
        })
      } catch (err) {
        console.error("Auth check failed:", err.response?.data || err.message)
        dispatch({ type: "AUTH_FAIL", payload: "Session expired" })
        localStorage.removeItem("token")
      }
    }
    loadUser()
  }, []) // run only once on mount

  // ✅ Load user again when token changes (after login)
  useEffect(() => {
    if (!state.token) return
    const fetchUser = async () => {
      try {
        const res = await axios.get("/api/auth/me")
        dispatch({
          type: "AUTH_SUCCESS",
          payload: { user: res.data.user, token: state.token },
        })
      } catch {
        dispatch({ type: "AUTH_FAIL", payload: "Session expired" })
      }
    }
    fetchUser()
  }, [state.token])

  // ✅ Login
  const login = async (phone, password) => {
    dispatch({ type: "AUTH_START" })
    try {
      const res = await axios.post("/api/auth/login", { phone, password })
      dispatch({
        type: "AUTH_SUCCESS",
        payload: { user: res.data.user, token: res.data.token },
      })
      toast.success("Login successful")
      return { success: true }
    } catch (e) {
      const msg = e.response?.data?.message || "Login failed"
      dispatch({ type: "AUTH_FAIL", payload: msg })
      toast.error(msg)
      return { success: false, message: msg }
    }
  }

  // ✅ Logout
  const logout = () => {
    dispatch({ type: "LOGOUT" })
    localStorage.removeItem("token")
    toast.success("Logged out")
  }

  return (
    <AuthContext.Provider
      value={{
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        loading: state.loading,
        error: state.error,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
