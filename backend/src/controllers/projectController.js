const Project = require("../models/Project");

// Get all projects
const getProjects = async (req, res) => {
  try {
    const projects = await Project.find()
      .sort({ createdAt: -1 })
      .lean();

    const formattedProjects = projects.map(project => ({
      ...project,
      id: project._id,
    }));

    res.json(formattedProjects);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: err.message,
    });
  }
};

// Create a new project
const createProject = async (req, res) => {
  try {
    const project = await Project.create({
      ...req.body,
      clientId: req.user._id,
      clientName: req.user.name,
      clientCompany: req.user.companyName || "",
    });

    res.status(201).json(project);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: err.message,
    });
  }
};

module.exports = {
  getProjects,
  createProject,
};