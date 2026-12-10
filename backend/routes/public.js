const router = require('express').Router();
const pool = require('../config/db');

router.get('/plans', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM plans ORDER BY price');
    res.json(rows.map((p) => ({ ...p, features: p.features ? p.features.split('|') : [] })));
  } catch (e) { next(e); }
});

router.post('/contact', async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !subject || !message) return res.status(400).json({ message: 'All fields are required' });
    await pool.query('INSERT INTO messages (name,email,subject,message) VALUES (?,?,?,?)', [name, email, subject, message]);
    res.status(201).json({ message: 'Message sent successfully' });
  } catch (e) { next(e); }
});

module.exports = router;
