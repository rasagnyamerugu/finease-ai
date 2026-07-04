const mongoose = require("mongoose");

const MessageSchema = new mongoose.Schema({
  role: {
    type: String,
    enum: ["user", "bot"],
    required: true,
  },
  text: {
    type:     String,
    required: true,
  },
  steps: {
    type:    [String],
    default: [],
  },
  tip: {
    type:    String,
    default: "",
  },
  timestamp: {
    type:    Date,
    default: Date.now,
  },
});

const ChatHistorySchema = new mongoose.Schema(
  {
    user: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "User",
      required: true,
    },
    messages: [MessageSchema],
    totalMessages: {
      type:    Number,
      default: 0,
    },
    lastActivity: {
      type:    Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ChatHistory", ChatHistorySchema);