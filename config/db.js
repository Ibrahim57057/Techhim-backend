const mongoose = require('mongoose');

// Connects to MongoDB using the connection string stored in .env
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.DATABASE);
    console.log('✅ MongoDB connected');
  } catch (err) {
    console.error('❌ Could not connect to MongoDB:', err.message);
    process.exit(1); // stop the app — no point running without a database
  }
};

module.exports = connectDB;
