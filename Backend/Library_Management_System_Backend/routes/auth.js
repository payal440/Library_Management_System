const express = require("express");
const authRouter = express.Router();
const User = require("../model/user");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const passport = require("passport");

authRouter.post("/signup", async (req, res) => {
  try {
    const {
      name,
      username,
      userName,
      email,
      emailId,
      password,
      stream,
      class: userClass,
    } = req.body || {};

    const signupEmail = (email || emailId || "").trim().toLowerCase();
    const signupUsername = (username || userName || "").trim();

    if(!name.trim()){
        return res.status(400).json({ message: "Name is required" });
    }
    if(!signupEmail.trim()){
        return res.status(400).json({ message: "Email is required" });
    }
    if(!signupUsername.trim()){
        return res.status(400).json({ message: "Username is required" });
    }
    if(!password.trim()){
        return res.status(400).json({ message: "Password length must be 6 characters long" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      name: name.trim(),
      username: signupUsername,
      email: signupEmail,
      emailId: signupEmail,
      password: hashedPassword,
      stream,
      class: userClass,
      role: "user",
    });

    await newUser.save();
    res
      .status(201)
      .json({ message: "User signed up successfully", role: newUser.role });
  } catch (err) {
    console.error("Signup error:", err);

    if (err.code === 11000) {
      return res.status(409).json({
        message: "Email or username already exists",
        error: err.message,
      });
    }

    if (err.name === "ValidationError") {
      return res.status(400).json({
        message: err.message,
        error: err.errors,
      });
    }

    res.status(500).json({
      message: "Error occurred while signing up",
      error: err.message,
    });
  }
});

authRouter.post("/login", async (req, res) => {
  try {
    const { email, emailId, password } = req.body || {};
    const loginEmail = (email || emailId || "").trim().toLowerCase();

    if (!loginEmail || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    const user = await User.findOne({
      $or: [{ email: loginEmail }, { emailId: loginEmail }, { username: loginEmail }],
    });
    if (!user) {
      throw new Error("Invalid credentials");
    }

    const isPasswordValid = await user.validatePassword(password);
    if (!isPasswordValid) {
      throw new Error("Invalid credentials");
    }

    const token = await user.getJWT();
    res.cookie("token", token, {
      httpOnly: true,
      expires: new Date(Date.now() + 8 * 3600000),
    });

    res.json({
      message: "Login successful",
      token,
      user: {
        name: user.name,
        email: user.email || user.emailId,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

authRouter.post("/create-admin", async (req, res) => {
  try {
    const { name, username, email, password } = req.body || {};

    if (!name?.trim() || !username?.trim() || !email?.trim() || !password?.trim()) {
      return res.status(400).json({ message: "Name, username, email and password are required" });
    }

    const existingAdmin = await User.findOne({ role: "admin" });
    if (existingAdmin) {
      return res.status(409).json({
        message: "Admin account already exists. Use the existing admin email to log in.",
      });
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { username }],
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email or username already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const adminUser = await User.create({
      name: name.trim(),
      username: username.trim(),
      email: email.trim(),
      password: hashedPassword,
      role: "admin",
    });

    res.status(201).json({
      message: "Admin account created successfully",
      user: {
        id: adminUser._id,
        name: adminUser.name,
        email: adminUser.email,
        role: adminUser.role,
      },
    });
  } catch (err) {
    console.error("Create admin error:", err);
    res.status(500).json({ message: "Failed to create admin account", error: err.message });
  }
});

authRouter.post("/logout", (req, res) => {
  res.cookie("token", "", {
    httpOnly: true,
    expires: new Date(0),
  });
  res.json({ message: "Logout successful" });
});

// HEAD:routes/auth.js//
// Google OAuth Routes
//authRouter.get("/auth/google", passport.authenticate("google", { scope: ["profile", "email"] }));

// authRouter.get(
//   "/auth/google/callback",
//   passport.authenticate("google", {
//     failureRedirect: "http://localhost:5173/login?error=Google+login+failed",
//   }),
//   async (req, res) => {
//     try {
//       const token = await req.user.getJWT();
//       // Redirect to frontend with the JWT token so React can save it locally
//       res.redirect(`http://localhost:5173/dashboard?token=${token}`);
//     } catch (err) {
//       res.redirect(`http://localhost:5173/login?error=${encodeURIComponent(err.message)}`);
//     }
//   }
// );

module.exports = authRouter;
