const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { createProposal } = require("../controllers/proposalController");

const {
  getProjects,
  createProject,
} = require("../controllers/projectController");

router.get("/", getProjects);

router.post("/", protect, createProject);
router.post("/:id/proposal", protect, createProposal);
module.exports = router;