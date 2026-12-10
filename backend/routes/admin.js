const router = require('express').Router();
const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);

const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

/* ---------- Dashboard stats ---------- */
router.get('/stats', wrap(async (req, res) => {
  const one = async (sql) => (await pool.query(sql))[0][0];
  const members = (await one("SELECT COUNT(*) c FROM users WHERE role='member'")).c;
  const active = (await one("SELECT COUNT(*) c FROM memberships WHERE status='active' AND end_date >= CURDATE()")).c;
  const trainers = (await one('SELECT COUNT(*) c FROM trainers')).c;
  const revenue = (await one("SELECT COALESCE(SUM(amount),0) s FROM payments WHERE status='paid'")).s;
  const unread = (await one('SELECT COUNT(*) c FROM messages WHERE is_read = 0')).c;
  const [monthly] = await pool.query(
    `SELECT DATE_FORMAT(created_at,'%Y-%m') AS month, SUM(amount) AS total
     FROM payments WHERE status='paid' GROUP BY month ORDER BY month DESC LIMIT 6`);
  const [recent] = await pool.query(
    "SELECT id,name,email,created_at FROM users WHERE role='member' ORDER BY id DESC LIMIT 5");
  res.json({ members, active, trainers, revenue, unread, monthly: monthly.reverse(), recent });
}));

/* ---------- Members (users) ---------- */
router.get('/users', wrap(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT u.id,u.name,u.email,u.phone,u.role,u.status,u.created_at,
       (SELECT p.name FROM memberships m JOIN plans p ON p.id=m.plan_id
        WHERE m.user_id=u.id AND m.status='active' ORDER BY m.id DESC LIMIT 1) AS plan
     FROM users u ORDER BY u.id DESC`);
  res.json(rows);
}));

router.post('/users', wrap(async (req, res) => {
  const { name, email, phone, password, role } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required' });
  const [ex] = await pool.query('SELECT id FROM users WHERE email=?', [email]);
  if (ex.length) return res.status(409).json({ message: 'Email already exists' });
  const hash = await bcrypt.hash(password, 10);
  await pool.query('INSERT INTO users (name,email,phone,password,role) VALUES (?,?,?,?,?)',
    [name, email, phone || null, hash, role === 'admin' ? 'admin' : 'member']);
  res.status(201).json({ message: 'User created' });
}));

router.put('/users/:id', wrap(async (req, res) => {
  const { name, email, phone, role, status, password } = req.body;
  await pool.query('UPDATE users SET name=?,email=?,phone=?,role=?,status=? WHERE id=?',
    [name, email, phone || null, role, status, req.params.id]);
  if (password) await pool.query('UPDATE users SET password=? WHERE id=?', [await bcrypt.hash(password, 10), req.params.id]);
  res.json({ message: 'User updated' });
}));

router.delete('/users/:id', wrap(async (req, res) => {
  if (Number(req.params.id) === req.user.id) return res.status(400).json({ message: "You can't delete yourself" });
  await pool.query('DELETE FROM users WHERE id=?', [req.params.id]);
  res.json({ message: 'User deleted' });
}));

/* ---------- Plans ---------- */
router.get('/plans', wrap(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM plans ORDER BY price');
  res.json(rows);
}));
router.post('/plans', wrap(async (req, res) => {
  const { name, subtitle, price, duration_days, features, featured } = req.body;
  await pool.query('INSERT INTO plans (name,subtitle,price,duration_days,features,featured) VALUES (?,?,?,?,?,?)',
    [name, subtitle, price, duration_days || 30, features, featured ? 1 : 0]);
  res.status(201).json({ message: 'Plan created' });
}));
router.put('/plans/:id', wrap(async (req, res) => {
  const { name, subtitle, price, duration_days, features, featured } = req.body;
  await pool.query('UPDATE plans SET name=?,subtitle=?,price=?,duration_days=?,features=?,featured=? WHERE id=?',
    [name, subtitle, price, duration_days || 30, features, featured ? 1 : 0, req.params.id]);
  res.json({ message: 'Plan updated' });
}));
router.delete('/plans/:id', wrap(async (req, res) => {
  await pool.query('DELETE FROM plans WHERE id=?', [req.params.id]);
  res.json({ message: 'Plan deleted' });
}));

/* ---------- Trainers ---------- */
router.get('/trainers', wrap(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM trainers ORDER BY id DESC');
  res.json(rows);
}));
router.post('/trainers', wrap(async (req, res) => {
  const { name, specialty, phone, email, status } = req.body;
  await pool.query('INSERT INTO trainers (name,specialty,phone,email,status) VALUES (?,?,?,?,?)',
    [name, specialty, phone, email, status || 'active']);
  res.status(201).json({ message: 'Trainer created' });
}));
router.put('/trainers/:id', wrap(async (req, res) => {
  const { name, specialty, phone, email, status } = req.body;
  await pool.query('UPDATE trainers SET name=?,specialty=?,phone=?,email=?,status=? WHERE id=?',
    [name, specialty, phone, email, status, req.params.id]);
  res.json({ message: 'Trainer updated' });
}));
router.delete('/trainers/:id', wrap(async (req, res) => {
  await pool.query('DELETE FROM trainers WHERE id=?', [req.params.id]);
  res.json({ message: 'Trainer deleted' });
}));

/* ---------- Memberships ---------- */
router.get('/memberships', wrap(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT m.*, u.name AS user_name, p.name AS plan_name, t.name AS trainer_name
     FROM memberships m JOIN users u ON u.id=m.user_id JOIN plans p ON p.id=m.plan_id
     LEFT JOIN trainers t ON t.id=m.trainer_id ORDER BY m.id DESC`);
  res.json(rows);
}));
router.post('/memberships', wrap(async (req, res) => {
  const { user_id, plan_id, trainer_id } = req.body;
  const [pl] = await pool.query('SELECT * FROM plans WHERE id=?', [plan_id]);
  if (!pl[0]) return res.status(404).json({ message: 'Plan not found' });
  await pool.query(
    `INSERT INTO memberships (user_id,plan_id,trainer_id,start_date,end_date)
     VALUES (?,?,?,CURDATE(),DATE_ADD(CURDATE(), INTERVAL ? DAY))`,
    [user_id, plan_id, trainer_id || null, pl[0].duration_days]);
  res.status(201).json({ message: 'Membership assigned' });
}));
router.put('/memberships/:id', wrap(async (req, res) => {
  const { status, trainer_id } = req.body;
  await pool.query('UPDATE memberships SET status=?, trainer_id=? WHERE id=?', [status, trainer_id || null, req.params.id]);
  res.json({ message: 'Membership updated' });
}));
router.delete('/memberships/:id', wrap(async (req, res) => {
  await pool.query('DELETE FROM memberships WHERE id=?', [req.params.id]);
  res.json({ message: 'Membership deleted' });
}));

