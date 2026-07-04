const User = require("../models/User");

// Get all freelancers
const getFreelancers = async (req, res) => {
  try {
    const freelancers = await User.find({ role: "freelancer" }).select("-password");

    res.status(200).json(freelancers);
  } catch (err) {
    res.status(500).json({
      error: err.message,
    });
  }
};

module.exports = {
  getFreelancers,
};