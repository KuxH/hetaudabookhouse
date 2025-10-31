const mongoose = require("mongoose")

const orderSchema = new mongoose.Schema(
  {
    orderNumber: {
      type: String,
      unique: true,
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        name: String,
        price: Number,
        quantity: {
          type: Number,
          required: true,
          min: [1, "Quantity must be at least 1"],
        },
        image: String,
        totalPrice: Number,
      },
    ],
    shippingAddress: {
      name: {
        type: String,
        required: [true, "Shipping name is required"],
      },
      phone: {
        type: String,
        required: [true, "Shipping phone is required"],
      },
      street: {
        type: String,
        required: [true, "Street address is required"],
      },
      city: {
        type: String,
        required: [true, "City is required"],
      },
      state: {
        type: String,
        required: [true, "State is required"],
      },
      zipCode: String,
      country: {
        type: String,
        default: "Nepal",
      },
    },
    paymentMethod: {
      type: String,
      enum: ["cash_on_delivery", "esewa", "khalti", "bank_transfer"],
      default: "cash_on_delivery",
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "completed", "failed", "refunded"],
      default: "pending",
    },
    orderStatus: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
      ],
      default: "pending",
    },
    subtotal: {
      type: Number,
      required: true,
      min: [0, "Subtotal cannot be negative"],
    },
    shippingCost: {
      type: Number,
      default: 0,
      min: [0, "Shipping cost cannot be negative"],
    },
    tax: {
      type: Number,
      default: 0,
      min: [0, "Tax cannot be negative"],
    },
    discount: {
      type: Number,
      default: 0,
      min: [0, "Discount cannot be negative"],
    },
    total: {
      type: Number,
      required: true,
      min: [0, "Total cannot be negative"],
    },
    notes: String,
    estimatedDelivery: Date,
    deliveredAt: Date,
    cancelledAt: Date,
    cancellationReason: String,
    trackingNumber: String,
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
)

// Generate order number before saving
orderSchema.pre("save", async function (next) {
  if (this.isNew) {
    const date = new Date()
    const year = date.getFullYear().toString().slice(-2)
    const month = (date.getMonth() + 1).toString().padStart(2, "0")
    const day = date.getDate().toString().padStart(2, "0")

    // Get count of orders for today
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    const orderCount = await this.constructor.countDocuments({
      createdAt: { $gte: today, $lt: tomorrow },
    })

    const sequence = (orderCount + 1).toString().padStart(3, "0")
    this.orderNumber = `HBH${year}${month}${day}${sequence}`
  }

  // Calculate totals
  this.subtotal = this.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )
  this.total = this.subtotal + this.shippingCost + this.tax - this.discount

  next()
})

// Calculate item total prices
orderSchema.pre("save", function (next) {
  this.items.forEach((item) => {
    item.totalPrice = item.price * item.quantity
  })
  next()
})

// Index for efficient queries
orderSchema.index({ user: 1, createdAt: -1 })
orderSchema.index({ orderNumber: 1 })
orderSchema.index({ orderStatus: 1 })
orderSchema.index({ paymentStatus: 1 })

module.exports = mongoose.model("Order", orderSchema)
