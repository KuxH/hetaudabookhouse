const express = require("express")
const multer = require("multer")
const path = require("path")
const fs = require("fs")
const auth = require("../middleware/auth")
const admin = require("../middleware/admin")

const router = express.Router()

// Ensure uploads directory exists
const uploadDir = path.resolve("uploads")
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
}

// Multer storage + filters
const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, "uploads/")
  },
  filename(req, file, cb) {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9)
    const ext = path.extname(file.originalname)
    cb(null, `${unique}${ext}`)
  },
})

const fileFilter = (req, file, cb) => {
  if (file.mimetype && file.mimetype.startsWith("image/")) return cb(null, true)
  cb(new Error("Only image files are allowed"))
}

const upload = multer({ storage, fileFilter })

// @route   POST /api/upload
// @desc    Upload a single product image (admin only)
// @access  Private/Admin
router.post("/", auth, admin, upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "No file uploaded" })
  }
  return res.json({
    success: true,
    data: { imageUrl: `/uploads/${req.file.filename}` },
    message: "Image uploaded",
  })
})

module.exports = router