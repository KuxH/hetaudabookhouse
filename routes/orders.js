const express = require("express")
const { body, query } = require("express-validator")
const Order = require("../models/Order")
const Product = require("../models/Product")
const auth = require("../middleware/auth")
const admin = require("../middleware/admin")
const validate = require("../middleware/validate")

const router = express.Router()

// @route   POST /api/orders
// @desc    Create a new order
// @access  Private
router.post(
  "/",
  [
    auth,
    body("items")
      .isArray({ min: 1 })
      .withMessage("Order must contain at least one item"),
    body("items.*.product").isMongoId().withMessage("Invalid product ID"),
    body("items.*.quantity")
      .isInt({ min: 1 })
      .withMessage("Quantity must be at least 1"),
    body("shippingAddress.name")
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage("Shipping name must be between 2 and 50 characters"),
    body("shippingAddress.phone")
      .matches(/^[0-9]{10}$/)
      .withMessage("Please provide a valid 10-digit phone number"),
    body("shippingAddress.street")
      .trim()
      .isLength({ min: 5, max: 100 })
      .withMessage("Street address must be between 5 and 100 characters"),
    body("shippingAddress.city")
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage("City must be between 2 and 50 characters"),
    body("shippingAddress.state")
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage("State must be between 2 and 50 characters"),
    body("paymentMethod")
      .optional()
      .isIn(["cash_on_delivery", "esewa", "khalti", "bank_transfer"])
      .withMessage("Invalid payment method"),
    body("notes")
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage("Notes cannot exceed 500 characters"),
    validate,
  ],
  async (req, res) => {
    try {
      const { items, shippingAddress, paymentMethod, notes } = req.body

      // Validate products and check stock
      const orderItems = []
      let subtotal = 0

      for (const item of items) {
        const product = await Product.findById(item.product)

        if (!product) {
          return res.status(404).json({
            success: false,
            message: `Product with ID ${item.product} not found`,
          })
        }

        if (!product.isActive) {
          return res.status(400).json({
            success: false,
            message: `Product ${product.name} is not available`,
          })
        }

        if (product.stock < item.quantity) {
          return res.status(400).json({
            success: false,
            message: `Insufficient stock for ${product.name}. Available: ${product.stock}`,
          })
        }

        // Calculate item total
        const itemTotal = product.price * item.quantity
        subtotal += itemTotal

        orderItems.push({
          product: product._id,
          name: product.name,
          price: product.price,
          quantity: item.quantity,
          image: product.images[0]?.url || "",
          totalPrice: itemTotal,
        })

        // Update product stock
        product.stock -= item.quantity
        await product.save()
      }

      // Calculate shipping cost (basic calculation)
      const shippingCost = subtotal > 1000 ? 0 : 100 // Free shipping above Rs. 1000
      const tax = subtotal * 0.13 // 13% VAT
      const total = subtotal + shippingCost + tax

      // Create order
      const order = new Order({
        user: req.user.id,
        items: orderItems,
        shippingAddress,
        paymentMethod: paymentMethod || "cash_on_delivery",
        subtotal,
        shippingCost,
        tax,
        total,
        notes,
      })

      await order.save()

      // Populate user details for response
      await order.populate("user", "name email phone")

      res.status(201).json({
        success: true,
        message: "Order created successfully",
        data: { order },
      })
    } catch (error) {
      console.error("Create order error:", error)
      res.status(500).json({
        success: false,
        message: "Server error while creating order",
      })
    }
  }
)

// @route   GET /api/orders
// @desc    Get user orders or all orders (admin)
// @access  Private
router.get(
  "/",
  [
    auth,
    query("page")
      .optional()
      .isInt({ min: 1 })
      .withMessage("Page must be a positive integer"),
    query("limit")
      .optional()
      .isInt({ min: 1, max: 50 })
      .withMessage("Limit must be between 1 and 50"),
    query("status")
      .optional()
      .isIn([
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
      ])
      .withMessage("Invalid order status"),
    validate,
  ],
  async (req, res) => {
    try {
      const { page = 1, limit = 10, status } = req.query
      const skip = (parseInt(page) - 1) * parseInt(limit)

      // Build filter
      const filter = {}
      if (req.user.role === "admin") {
        // Admin can see all orders
        if (status) filter.orderStatus = status
      } else {
        // Regular users can only see their own orders
        filter.user = req.user.id
        if (status) filter.orderStatus = status
      }

      // Execute query
      const orders = await Order.find(filter)
        .populate("user", "name email phone")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))

      // Get total count
      const total = await Order.countDocuments(filter)

      // Calculate pagination info
      const totalPages = Math.ceil(total / parseInt(limit))
      const hasNextPage = page < totalPages
      const hasPrevPage = page > 1

      res.json({
        success: true,
        data: {
          orders,
          pagination: {
            currentPage: parseInt(page),
            totalPages,
            totalOrders: total,
            hasNextPage,
            hasPrevPage,
            limit: parseInt(limit),
          },
        },
      })
    } catch (error) {
      console.error("Get orders error:", error)
      res.status(500).json({
        success: false,
        message: "Server error while fetching orders",
      })
    }
  }
)

