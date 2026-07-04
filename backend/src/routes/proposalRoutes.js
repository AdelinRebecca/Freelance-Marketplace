const express = require("express");
const router = express.Router();

const {
  getMyProposals,
  createProposal,
} = require("../controllers/proposalController");

const { protect } = require("../middleware/authMiddleware");

// Get logged-in freelancer's proposals
router.get("/my", protect, getMyProposals);

// Create a proposal
router.post("/", protect, createProposal);

module.exports = router;