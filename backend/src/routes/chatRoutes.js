const express = require("express");
const router = express.Router();

const {
  getChats,
  createChat,
  getChatMessages,
  sendMessage,
} = require("../controllers/chatController");

router.get("/", getChats);
router.get("/:chatId/messages", getChatMessages);
router.post("/", createChat);
router.post("/initiate", createChat);
router.post("/:chatId/messages", sendMessage);
module.exports = router;