// @route   GET /api/orders/:id
// @desc    Get single order by ID
// @access  Private
router.get("/:id", auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email phone")
      .populate("items.product", "name images")

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      })
    }

    // Check if user can access this order
    if (
      req.user.role !== "admin" &&
      order.user._id.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You can only view your own orders.",
      })
    }

    res.json({
      success: true,
      data: { order },
    })
  } catch (error) {
    console.error("Get order error:", error)
    if (error.kind === "ObjectId") {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      })
    }
    res.status(500).json({
      success: false,
      message: "Server error while fetching order",
    })
  }
})

// @route   PUT /api/orders/:id/status
// @desc    Update order status (Admin only)
// @access  Private/Admin
router.put(
  "/:id/status",
  [
    auth,
    admin,
    body("orderStatus")
      .isIn([
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
      ])
      .withMessage("Invalid order status"),
    body("notes")
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage("Notes cannot exceed 500 characters"),
    validate,
  ],
  async (req, res) => {
    try {
      const { orderStatus, notes, trackingNumber } = req.body
      const order = await Order.findById(req.params.id)

      if (!order) {
        return res.status(404).json({
          success: false,
          message: "Order not found",
        })
      }

      // Update order status
      order.orderStatus = orderStatus

      // Set delivered date if status is delivered
      if (orderStatus === "delivered") {
        order.deliveredAt = new Date()
      }

      // Set cancelled date if status is cancelled
      if (orderStatus === "cancelled") {
        order.cancelledAt = new Date()
      }

      if (notes) order.notes = notes
      if (trackingNumber) order.trackingNumber = trackingNumber

      await order.save()

      res.json({
        success: true,
        message: "Order status updated successfully",
        data: { order },
      })
    } catch (error) {
      console.error("Update order status error:", error)
      if (error.kind === "ObjectId") {
        return res.status(404).json({
          success: false,
          message: "Order not found",
        })
      }
      res.status(500).json({
        success: false,
        message: "Server error while updating order status",
      })
    }
  }
)

// @route   PUT /api/orders/:id/payment-status
// @desc    Update payment status (Admin only)
// @access  Private/Admin
router.put(
  "/:id/payment-status",
  [
    auth,
    admin,
    body("paymentStatus")
      .isIn(["pending", "completed", "failed", "refunded"])
      .withMessage("Invalid payment status"),
    validate,
  ],
  async (req, res) => {
    try {
      const { paymentStatus } = req.body
      const order = await Order.findById(req.params.id)

      if (!order) {
        return res.status(404).json({
          success: false,
          message: "Order not found",
        })
      }

      order.paymentStatus = paymentStatus
      await order.save()

      res.json({
        success: true,
        message: "Payment status updated successfully",
        data: { order },
      })
    } catch (error) {
      console.error("Update payment status error:", error)
      if (error.kind === "ObjectId") {
        return res.status(404).json({
          success: false,
          message: "Order not found",
        })
      }
      res.status(500).json({
        success: false,
        message: "Server error while updating payment status",
      })
    }
  }
)

// @route   GET /api/orders/stats/summary
// @desc    Get order statistics (Admin only)
// @access  Private/Admin
router.get("/stats/summary", auth, admin, async (req, res) => {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const thisMonth = new Date()
    thisMonth.setDate(1)
    thisMonth.setHours(0, 0, 0, 0)

    const stats = await Order.aggregate([
      {
        $facet: {
          totalOrders: [{ $count: "count" }],
          totalRevenue: [{ $group: { _id: null, total: { $sum: "$total" } } }],
          todayOrders: [
            { $match: { createdAt: { $gte: today } } },
            { $count: "count" },
          ],
          todayRevenue: [
            { $match: { createdAt: { $gte: today } } },
            { $group: { _id: null, total: { $sum: "$total" } } },
          ],
          monthOrders: [
            { $match: { createdAt: { $gte: thisMonth } } },
            { $count: "count" },
          ],
          monthRevenue: [
            { $match: { createdAt: { $gte: thisMonth } } },
            { $group: { _id: null, total: { $sum: "$total" } } },
          ],
          statusBreakdown: [
            { $group: { _id: "$orderStatus", count: { $sum: 1 } } },
          ],
        },
      },
    ])

    const summary = {
      totalOrders: stats[0].totalOrders[0]?.count || 0,
      totalRevenue: stats[0].totalRevenue[0]?.total || 0,
      todayOrders: stats[0].todayOrders[0]?.count || 0,
      todayRevenue: stats[0].todayRevenue[0]?.total || 0,
      monthOrders: stats[0].monthOrders[0]?.count || 0,
      monthRevenue: stats[0].monthRevenue[0]?.total || 0,
      statusBreakdown: stats[0].statusBreakdown,
    }

    res.json({
      success: true,
      data: { summary },
    })
  } catch (error) {
    console.error("Get order stats error:", error)
    res.status(500).json({
      success: false,
      message: "Server error while fetching order statistics",
    })
  }
})

module.exports = router
