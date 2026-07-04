const ChatHistory = require("../models/ChatHistory");

// ── AI Response Logic ──
function getAIResponse(input) {
  const lower = input.toLowerCase();

  if (lower.includes("upi") || lower.includes("payment") || lower.includes("pay")) {
    return {
      text: "UPI makes sending money as easy as texting! Here is how:",
      steps: [
        "Open your banking app and go to UPI / Pay",
        "Enter recipient UPI ID or scan QR code",
        "Enter the amount",
        "Confirm with your 4-digit UPI PIN",
        "Done! Money transfers instantly 24x7",
      ],
      tip: "You can also pay by mobile number if they are registered on UPI!",
    };
  }

  if (lower.includes("invest") || lower.includes("sip") || lower.includes("mutual") || lower.includes("fund")) {
    return {
      text: "Amazing decision! Investing early is the #1 wealth habit:",
      steps: [
        "Start a SIP — invest as little as Rs.500/month automatically",
        "Choose a Nifty 50 index fund — diversified and low risk",
        "Set auto-debit so you invest without thinking",
        "Stay invested 5+ years — compounding creates real magic",
        "Increase SIP amount every year as income grows",
      ],
      tip: "Rs.2,000/month for 10 years at 12% return = Rs.4.6 Lakhs!",
    };
  }

  if (lower.includes("insurance") || lower.includes("cover") || lower.includes("protect")) {
    return {
      text: "Insurance is your financial safety net. Here is what you need:",
      steps: [
        "Health: Covers hospital bills. Rs.5L family cover = Rs.200/month",
        "Term Life: Protects your family financially",
        "Vehicle: Mandatory for cars and bikes",
        "Home: Protects against fire and flood",
      ],
      tip: "Best time to buy insurance is NOW. Premiums rise every year with age.",
    };
  }

  if (lower.includes("safe") || lower.includes("fraud") || lower.includes("secure") || lower.includes("otp")) {
    return {
      text: "Online banking safety is critical. Golden rules:",
      steps: [
        "NEVER share OTP or PIN with anyone ever",
        "Use strong unique passwords and enable 2FA",
        "Download apps only from official Play Store",
        "Check URL starts with https before entering details",
        "Review bank statements weekly for unknown transactions",
      ],
      tip: "Real banks NEVER ask for your OTP via call or SMS.",
    };
  }

  if (lower.includes("score") || lower.includes("adoption")) {
    return {
      text: "Your Digital Adoption Score measures how well you use digital banking:",
      steps: [
        "Adopt more services — each service adds 8 points",
        "Complete lessons — each lesson adds 5 points",
        "Earn badges — by completing milestones",
        "Reach 80+ to become a Power User",
        "Reach 100 to become a Digital Banking Champion",
      ],
      tip: "You are currently at 64 points. Just 3 more actions to reach Power User!",
    };
  }

  return {
    text: "I am FinEase AI — your digital banking guide! I can help with:",
    steps: [
      "UPI and Payments — send money in seconds",
      "Investments and SIP — grow your wealth",
      "Insurance — protect your family",
      "Security — stay safe from fraud",
      "Digital Score — track your progress",
    ],
    tip: "Try asking: How to use UPI? or I want to start investing",
  };
}

// ── SEND MESSAGE ──
// POST /api/chat/message
const sendMessage = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || message.trim() === "") {
      return res.status(400).json({
        success: false,
        message: "Message cannot be empty",
      });
    }

    // Get AI response
    const aiResponse = getAIResponse(message);

    // Save to database
    let chatHistory = await ChatHistory.findOne({ user: req.user.id });

    if (!chatHistory) {
      chatHistory = await ChatHistory.create({
        user:     req.user.id,
        messages: [],
      });
    }

    // Add user message
    chatHistory.messages.push({
      role: "user",
      text: message,
    });

    // Add bot response
    chatHistory.messages.push({
      role:  "bot",
      text:  aiResponse.text,
      steps: aiResponse.steps,
      tip:   aiResponse.tip,
    });

    chatHistory.totalMessages += 2;
    chatHistory.lastActivity   = Date.now();
    await chatHistory.save();

    res.status(200).json({
      success:  true,
      response: aiResponse,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error:   error.message,
    });
  }
};

// ── GET CHAT HISTORY ──
// GET /api/chat/history
const getChatHistory = async (req, res) => {
  try {
    const chatHistory = await ChatHistory.findOne({ user: req.user.id });

    if (!chatHistory) {
      return res.status(200).json({
        success:  true,
        messages: [],
      });
    }

    res.status(200).json({
      success:  true,
      messages: chatHistory.messages.slice(-20),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error:   error.message,
    });
  }
};

// ── CLEAR CHAT ──
// DELETE /api/chat/clear
const clearChat = async (req, res) => {
  try {
    await ChatHistory.findOneAndUpdate(
      { user: req.user.id },
      { messages: [], totalMessages: 0 }
    );

    res.status(200).json({
      success: true,
      message: "Chat history cleared",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error:   error.message,
    });
  }
};

module.exports = { sendMessage, getChatHistory, clearChat };