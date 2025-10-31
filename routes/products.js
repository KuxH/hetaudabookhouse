const express = require("express")
const { body, query } = require("express-validator")
const Product = require("../models/Product")
const auth = require("../middleware/auth")
const admin = require("../middleware/admin")
const validate = require("../middleware/validate")

const router = express.Router()

// @route   GET /api/products
// @desc    Get all products with filtering, search, and pagination
// @access  Public
router.get(
  "/",
  [
    query("page")
      .optional()
      .isInt({ min: 1 })
      .withMessage("Page must be a positive integer"),
    query("limit")
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage("Limit must be between 1 and 100"),
    query("category")
      .optional()
      .isIn([
        "stationery",
        "sports",
        "toys",
        "books",
        "electronics",
        "musical instruments",
        "other",
      ])
      .withMessage("Invalid category"),
    query("minPrice")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("Minimum price must be a positive number"),
    query("maxPrice")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("Maximum price must be a positive number"),
    query("sort")
      .optional()
      .isIn(["name", "price", "createdAt", "averageRating"])
      .withMessage("Invalid sort field"),
    query("order")
      .optional()
      .isIn(["asc", "desc"])
      .withMessage("Sort order must be asc or desc"),
    validate,
  ],
  async (req, res) => {
    try {
      const {
        page = 1,
        limit = 12,
        category,
        search,
        minPrice,
        maxPrice,
        sort = "createdAt",
        order = "desc",
        featured,
      } = req.query

      const filter = { isActive: true }

      if (category) filter.category = category
      if (featured === "true") filter.isFeatured = true

      if (minPrice || maxPrice) {
        filter.price = {}
        if (minPrice) filter.price.$gte = parseFloat(minPrice)
        if (maxPrice) filter.price.$lte = parseFloat(maxPrice)
      }

      if (search) {
        filter.$text = { $search: search }
      }

      const sortObj = {}
      sortObj[sort] = order === "asc" ? 1 : -1

      const skip = (parseInt(page) - 1) * parseInt(limit)

      const products = await Product.find(filter)
        .sort(sortObj)
        .skip(skip)
        .limit(parseInt(limit))
        .select("-ratings")

      const total = await Product.countDocuments(filter)
      const totalPages = Math.ceil(total / parseInt(limit))
      const hasNextPage = page < totalPages
      const hasPrevPage = page > 1

      res.json({
        success: true,
        data: {
          products,
          pagination: {
            currentPage: parseInt(page),
            totalPages,
            totalProducts: total,
            hasNextPage,
            hasPrevPage,
            limit: parseInt(limit),
          },
        },
      })
    } catch (error) {
      console.error("Get products error:", error)
      res.status(500).json({
        success: false,
        message: "Server error while fetching products",
      })
    }
  }
)

// @route   GET /api/products/:id
// @desc    Get single product by ID
// @access  Public
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      "ratings.user",
      "name"
    )

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      })
    }

    if (!product.isActive) {
      return res.status(404).json({
        success: false,
        message: "Product not available",
      })
    }

    res.json({
      success: true,
      data: { product },
    })
  } catch (error) {
    console.error("Get product error:", error)
    if (error.kind === "ObjectId") {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      })
    }
    res.status(500).json({
      success: false,
      message: "Server error while fetching product",
    })
  }
})

// @route   POST /api/products
// @desc    Create a new product (Admin only)
// @access  Private/Admin
router.post(
  "/",
  [
    auth,
    admin,
    body("name")
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage("Product name must be between 2 and 100 characters"),
    body("description")
      .trim()
      .isLength({ min: 10, max: 1000 })
      .withMessage("Description must be between 10 and 1000 characters"),
    body("category")
      .isIn([
        "stationery",
        "sports",
        "toys",
        "books",
        "electronics",
        "musical instruments",
        "other",
      ])
      .withMessage("Invalid category"),
    body("price")
      .isFloat({ min: 0 })
      .withMessage("Price must be a positive number"),
    body("stock")
      .isInt({ min: 0 })
      .withMessage("Stock must be a non-negative integer"),
    body("images")
      .isArray({ min: 1 })
      .withMessage("At least one image is required"),
    body("images.*.url").isURL().withMessage("Invalid image URL"),
    validate,
  ],
  async (req, res) => {
    try {
      const product = new Product(req.body)
      await product.save()

      res.status(201).json({
        success: true,
        message: "Product created successfully",
        data: { product },
      })
    } catch (error) {
      console.error("Create product error:", error)
      res.status(500).json({
        success: false,
        message: "Server error while creating product",
      })
    }
  }
)

