
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Create a MySQL connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'attendance_db',
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Initialize DB table if not exists
async function initDB() {
  const createTableSQL = `
  CREATE TABLE IF NOT EXISTS attendance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employeeName VARCHAR(255) NOT NULL,
    employeeID VARCHAR(100) NOT NULL,
    date DATE NOT NULL,
    status ENUM('Present','Absent') NOT NULL
  ) ENGINE=InnoDB;
  `;
  const conn = await pool.getConnection();
  try {
    await conn.query(createTableSQL);
    console.log('✅ attendance table ready.');
  } finally {
    conn.release();
  }
}

// POST - add attendance
app.post('/api/attendance', async (req, res) => {
  try {
    const { employeeName, employeeID, date, status } = req.body;
    if (!employeeName || !employeeID || !status) {
      return res.status(400).json({ error: 'employeeName, employeeID and status are required.' });
    }
    const sql = `INSERT INTO attendance (employeeName, employeeID, date, status) VALUES (?, ?, ?, ?)`;
    const [result] = await pool.execute(sql, [employeeName, employeeID, date || new Date(), status]);
    res.json({ message: 'Attendance recorded successfully', id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET - retrieve attendance with optional search and date filter
// Query params:
//   q -> search by name or id (partial)
//   date -> YYYY-MM-DD to filter by date
app.get('/api/attendance', async (req, res) => {
  try {
    const { q, date } = req.query;
    let sql = 'SELECT * FROM attendance';
    const params = [];
    const where = [];
    if (q) {
      where.push('(employeeName LIKE ? OR employeeID LIKE ?)');
      params.push(`%${q}%`, `%${q}%`);
    }
    if (date) {
      where.push('date = ?');
      params.push(date);
    }
    if (where.length) sql += ' WHERE ' + where.join(' AND ');
    sql += ' ORDER BY date DESC, id DESC';
    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE - delete a record by id
app.delete('/api/attendance/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.execute('DELETE FROM attendance WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Record not found' });
    res.json({ message: 'Record deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Start server after initializing DB
initDB()
  .then(() => {
    app.listen(PORT, () => console.log(`🚀 Server listening on port ${PORT}`));
  })
  .catch(err => {
    console.error('Failed to initialize DB', err);
    process.exit(1);
  });
