const validator = require('validator');

const validateSignupData = (req) => {
  const { name, username, email, password } = req.body;

  if (!name || !username || !email || !password) {
    throw new Error('All fields are required');
  } else if (!validator.isEmail(email)) {
    throw new Error('Invalid email format');
  } else if (!validator.isStrongPassword(password)) {
    throw new Error('Password is not strong enough');
  }
};

const validateprofileEditData = (req) => {
  const allowedFields = ['name', 'email', 'stream', 'class'];
  const fieldsToUpdate = Object.keys(req.body);
  return fieldsToUpdate.every((field) => allowedFields.includes(field));
};

module.exports = { validateSignupData, validateprofileEditData };
