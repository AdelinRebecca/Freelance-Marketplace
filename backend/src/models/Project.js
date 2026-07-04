const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    clientName: {
      type: String,
      required: true,
    },

    clientCompany: {
      type: String,
      default: "",
    },

    title: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      required: true,
    },

    skillsRequired: [
      {
        type: String,
      },
    ],

    budgetType: {
      type: String,
      enum: ["fixed", "hourly"],
      default: "fixed",
    },

    budget: {
      type: Number,
      required: true,
    },

    experienceLevel: {
      type: String,
      enum: ["entry", "intermediate", "expert"],
      default: "entry",
    },

    deadline: {
      type: Date,
    },

    visibility: {
      type: String,
      enum: ["public", "invite"],
      default: "public",
    },

    tags: [
      {
        type: String,
      },
    ],

    status: {
      type: String,
      enum: ["draft", "open", "active", "completed", "cancelled"],
      default: "open",
    },

    proposalCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Project", projectSchema);