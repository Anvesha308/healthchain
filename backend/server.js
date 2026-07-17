// backend/server.js
// Entry point: wires up Express, MongoDB, and the API routes.

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const patientRoutes = require('./routes/patients');
const recordRoutes = require('./routes/records');
const schemeRoutes = require('./routes/schemes');
const authRoutes = require('./routes/auth');
const hospitalRoutes = require('./routes/hospitals');

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' })); // larger limit to allow base64 record uploads

// Connect to MongoDB
connectDB();

// Routes
app.use('/api/patients', patientRoutes);
app.use('/api/records', recordRoutes);
app.use('/api/schemes', schemeRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/hospitals', hospitalRoutes);


app.get('/api/test123', (req, res) => res.json({ working: true }));


// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'healthchain-backend' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
