const express = require("express")
const { body, query } = require("express-validator")
const User = require("../models/User")
const auth = require("../middleware/auth")
const admin = require("../middleware/admin")
const validate = require("../middleware/validate")

const router = express.Router()

// @route   GET /api/users
// @desc    Get all users (Admin only)
// @access  Private/Admin
router.get(
  "/",
  [
    auth,
    admin,
    query("page")
      .optional()
      .isInt({ min: 1 })
      .withMessage("Page must be a positive integer"),
    query("limit")
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage("Limit must be between 1 and 100"),
    query("role")
      .optional()
      .isIn(["user", "admin"])
      .withMessage("Invalid role"),
    query("isActive")
      .optional()
      .isBoolean()
      .withMessage("isActive must be a boolean"),
    query("search")
      .optional()
      .trim()
      .isLength({ min: 2 })
      .withMessage("Search term must be at least 2 characters"),
    validate,
  ],
  async (req, res) => {
    try {
      const { page = 1, limit = 20, role, isActive, search } = req.query
      const skip = (parseInt(page) - 1) * parseInt(limit)

      // Build filter
      const filter = {}
      if (role) filter.role = role
      if (isActive !== undefined) filter.isActive = isActive === "true"

      if (search) {
        filter.$or = [
          { name: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
          { phone: { $regex: search, $options: "i" } },
        ]
      }

      // Execute query
      const users = await User.find(filter)
        .select("-password")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))

      // Get total count
      const total = await User.countDocuments(filter)

      // Calculate pagination info
      const totalPages = Math.ceil(total / parseInt(limit))
      const hasNextPage = page < totalPages
      const hasPrevPage = page > 1

      res.json({
        success: true,
        data: {
          users,
          pagination: {
            currentPage: parseInt(page),
            totalPages,
            totalUsers: total,
            hasNextPage,
            hasPrevPage,
            limit: parseInt(limit),
          },
        },
      })
    } catch (error) {
      console.error("Get users error:", error)
      res.status(500).json({
        success: false,
        message: "Server error while fetching users",
      })
    }
  }
)

// @route   GET /api/users/:id
// @desc    Get single user by ID (Admin only)
// @access  Private/Admin
router.get("/:id", [auth, admin], async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password")

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      })
    }

    res.json({
      success: true,
      data: { user },
    })
  } catch (error) {
    console.error("Get user error:", error)
    if (error.kind === "ObjectId") {
      return res.status(404).json({
        success: false,
        message: "User not found",
      })
    }
    res.status(500).json({
      success: false,
      message: "Server error while fetching user",
    })
  }
})

// @route   PUT /api/users/:id/role
// @desc    Update user role (Admin only)
// @access  Private/Admin
router.put(
  "/:id/role",
  [
    auth,
    admin,
    body("role")
      .isIn(["user", "admin"])
      .withMessage("Role must be either user or admin"),
    validate,
  ],
  async (req, res) => {
    try {
      const { role } = req.body
      const user = await User.findById(req.params.id)

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        })
      }

      // Prevent admin from changing their own role
      if (user._id.toString() === req.user.id) {
        return res.status(400).json({
          success: false,
          message: "You cannot change your own role",
        })
      }

      user.role = role
      await user.save()

      res.json({
        success: true,
        message: "User role updated successfully",
        data: {
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            isActive: user.isActive,
          },
        },
      })
    } catch (error) {
      console.error("Update user role error:", error)
      if (error.kind === "ObjectId") {
        return res.status(404).json({
          success: false,
          message: "User not found",
        })
      }
      res.status(500).json({
        success: false,
        message: "Server error while updating user role",
      })
    }
  }
)

// @route   PUT /api/users/:id/status
// @desc    Toggle user account status (Admin only)
// @access  Private/Admin
router.put(
  "/:id/status",
  [
    auth,
    admin,
    body("isActive").isBoolean().withMessage("isActive must be a boolean"),
    validate,
  ],
  async (req, res) => {
    try {
      const { isActive } = req.body
      const user = await User.findById(req.params.id)

      if (!user) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        })
      }

      // Prevent admin from deactivating their own account
      if (user._id.toString() === req.user.id) {
        return res.status(400).json({
          success: false,
          message: "You cannot deactivate your own account",
        })
      }

      user.isActive = isActive
      await user.save()

      res.json({
        success: true,
        message: `User account ${
          isActive ? "activated" : "deactivated"
        } successfully`,
        data: {
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            isActive: user.isActive,
          },
        },
      })
    } catch (error) {
      console.error("Update user status error:", error)
      if (error.kind === "ObjectId") {
        return res.status(404).json({
          success: false,
          message: "User not found",
        })
      }
      res.status(500).json({
        success: false,
        message: "Server error while updating user status",
      })
    }
  }
)

// @route   GET /api/users/stats/summary
// @desc    Get user statistics (Admin only)
// @access  Private/Admin
router.get("/stats/summary", auth, admin, async (req, res) => {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const thisMonth = new Date()
    thisMonth.setDate(1)
    thisMonth.setHours(0, 0, 0, 0)

    const stats = await User.aggregate([
      {
        $facet: {
          totalUsers: [{ $count: "count" }],
          activeUsers: [{ $match: { isActive: true } }, { $count: "count" }],
          inactiveUsers: [{ $match: { isActive: false } }, { $count: "count" }],
          todayRegistrations: [
            { $match: { createdAt: { $gte: today } } },
            { $count: "count" },
          ],
          monthRegistrations: [
            { $match: { createdAt: { $gte: thisMonth } } },
            { $count: "count" },
          ],
          roleBreakdown: [{ $group: { _id: "$role", count: { $sum: 1 } } }],
          recentRegistrations: [
            { $sort: { createdAt: -1 } },
            { $limit: 5 },
            { $project: { name: 1, email: 1, role: 1, createdAt: 1 } },
          ],
        },
      },
    ])

    const summary = {
      totalUsers: stats[0].totalUsers[0]?.count || 0,
      activeUsers: stats[0].activeUsers[0]?.count || 0,
      inactiveUsers: stats[0].inactiveUsers[0]?.count || 0,
      todayRegistrations: stats[0].todayRegistrations[0]?.count || 0,
      monthRegistrations: stats[0].monthRegistrations[0]?.count || 0,
      roleBreakdown: stats[0].roleBreakdown,
      recentRegistrations: stats[0].recentRegistrations,
    }

    res.json({
      success: true,
      data: { summary },
    })
  } catch (error) {
    console.error("Get user stats error:", error)
    res.status(500).json({
      success: false,
      message: "Server error while fetching user statistics",
    })
  }
})

module.exports = router
