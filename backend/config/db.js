// backend/config/db.js
// Handles the MongoDB connection using Mongoose.

const mongoose = require('mongoose');
const dns = require('dns');

dns.setDefaultResultOrder('ipv4first'); // Ensures IPv4 is prioritized over IPv6

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      family: 4,
      serverSelectionTimeoutMS: 30000, // Optional: Set a timeout for server selection
      // Modern mongoose (6+) no longer needs useNewUrlParser/useUnifiedTopology,
      // they're kept here as comments for reference if using an older version.
      // useNewUrlParser: true,
      // useUnifiedTopology: true,
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (err) {
    console.error(`MongoDB connection error: ${err.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
