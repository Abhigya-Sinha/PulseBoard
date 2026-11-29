import { Router } from 'express';
import pool from '../config/db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const date = req.query.date || new Date().toISOString().slice(0, 10);
    const search = (req.query.q || '').trim();

    let sql = `
      SELECT s.id, s.user_id, u.name AS author_name, u.role AS author_role, u.squad,
             s.standup_date, s.yesterday_work, s.today_plan, s.mood, s.created_at
      FROM standups s
      JOIN users u ON u.id = s.user_id
      WHERE s.standup_date = ?
    `;
    const params = [date];

    if (search) {
      sql += ` AND (s.yesterday_work LIKE ? OR s.today_plan LIKE ? OR u.name LIKE ?)`;
      const pattern = `%${search}%`;
      params.push(pattern, pattern, pattern);
    }

    sql += ` ORDER BY FIELD(s.mood, 'red', 'yellow', 'green'), s.created_at DESC`;

    const [rows] = await pool.query(sql, params);
    return res.json({ date, standups: rows });
  } catch (err) {
    console.error('Fetch standups error:', err);
    return res.status(500).json({ error: 'Failed to load standups' });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    const { yesterday_work, today_plan, mood = 'green', standup_date } = req.body;
    if (!yesterday_work || !today_plan) {
      return res.status(400).json({ error: 'Both yesterday_work and today_plan are required' });
    }

    const targetDate = standup_date || new Date().toISOString().slice(0, 10);
    const allowedMoods = ['green', 'yellow', 'red'];
    const safeMood = allowedMoods.includes(mood) ? mood : 'green';

    const [result] = await pool.query(
      `INSERT INTO standups (user_id, standup_date, yesterday_work, today_plan, mood)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         yesterday_work = VALUES(yesterday_work),
         today_plan = VALUES(today_plan),
         mood = VALUES(mood)`,
      [req.user.id, targetDate, yesterday_work.trim(), today_plan.trim(), safeMood]
    );

    return res.status(201).json({
      id: result.insertId,
      user_id: req.user.id,
      standup_date: targetDate,
      mood: safeMood
    });
  } catch (err) {
    console.error('Create standup error:', err);
    return res.status(500).json({ error: 'Failed to save standup' });
  }
});

export default router;
