import { Router } from 'express';
import pool from '../config/db.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticateToken, async (req, res) => {
  try {
    const { status, severity, q } = req.query;
    let sql = `
      SELECT b.id, b.title, b.description, b.severity, b.status,
             b.created_at, b.resolved_at,
             rep.name AS reporter_name, rep.squad,
             asg.id AS assigned_to, asg.name AS assignee_name
      FROM blockers b
      JOIN users rep ON rep.id = b.reported_by
      LEFT JOIN users asg ON asg.id = b.assigned_to
      WHERE 1=1
    `;
    const params = [];

    if (status && ['open', 'in_progress', 'resolved'].includes(status)) {
      sql += ' AND b.status = ?';
      params.push(status);
    }
    if (severity && ['low', 'medium', 'high', 'critical'].includes(severity)) {
      sql += ' AND b.severity = ?';
      params.push(severity);
    }
    if (q && q.trim()) {
      sql += ' AND (b.title LIKE ? OR b.description LIKE ? OR rep.name LIKE ?)';
      const term = `%${q.trim()}%`;
      params.push(term, term, term);
    }

    sql += ` ORDER BY FIELD(b.severity, 'critical', 'high', 'medium', 'low'), b.created_at DESC`;

    const [rows] = await pool.query(sql, params);
    return res.json({ blockers: rows });
  } catch (err) {
    console.error('Fetch blockers error:', err);
    return res.status(500).json({ error: 'Failed to fetch blockers' });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, description, severity = 'medium', standup_id = null, assigned_to = null } = req.body;
    if (!title || !description) {
      return res.status(400).json({ error: 'Title and description are required' });
    }

    const validSeverities = ['low', 'medium', 'high', 'critical'];
    const safeSeverity = validSeverities.includes(severity) ? severity : 'medium';

    const [result] = await pool.query(
      `INSERT INTO blockers (standup_id, reported_by, assigned_to, title, description, severity, status)
       VALUES (?, ?, ?, ?, ?, ?, 'open')`,
      [standup_id, req.user.id, assigned_to, title.trim(), description.trim(), safeSeverity]
    );

    return res.status(201).json({
      id: result.insertId,
      title: title.trim(),
      severity: safeSeverity,
      status: 'open'
    });
  } catch (err) {
    console.error('Create blocker error:', err);
    return res.status(500).json({ error: 'Failed to create blocker' });
  }
});

// Leads and admins can transition status, assign owners, or resolve blockers
router.patch('/:id', authenticateToken, authorizeRoles('lead', 'admin'), async (req, res) => {
  try {
    const blockerId = Number(req.params.id);
    const { status, assigned_to } = req.body;

    const updates = [];
    const params = [];

    if (status) {
      if (!['open', 'in_progress', 'resolved'].includes(status)) {
        return res.status(400).json({ error: 'Invalid status value' });
      }
      updates.push('status = ?');
      params.push(status);
      updates.push(status === 'resolved' ? 'resolved_at = CURRENT_TIMESTAMP' : 'resolved_at = NULL');
    }

    if (assigned_to !== undefined) {
      updates.push('assigned_to = ?');
      params.push(assigned_to);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No valid update fields supplied' });
    }

    params.push(blockerId);
    const [result] = await pool.query(
      `UPDATE blockers SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Blocker not found' });
    }

    return res.json({ message: 'Blocker updated', id: blockerId });
  } catch (err) {
    console.error('Update blocker error:', err);
    return res.status(500).json({ error: 'Failed to update blocker' });
  }
});

router.delete('/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const blockerId = Number(req.params.id);
    const [result] = await pool.query('DELETE FROM blockers WHERE id = ?', [blockerId]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Blocker not found' });
    }
    return res.json({ message: 'Blocker deleted', id: blockerId });
  } catch (err) {
    console.error('Delete blocker error:', err);
    return res.status(500).json({ error: 'Failed to delete blocker' });
  }
});

export default router;
