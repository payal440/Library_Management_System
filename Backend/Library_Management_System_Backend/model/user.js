const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Schema } = mongoose;

require('dotenv').config();

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    minlength: 3,
    maxlength: 50,
    required: ["name is required",true,]
  },
  username: {
    type: String,
    required: ["username is required",true],
    unique: true,
  },
  email: {
    type: String,
    unique: true,
    sparse: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, "Invalid email format"],
  },
  emailId: {
    type: String,
    unique: true,
    sparse: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, "Invalid email format"],
  },

  password: {
    type: String,
    required: ["password is required",true],
  },
  stream: {
    type: String,
  },
  class: {
    type: String,
  },
  role: {
    type: String,
    enum: ['admin', 'user'],
    default: 'user',
  },
  googleId: {
    type: String,
    unique: true,
    sparse: true,
  },
  profilePicture: {
    type: String,
  },
  date: {
    type: Date,
    default: Date.now,
  },
});

userSchema.methods.getJWT = function () {
  const user = this;
  const secret = process.env.JWT_SECRET || 'Libaray@8899';
  return jwt.sign({ _id: user._id, role: user.role }, secret, {
    expiresIn: '7d',
  });
};

userSchema.methods.validatePassword = async function (passwordinputByUser) {
  const user = this;
  if (!user.password) {
    return false;
  }
  return await bcrypt.compare(passwordinputByUser, user.password);
};

const User = mongoose.model('User', userSchema);
module.exports = User;