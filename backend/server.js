const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// ─── Middleware ───────────────────────────────
app.use(cors());
app.use(express.json());

// Serve the frontend HTML from ../frontend
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ─── API Routes ──────────────────────────────
const appointmentRoutes = require('./routes/appointments');
app.use('/api/appointments', appointmentRoutes);

// ─── Fallback: serve the main HTML ──────────
app.get(['/', '/admin'], (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'dermatology-clinic.html'));
});

// ─── MongoDB Connection & Server Start ─────────
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/dermalux_clinic';

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`);
      console.log(`📋 API available at http://localhost:${PORT}/api/appointments`);
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });
