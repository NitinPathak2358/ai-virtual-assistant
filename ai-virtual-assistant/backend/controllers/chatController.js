const Chat = require("../models/Chat");
const asyncHandler = require("../middleware/asyncHandler");
const { generateAIResponse } = require("../config/aiService");

// @desc    Get all chats for logged-in user (sidebar list)
// @route   GET /api/chats
// @access  Private
const getChats = asyncHandler(async (req, res) => {
  const chats = await Chat.find({ user: req.user._id })
    .select("title createdAt updatedAt")
    .sort({ updatedAt: -1 });

  res.status(200).json({ success: true, chats });
});

// @desc    Get a single chat with full message history
// @route   GET /api/chats/:id
// @access  Private
const getChatById = asyncHandler(async (req, res) => {
  const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });

  if (!chat) {
    return res.status(404).json({ success: false, message: "Chat not found" });
  }

  res.status(200).json({ success: true, chat });
});

// @desc    Create a new empty chat
// @route   POST /api/chats
// @access  Private
const createChat = asyncHandler(async (req, res) => {
  const chat = await Chat.create({
    user: req.user._id,
    title: "New Chat",
    messages: [],
  });

  res.status(201).json({ success: true, chat });
});

// @desc    Send a message in a chat and get AI response
// @route   POST /api/chats/:id/messages
// @access  Private
const sendMessage = asyncHandler(async (req, res) => {
  const { content } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ success: false, message: "Message content is required" });
  }

  const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });

  if (!chat) {
    return res.status(404).json({ success: false, message: "Chat not found" });
  }

  // Push user message
  chat.messages.push({ role: "user", content: content.trim() });

  // Auto-generate a title from the first message
  if (chat.messages.length === 1) {
    chat.title = content.trim().slice(0, 40) + (content.length > 40 ? "..." : "");
  }

  let aiReply;
  try {
    aiReply = await generateAIResponse(chat.messages);
  } catch (err) {
    console.error("AI generation error:", err.message);
    return res.status(502).json({
      success: false,
      message: "AI service is currently unavailable. Please try again shortly.",
    });
  }

  chat.messages.push({ role: "assistant", content: aiReply });

  await chat.save();

  res.status(200).json({ success: true, chat });
});

// @desc    Delete a chat
// @route   DELETE /api/chats/:id
// @access  Private
const deleteChat = asyncHandler(async (req, res) => {
  const chat = await Chat.findOneAndDelete({ _id: req.params.id, user: req.user._id });

  if (!chat) {
    return res.status(404).json({ success: false, message: "Chat not found" });
  }

  res.status(200).json({ success: true, message: "Chat deleted" });
});

// @desc    Rename a chat
// @route   PUT /api/chats/:id
// @access  Private
const renameChat = asyncHandler(async (req, res) => {
  const { title } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ success: false, message: "Title is required" });
  }

  const chat = await Chat.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { title: title.trim() },
    { new: true }
  );

  if (!chat) {
    return res.status(404).json({ success: false, message: "Chat not found" });
  }

  res.status(200).json({ success: true, chat });
});

module.exports = {
  getChats,
  getChatById,
  createChat,
  sendMessage,
  deleteChat,
  renameChat,
};