// @route   PUT /api/products/:id
// @desc    Update product (Admin only)
// @access  Private/Admin
router.put(
  "/:id",
  [
    auth,
    admin,
    body("name")
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage("Product name must be between 2 and 100 characters"),
    body("description")
      .optional()
      .trim()
      .isLength({ min: 10, max: 1000 })
      .withMessage("Description must be between 10 and 1000 characters"),
    body("category")
      .optional()
      .isIn([
        "stationery",
        "sports",
        "toys",
        "books",
        "electronics",
        "musical instruments",
        "other",
      ])
      .withMessage("Invalid category"),
    body("price")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("Price must be a positive number"),
    body("stock")
      .optional()
      .isInt({ min: 0 })
      .withMessage("Stock must be a non-negative integer"),
    validate,
  ],
  async (req, res) => {
    try {
      const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      })

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        })
      }

      res.json({
        success: true,
        message: "Product updated successfully",
        data: { product },
      })
    } catch (error) {
      console.error("Update product error:", error)
      if (error.kind === "ObjectId") {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        })
      }
      res.status(500).json({
        success: false,
        message: "Server error while updating product",
      })
    }
  }
)

// @route   DELETE /api/products/:id
// @desc    Delete product (Admin only)
// @access  Private/Admin
router.delete("/:id", [auth, admin], async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      })
    }

    // Soft delete - set isActive to false
    product.isActive = false
    await product.save()

    res.json({
      success: true,
      message: "Product deleted successfully",
    })
  } catch (error) {
    console.error("Delete product error:", error)
    if (error.kind === "ObjectId") {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      })
    }
    res.status(500).json({
      success: false,
      message: "Server error while deleting product",
    })
  }
})

// @route   POST /api/products/:id/ratings
// @desc    Add product rating and review
// @access  Private
router.post(
  "/:id/ratings",
  [
    auth,
    body("rating")
      .isInt({ min: 1, max: 5 })
      .withMessage("Rating must be between 1 and 5"),
    body("review")
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage("Review cannot exceed 500 characters"),
    validate,
  ],
  async (req, res) => {
    try {
      const { rating, review } = req.body
      const product = await Product.findById(req.params.id)

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        })
      }

      // Check if user already rated this product
      const existingRating = product.ratings.find(
        (r) => r.user.toString() === req.user.id
      )

      if (existingRating) {
        return res.status(400).json({
          success: false,
          message: "You have already rated this product",
        })
      }

      // Add new rating
      product.ratings.push({
        user: req.user.id,
        rating,
        review,
      })

      await product.save()

      res.status(201).json({
        success: true,
        message: "Rating added successfully",
        data: { product },
      })
    } catch (error) {
      console.error("Add rating error:", error)
      if (error.kind === "ObjectId") {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        })
      }
      res.status(500).json({
        success: false,
        message: "Server error while adding rating",
      })
    }
  }
)

// @route   GET /api/products/categories/all
// @desc    Get all product categories with counts
// @access  Public
router.get("/categories/all", async (req, res) => {
  try {
    const categories = await Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
          totalValue: { $sum: "$price" },
        },
      },
      { $sort: { count: -1 } },
    ])

    res.json({
      success: true,
      data: { categories },
    })
  } catch (error) {
    console.error("Get categories error:", error)
    res.status(500).json({
      success: false,
      message: "Server error while fetching categories",
    })
  }
})

module.exports = router
