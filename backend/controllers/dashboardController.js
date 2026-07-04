const User        = require("../models/User");
const Transaction = require("../models/Transaction");

// ── GET DASHBOARD DATA ──
// GET /api/dashboard
const getDashboard = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    // Get last 6 transactions
    const transactions = await Transaction.find({ user: req.user.id })
      .sort({ date: -1 })
      .limit(6);

    res.status(200).json({
      success: true,
      data: {
        user: {
          name:             user.name,
          avatar:           user.avatar,
          accountNo:        user.accountNo,
          balance:          user.balance,
          score:            user.score,
          adoptedServices:  user.adoptedServices,
          lessonsCompleted: user.lessonsCompleted,
          badges:           user.badges,
          learningProgress: user.learningProgress,
          monthlyIncome:    user.monthlyIncome,
          monthlySpend:     user.monthlySpend,
        },
        transactions,
        recommendations: getRecommendations(user),
        insights:        getInsights(user),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error:   error.message,
    });
  }
};

// ── ADD BALANCE ──
// PUT /api/dashboard/balance
const addBalance = async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid amount",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $inc: { balance: amount } },
      { new: true }
    );

    // Save transaction
    await Transaction.create({
      user:     req.user.id,
      icon:     "💰",
      name:     "Money Added",
      amount:   amount,
      type:     "credit",
      category: "other",
    });

    res.status(200).json({
      success: true,
      message: `Rs.${amount.toLocaleString("en-IN")} added successfully!`,
      balance: user.balance,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error:   error.message,
    });
  }
};

// ── ADOPT SERVICE ──
// PUT /api/dashboard/adopt
const adoptService = async (req, res) => {
  try {
    const { serviceId } = req.body;

    const user = await User.findById(req.user.id);

    if (user.adoptedServices.includes(serviceId)) {
      return res.status(400).json({
        success: false,
        message: "Service already adopted!",
      });
    }

    user.adoptedServices.push(serviceId);
    user.score = Math.min(100, user.score + 8);
    await user.save();

    res.status(200).json({
      success: true,
      message: `${serviceId} adopted! +8 pts added to your score`,
      score:           user.score,
      adoptedServices: user.adoptedServices,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error:   error.message,
    });
  }
};

// ── COMPLETE LESSON ──
// PUT /api/dashboard/lesson
const completeLesson = async (req, res) => {
  try {
    const { lessonId } = req.body;

    const user = await User.findById(req.user.id);

    if (user.lessonsCompleted.includes(lessonId)) {
      return res.status(400).json({
        success: false,
        message: "Lesson already completed!",
      });
    }

    user.lessonsCompleted.push(lessonId);
    user.score            = Math.min(100, user.score + 5);
    user.learningProgress = Math.min(100, user.learningProgress + 10);
    await user.save();

    res.status(200).json({
      success: true,
      message: "Lesson completed! +5 pts added",
      score:            user.score,
      learningProgress: user.learningProgress,
      lessonsCompleted: user.lessonsCompleted,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error:   error.message,
    });
  }
};

// ── GET TRANSACTIONS ──
// GET /api/dashboard/transactions
const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user.id })
      .sort({ date: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      transactions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error:   error.message,
    });
  }
};

// ── HELPER: AI Recommendations ──
function getRecommendations(user) {
  const recs = [];

  if (!user.adoptedServices.includes("investments")) {
    recs.push({
      icon:  "📈",
      title: "Start SIP Investment",
      desc:  "Rs.24,000 idle. Rs.2K/month SIP grows to Rs.4.6L in 10 years.",
      page:  "services",
    });
  }

  if (!user.adoptedServices.includes("insurance")) {
    recs.push({
      icon:  "🛡️",
      title: "Get Health Insurance",
      desc:  "No cover detected. Rs.5L family cover = Rs.199/month.",
      page:  "services",
    });
  }

  if (!user.adoptedServices.includes("payments")) {
    recs.push({
      icon:  "⚡",
      title: "Enable AutoPay",
      desc:  "Automate your bills and never miss a payment.",
      page:  "services",
    });
  }

  return recs;
}

// ── HELPER: AI Insights ──
function getInsights(user) {
  return {
    idleAmount:    user.balance - user.monthlySpend,
    savingsRate:   Math.round((1 - user.monthlySpend / user.monthlyIncome) * 100),
    nextMilestone: user.score < 80 ? "Power User" : "Champion",
    ptsToNext:     user.score < 80 ? 80 - user.score : 100 - user.score,
  };
}

module.exports = {
  getDashboard,
  addBalance,
  adoptService,
  completeLesson,
  getTransactions,
};