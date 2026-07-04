const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema({
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },

  content: {
    type: String,
    default: "",
  },

  timestamp: {
    type: Date,
    default: Date.now,
  },

  isRead: {
    type: Boolean,
    default: false,
  },

  fileAttachment: {
    name: String,
    url: String,
  },
});

const chatSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
    },

    projectTitle: {
      type: String,
      default: "",
    },

    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    clientName: {
      type: String,
      default: "",
    },

    freelancerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    freelancerName: {
      type: String,
      default: "",
    },

    messages: [messageSchema],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Chat", chatSchema);