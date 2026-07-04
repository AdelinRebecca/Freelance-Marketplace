const Chat = require("../models/Chat");
const User = require("../models/User");
const Project = require("../models/Project");

// Get all chats
const getChats = async (req, res) => {
  try {
    const chats = await Chat.find().sort({ updatedAt: -1 });

    const formatted = chats.map((chat) => ({
      id: chat._id,
      projectTitle: chat.projectTitle,
      clientName: chat.clientName,
      freelancerName: chat.freelancerName,
      messages: chat.messages.map((m, index) => ({
        id: index.toString(),
        senderId: m.senderId,
        content: m.content,
        timestamp: m.timestamp,
        isRead: m.isRead,
        fileAttachment: m.fileAttachment,
      })),
    }));

    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// Create chat
const createChat = async (req, res) => {
  try {
    const client = await User.findById(req.body.clientId);
    const freelancer = await User.findById(req.body.freelancerId);
    const project = await Project.findById(req.body.projectId);

    const chat = await Chat.create({
      projectId: project?._id,
      projectTitle: project?.title || "",
      clientId: client?._id,
      clientName: client?.name || "",
      freelancerId: freelancer?._id,
      freelancerName: freelancer?.name || "",
      messages: [],
    });

    res.status(201).json(chat);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// Get messages of a chat
const getChatMessages = async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId);

    if (!chat) {
      return res.status(404).json({
        error: "Chat not found",
      });
    }

    const messages = chat.messages.map((m, index) => ({
      id: index.toString(),
      senderId: m.senderId,
      content: m.content,
      timestamp: m.timestamp,
      isRead: m.isRead,
      fileAttachment: m.fileAttachment,
    }));

    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: err.message,
    });
  }
};

// Send a message
const sendMessage = async (req, res) => {
  try {
    const chat = await Chat.findById(req.params.chatId);

    if (!chat) {
      return res.status(404).json({
        error: "Chat not found",
      });
    }

    chat.messages.push({
      senderId: req.body.senderId,
      content: req.body.content,
      isRead: false,
    });

    await chat.save();

    res.status(201).json(chat.messages[chat.messages.length - 1]);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: err.message,
    });
  }
};

module.exports = {
  getChats,
  createChat,
  getChatMessages,
  sendMessage,
};