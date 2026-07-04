const mongoose = require("mongoose");

const TransactionSchema = new mongoose.Schema(
  {
    user: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      "User",
      required: true,
    },
    icon: {
      type:    String,
      default: "💰",
    },
    name: {
      type:     String,
      required: [true, "Transaction name is required"],
      trim:     true,
    },
    amount: {
      type:     Number,
      required: [true, "Amount is required"],
    },
    type: {
      type:    String,
      enum:    ["credit", "debit"],
      required: true,
    },
    category: {
      type:    String,
      enum:    ["salary", "food", "transport", "utilities", "health", "shopping", "entertainment", "other"],
      default: "other",
    },
    date: {
      type:    Date,
      default: Date.now,
    },
    status: {
      type:    String,
      enum:    ["success", "pending", "failed"],
      default: "success",
    },
    description: {
      type:    String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Transaction", TransactionSchema);
