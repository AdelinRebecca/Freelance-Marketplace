const Proposal = require("../models/Proposal");

// Get proposals of the logged-in freelancer
const getMyProposals = async (req, res) => {
  try {
    const proposals = await Proposal.find({
      freelancer: req.user._id,
    })
      .populate("project")
      .sort({ createdAt: -1 });

    res.json(proposals);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

// Create a proposal
const createProposal = async (req, res) => {
  try {
    const proposal = await Proposal.create({
      freelancer: req.user._id,
      project: req.params.id,
      coverLetter: req.body.coverLetter,
      bidAmount: req.body.proposedBudget,
      deliveryTime: parseInt(req.body.estimatedDeliveryTime) || 10,
    });

    res.status(201).json(proposal);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: err.message,
    });
  }
};

module.exports = {
  getMyProposals,
  createProposal,
};