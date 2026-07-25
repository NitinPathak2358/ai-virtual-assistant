const express = require("express");
const router = express.Router();
const {
  getChats,
  getChatById,
  createChat,
  sendMessage,
  deleteChat,
  renameChat,
} = require("../controllers/chatController");
const { protect } = require("../middleware/authMiddleware");

router.use(protect); // all chat routes require auth

router.route("/").get(getChats).post(createChat);
router.route("/:id").get(getChatById).put(renameChat).delete(deleteChat);
router.post("/:id/messages", sendMessage);

module.exports = router;
