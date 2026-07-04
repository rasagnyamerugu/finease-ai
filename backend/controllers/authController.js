const jwt  = require("jsonwebtoken");
const User = require("../models/User");

// ── Generate JWT Token ──
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE,
  });
};

// ── REGISTER ──
// POST /api/auth/register
const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "User already exists with this email",
      });
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      avatar: name.slice(0, 2).toUpperCase(),
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: "Account created successfully!",
      token,
      user: {
        id:               user._id,
        name:             user.name,
        email:            user.email,
        avatar:           user.avatar,
        accountNo:        user.accountNo,
        balance:          user.balance,
        score:            user.score,
        adoptedServices:  user.adoptedServices,
        lessonsCompleted: user.lessonsCompleted,
        badges:           user.badges,
        learningProgress: user.learningProgress,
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

// ── LOGIN ──
// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check user exists
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    // Check password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: "Login successful!",
      token,
      user: {
        id:               user._id,
        name:             user.name,
        email:            user.email,
        avatar:           user.avatar,
        accountNo:        user.accountNo,
        balance:          user.balance,
        score:            user.score,
        adoptedServices:  user.adoptedServices,
        lessonsCompleted: user.lessonsCompleted,
        badges:           user.badges,
        learningProgress: user.learningProgress,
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

// ── GET PROFILE ──
// GET /api/auth/profile
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error:   error.message,
    });
  }
};

// ── UPDATE SCORE ──
// PUT /api/auth/score
const updateScore = async (req, res) => {
  try {
    const { score, adoptedServices, lessonsCompleted, badges } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        score,
        adoptedServices,
        lessonsCompleted,
        badges,
      },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: "Score updated!",
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error",
      error:   error.message,
    });
  }
};

module.exports = { register, login, getProfile, updateScore };