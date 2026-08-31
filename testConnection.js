// This file has ONE job: prove whether your .env + MongoDB connection
// actually works, completely separate from Express/routes/etc.
// Run it directly with: node testConnection.js

require('dotenv').config();
const mongoose = require('mongoose');

console.log('Attempting to connect to MongoDB...');

// Print the connection string with the password hidden, so we can visually
// check the shape of it is correct without exposing your real password again.
const safeToShow = process.env.DATABASE
  ? process.env.DATABASE.replace(/:([^:@]+)@/, ':****@')
  : 'undefined — your .env is not being read correctly';
console.log('Using:', safeToShow);

mongoose
  .connect(process.env.DATABASE)
  .then(() => {
    console.log('✅ SUCCESS — connected to MongoDB.');
    return mongoose.connection.close();
  })
  .then(() => {
    console.log('Connection closed cleanly. Your .env and Atlas setup are correct!');
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌ FAILED to connect.');
    console.error('Reason:', err.message);
    process.exit(1);
  });