/* ---------- Payments ---------- */
router.get('/payments', wrap(async (req, res) => {
  const [rows] = await pool.query(
    'SELECT pay.*, u.name AS user_name FROM payments pay JOIN users u ON u.id=pay.user_id ORDER BY pay.id DESC');
  res.json(rows);
}));
router.post('/payments', wrap(async (req, res) => {
  const { user_id, membership_id, amount, method, status } = req.body;
  await pool.query('INSERT INTO payments (user_id,membership_id,amount,method,status) VALUES (?,?,?,?,?)',
    [user_id, membership_id || null, amount, method || 'cash', status || 'paid']);
  res.status(201).json({ message: 'Payment recorded' });
}));
router.put('/payments/:id', wrap(async (req, res) => {
  await pool.query('UPDATE payments SET status=? WHERE id=?', [req.body.status, req.params.id]);
  res.json({ message: 'Payment updated' });
}));
router.delete('/payments/:id', wrap(async (req, res) => {
  await pool.query('DELETE FROM payments WHERE id=?', [req.params.id]);
  res.json({ message: 'Payment deleted' });
}));

/* ---------- Messages ---------- */
router.get('/messages', wrap(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM messages ORDER BY id DESC');
  res.json(rows);
}));
router.put('/messages/:id/read', wrap(async (req, res) => {
  await pool.query('UPDATE messages SET is_read=1 WHERE id=?', [req.params.id]);
  res.json({ message: 'Marked as read' });
}));
router.delete('/messages/:id', wrap(async (req, res) => {
  await pool.query('DELETE FROM messages WHERE id=?', [req.params.id]);
  res.json({ message: 'Message deleted' });
}));

module.exports = router;
