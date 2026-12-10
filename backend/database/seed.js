require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../config/db');

(async () => {
  const email = 'admin@gymflow.com';
  const password = 'Admin@123';
  const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  if (rows.length) {
    console.log('Admin already exists:', email);
  } else {
    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      "INSERT INTO users (name, email, password, role) VALUES ('Super Admin', ?, ?, 'admin')",
      [email, hash]
    );
    console.log(`Admin created -> ${email} / ${password}`);
  }
  process.exit(0);
})().catch((e) => { console.error(e.message); process.exit(1); });
