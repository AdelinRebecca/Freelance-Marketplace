const mongoose = require("mongoose");

const contractSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },

    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    budget: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "active", "completed", "cancelled", "dispute"],
      default: "pending",
    },

    milestones: [
      {
        title: String,
        dueDate: Date,
        amount: Number,
        status: {
          type: String,
          enum: ["pending", "funded", "submitted", "approved"],
          default: "pending",
        },
        submissionNotes: String,
        submissionFile: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Contract", contractSchema);