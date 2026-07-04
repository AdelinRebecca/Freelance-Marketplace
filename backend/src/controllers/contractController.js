const Contract = require("../models/Contract");

// Get all contracts for the logged-in user
const getContracts = async (req, res) => {
  try {
    const contracts = await Contract.find({
      $or: [
        { client: req.user._id },
        { freelancer: req.user._id },
      ],
    })
      .populate("client", "name email")
      .populate("freelancer", "name email")
      .populate("project", "title");

    res.json(contracts);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

// Create a contract
const createContract = async (req, res) => {
  try {
    const contract = await Contract.create(req.body);

    res.status(201).json(contract);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

module.exports = {
  getContracts,
  createContract,
};