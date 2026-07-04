const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");

const UserSchema = new mongoose.Schema(
  {
    name: {
      type:     String,
      required: [true, "Name is required"],
      trim:     true,
    },
    email: {
      type:      String,
      required:  [true, "Email is required"],
      unique:    true,
      lowercase: true,
      trim:      true,
    },
    password: {
      type:     String,
      required: [true, "Password is required"],
      minlength: 6,
      select:   false,
    },
    avatar: {
      type:    String,
      default: "PS",
    },
    accountNo: {
      type:    String,
      default: "XXXX XXXX 4821",
    },
    balance: {
      type:    Number,
      default: 284310,
    },
    score: {
      type:    Number,
      default: 64,
      min:     0,
      max:     100,
    },
    adoptedServices: {
      type:    [String],
      default: ["payments", "mobile"],
    },
    lessonsCompleted: {
      type:    [Number],
      default: [1, 2, 3],
    },
    badges: {
      type:    [String],
      default: ["upi_starter"],
    },
    learningProgress: {
      type:    Number,
      default: 45,
    },
    monthlyIncome: {
      type:    Number,
      default: 82000,
    },
    monthlySpend: {
      type:    Number,
      default: 38200,
    },
    isActive: {
      type:    Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// ── Hash password before saving ──
UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt   = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ── Compare password method ──
UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", UserSchema);