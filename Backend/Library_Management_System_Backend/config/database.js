const express = require('express');
const mongoose = require('mongoose');
const User = require('../model/user');

const connectDb = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/LIBEAEY_MANAGEMENT_SYSTEM');
    console.log('connected to database successfully');

    const collection = mongoose.connection.db.collection('users');
    const indexes = await collection.indexes();
    const legacyUserNameIndex = indexes.find((index) => index.name === 'UserName_1');
    const usernameIndex = indexes.find((index) => index.name === 'username_1');
    const legacyEmailIndex = indexes.find((index) => index.name === 'emailId_1');
    const emailIndex = indexes.find((index) => index.name === 'email_1');

    if (legacyUserNameIndex) {
      await collection.dropIndex('UserName_1');
      console.log('Dropped legacy UserName_1 index');
    }

    if (usernameIndex) {
      await collection.dropIndex('username_1');
      console.log('Dropped existing username_1 index');
    }

    if (legacyEmailIndex) {
      await collection.dropIndex('emailId_1');
      console.log('Dropped legacy emailId_1 index');
    }

    if (emailIndex) {
      await collection.dropIndex('email_1');
      console.log('Dropped existing email_1 index');
    }

    const invalidUsers = await collection
      .find({
        $or: [
          { username: null },
          { username: '' },
          { username: { $exists: false } },
          { email: null },
          { email: '' },
          { email: { $exists: false } },
        ],
      })
      .toArray();

    if (invalidUsers.length > 0) {
      for (const user of invalidUsers) {
        const updates = {};
        if (user.username == null || user.username === '') {
          updates.username = `user_${user._id.toString().slice(-8)}`;
        }
        if (user.email == null || user.email === '') {
          updates.email = `user_${user._id.toString().slice(-8)}@invalid.local`;
        }
        if (Object.keys(updates).length > 0) {
          await collection.updateOne({ _id: user._id }, { $set: updates });
        }
      }
      console.log(`Updated ${invalidUsers.length} invalid user(s) with placeholder username/email`);
    }

    await User.init();
    console.log('User indexes ensured');
  } catch (err) {
    console.log('error while connecting to database', err);
  }
};
module.exports = connectDb;