const router = require('express').Router();
const pool = require('../config/db');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/dashboard', async (req, res, next) => {
  try {
    const [mem] = await pool.query(
      `SELECT m.*, p.name AS plan_name, p.price, t.name AS trainer_name
       FROM memberships m JOIN plans p ON p.id = m.plan_id
       LEFT JOIN trainers t ON t.id = m.trainer_id
       WHERE m.user_id = ? ORDER BY m.id DESC`, [req.user.id]);
    const [pay] = await pool.query('SELECT * FROM payments WHERE user_id = ? ORDER BY id DESC', [req.user.id]);
    res.json({ memberships: mem, payments: pay });
  } catch (e) { next(e); }
});

// Member joins a plan (payment recorded as pending until admin confirms)
router.post('/subscribe', async (req, res, next) => {
  try {
    const { plan_id, method } = req.body;
    const [plans] = await pool.query('SELECT * FROM plans WHERE id = ?', [plan_id]);
    const plan = plans[0];
    if (!plan) return res.status(404).json({ message: 'Plan not found' });
    const [r] = await pool.query(
      `INSERT INTO memberships (user_id, plan_id, start_date, end_date, status)
       VALUES (?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL ? DAY), 'active')`,
      [req.user.id, plan.id, plan.duration_days]);
    await pool.query(
      "INSERT INTO payments (user_id, membership_id, amount, method, status) VALUES (?,?,?,?, 'pending')",
      [req.user.id, r.insertId, plan.price, method || 'cash']);
    res.status(201).json({ message: `Subscribed to ${plan.name}. Payment pending confirmation.` });
  } catch (e) { next(e); }
});

module.exports = router;
