const express = require("express")
const router = express.Router()
const User = require("../models/User")
const jwt = require("jsonwebtoken")
const auth = require("../middleware/auth") // ✅ import middleware

// =================== REGISTER ===================
router.post("/register", async (req, res) => {
  try {
    const { name, email, phone, password, address } = req.body

    if (!name || !email || !phone || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Please fill all required fields" })
    }

    const user = await User.create({
      name,
      email,
      phone,
      password,
      address,
    })

    // Generate JWT
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    })

    // Set cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    })

    res.status(201).json({
      success: true,
      message: "✅ User registered & logged in successfully",
      token, // ✅ send token for frontend localStorage
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    })
  } catch (error) {
    console.error("❌ Registration error:", error)

    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0]
      return res.status(400).json({
        success: false,
        message:
          field === "phone"
            ? "📱 Phone number already registered"
            : "📧 Email already registered",
      })
    }

    res.status(500).json({
      success: false,
      message: "❌ Server error. Please try again later.",
    })
  }
})

// =================== LOGIN ===================
router.post("/login", async (req, res) => {
  try {
    const { phone, password } = req.body

    if (!phone || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Please enter phone and password" })
    }

    const user = await User.findOne({ phone }).select("+password")
    if (!user) {
      return res.status(400).json({ success: false, message: "User not found" })
    }

    const isMatch = await user.comparePassword(password)
    if (!isMatch) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid phone or password" })
    }

    // Generate JWT
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    })

    // Set cookie
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })

    res.json({
      success: true,
      message: "✅ Login successful",
      token, // ✅ send token for frontend localStorage
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
      },
    })
  } catch (error) {
    console.error("❌ Login error:", error)
    res.status(500).json({ success: false, message: "Server error" })
  }
})

// =================== LOGOUT ===================
router.post("/logout", (req, res) => {
  res.clearCookie("token")
  res.json({ success: true, message: "✅ Logged out successfully" })
})

// =================== GET CURRENT USER ===================
router.get("/me", auth, async (req, res) => {
  res.json({
    success: true,
    user: req.user,
  })
})

module.exports = router
