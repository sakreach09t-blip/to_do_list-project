const mongoose = require('mongoose');

async function connectDB() {
  const { MONGODB_URI } = process.env;
  const uri = MONGODB_URI?.trim();

  if (!uri) {
    throw new Error('MONGODB_URI is not set. Add it to backend/.env.');
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });
  console.log('Connected to MongoDB');
}

module.exports = connectDB;