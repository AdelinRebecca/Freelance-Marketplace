const express = require("express");
const router = express.Router();

const { getFreelancers } = require("../controllers/userController");

router.get("/freelancers", getFreelancers);

module.exports = router;