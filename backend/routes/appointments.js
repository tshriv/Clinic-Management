const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');

// ──────────────────────────────────────────────
// GET /api/appointments — list all (newest first)
// ──────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const appointments = await Appointment.find().sort({ createdAt: -1 });
    res.json(appointments);
  } catch (err) {
    console.error('GET /api/appointments error:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// ──────────────────────────────────────────────
// GET /api/appointments/:id — single appointment
// ──────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const apt = await Appointment.findById(req.params.id);
    if (!apt) return res.status(404).json({ error: 'Appointment not found' });
    res.json(apt);
  } catch (err) {
    console.error('GET /api/appointments/:id error:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// ──────────────────────────────────────────────
// POST /api/appointments — create new appointment
// ──────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const {
      bookingId,
      name,
      age,
      gender,
      dob,
      phone,
      email,
      doctor,
      date,
      time,
      concern,
      duration,
      description,
    } = req.body;

    // Basic validation
    if (!name || !phone || !doctor || !date || !time) {
      return res.status(400).json({
        error: 'Missing required fields: name, phone, doctor, date, time',
      });
    }

    const appointment = new Appointment({
      bookingId: bookingId || 'DL-' + Date.now().toString().slice(-7),
      name,
      age,
      gender,
      dob,
      phone,
      email,
      doctor,
      date,
      time,
      concern: concern || 'Consultation',
      duration,
      description,
      status: 'pending',
    });

    const saved = await appointment.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error('POST /api/appointments error:', err.message);
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Duplicate booking ID' });
    }
    res.status(500).json({ error: 'Server error' });
  }
});

// ──────────────────────────────────────────────
// PUT /api/appointments/:id/status — update status
// ──────────────────────────────────────────────
router.put('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }

    const apt = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!apt) return res.status(404).json({ error: 'Appointment not found' });
    res.json(apt);
  } catch (err) {
    console.error('PUT /api/appointments/:id/status error:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// ──────────────────────────────────────────────
// DELETE /api/appointments/:id — delete appointment
// ──────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const apt = await Appointment.findByIdAndDelete(req.params.id);
    if (!apt) return res.status(404).json({ error: 'Appointment not found' });
    res.json({ message: 'Appointment deleted', id: req.params.id });
  } catch (err) {
    console.error('DELETE /api/appointments/:id error:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
