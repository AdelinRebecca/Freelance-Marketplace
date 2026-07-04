const express = require("express");
const router = express.Router();

const {
  getContracts,
  createContract,
} = require("../controllers/contractController");

const { protect } = require("../middleware/authMiddleware");

// Get all contracts for the logged-in user
router.get("/", protect, getContracts);

// Create a contract
router.post("/", protect, createContract);

module.exports = router;