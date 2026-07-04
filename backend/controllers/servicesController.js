const User = require("../models/User");

// ── GET ALL SERVICES ──
// GET /api/services
const getServices = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    const services = [
      {
        id:       "payments",
        icon:     "💸",
        name:     "Payments",
        tagline:  "Send, receive & automate",
        desc:     "UPI payments, bill payments, QR scanning and international transfers.",
        features: ["Instant UPI transfers", "Bill pay & AutoPay", "QR & Scan to pay", "International transfers"],
        adoption: 88,
        users:    "1.9M users",
        isAdopted: user.adoptedServices.includes("payments"),
      },
      {
        id:       "investments",
        icon:     "📈",
        name:     "Investments",
        tagline:  "Grow your wealth",
        desc:     "Mutual funds, SIPs, stocks and robo-advisory. Start with just Rs.500.",
        features: ["Mutual fund SIPs", "Nifty 50 index fund", "ELSS tax saver", "AI goal planner"],
        adoption: 17,
        users:    "410K users",
        isAdopted: user.adoptedServices.includes("investments"),
      },
      {
        id:       "insurance",
        icon:     "🛡️",
        name:     "Insurance",
        tagline:  "Protect what matters",
        desc:     "Health, life, vehicle and micro-insurance — paperless, instant cover.",
        features: ["Family health cover", "Term life insurance", "Vehicle insurance", "Micro-insurance"],
        adoption: 13,
        users:    "320K users",
        isAdopted: user.adoptedServices.includes("insurance"),
      },
      {
        id:       "mobile",
        icon:     "📱",
        name:     "Mobile Banking",
        tagline:  "Bank anywhere",
        desc:     "Full banking on phone — FD booking, loans, biometric login.",
        features: ["Biometric login", "Instant FD booking", "Loan applications", "Spend analytics"],
        adoption: 76,
        users:    "1.8M users",
        isAdopted: user.adoptedServices.includes("mobile"),
      },
      {
        id:       "creditcard",
        icon:     "💳",
        name:     "Credit Card",
        tagline:  "Smart spending",
        desc:     "Zero-fee credit card, cashback rewards, EMI conversion.",
        features: ["Zero-fee card", "Cashback rewards", "EMI conversion", "Spend tracker"],
        adoption: 34,
        users:    "820K users",
        isAdopted: user.adoptedServices.includes("creditcard"),
      },
      {
        id:       "loans",
        icon:     "🏠",
        name:     "Loans & Credit",
        tagline:  "Instant digital loans",
        desc:     "Pre-approved personal, home and vehicle loans with paperless disbursal.",
        features: ["Pre-approved loans", "Instant disbursal", "Paperless process", "EMI calculator"],
        adoption: 41,
        users:    "980K users",
        isAdopted: user.adoptedServices.includes("loans"),
      },
    ];

    res.status(200).json({
      success:  true,
      services,
      adopted:  user.adoptedServices,
      score:    user.score,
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
// POST /api/services/adopt
const adoptService = async (req, res) => {
  try {
    const { serviceId } = req.body;

    const validServices = ["payments", "investments", "insurance", "mobile", "creditcard", "loans"];

    if (!validServices.includes(serviceId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid service ID",
      });
    }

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
      success:         true,
      message:         `${serviceId} adopted! +8 pts added`,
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

// ── GET SERVICE DETAILS ──
// GET /api/services/:id
const getServiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const user   = await User.findById(req.user.id);

    res.status(200).json({
      success:   true,
      serviceId: id,
      isAdopted: user.adoptedServices.includes(id),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error:   error.message,
    });
  }
};

module.exports = { getServices, adoptService, getServiceById };