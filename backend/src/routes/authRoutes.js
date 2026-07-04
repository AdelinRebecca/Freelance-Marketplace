const express = require("express");
const router = express.Router();

const {
    register,
    login,
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// Register
router.post("/register", register);

// Login
router.post("/login", login);

// Get Logged-in User
router.get("/me", protect, (req, res) => {
    res.json(req.user);
});

module.exports = router;