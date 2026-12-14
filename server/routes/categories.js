import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', (req, res) => {
  const { type } = req.query;
  let sql = `
    SELECT c.*,
      (SELECT COUNT(*) FROM transactions t WHERE t.organization_id = c.organization_id AND t.category_id = c.id) AS tx_count
    FROM categories c
    WHERE c.organization_id = ?
  `;
  const params = [req.user.organization_id];
  if (type === 'income' || type === 'expense') {
    sql += ' AND c.type = ?';
    params.push(type);
  }
  sql += ' ORDER BY c.type ASC, c.is_active DESC, c.name ASC';
  const rows = db.prepare(sql).all(...params);
  return res.json(rows);
});

router.post('/', requireRole('admin', 'bendahari'), (req, res) => {
  const { name, type, color = '#059669' } = req.body || {};
  if (!name?.trim() || !['income', 'expense'].includes(type)) {
    return res.status(400).json({ error: 'Sila masukkan nama kategori dan jenis (pendapatan/perbelanjaan).' });
  }

  const result = db.prepare(`
    INSERT INTO categories (organization_id, name, type, color)
    VALUES (?, ?, ?, ?)
  `).run(req.user.organization_id, name.trim(), type, color);

  const created = db.prepare('SELECT * FROM categories WHERE id = ?').get(Number(result.lastInsertRowid));
  return res.status(201).json({ ...created, tx_count: 0 });
});

router.put('/:id', requireRole('admin', 'bendahari'), (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM categories WHERE id = ? AND organization_id = ?').get(id, req.user.organization_id);
  if (!existing) {
    return res.status(404).json({ error: 'Kategori tidak dijumpai.' });
  }

  const { name, color, is_active } = req.body || {};
  const nextName = name?.trim() || existing.name;
  const nextColor = color || existing.color;
  const nextActive = typeof is_active === 'boolean' ? (is_active ? 1 : 0) : existing.is_active;

  db.prepare('UPDATE categories SET name = ?, color = ?, is_active = ? WHERE id = ?')
    .run(nextName, nextColor, nextActive, id);

  const updated = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  return res.json(updated);
});

router.delete('/:id', requireRole('admin', 'bendahari'), (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM categories WHERE id = ? AND organization_id = ?').get(id, req.user.organization_id);
  if (!existing) {
    return res.status(404).json({ error: 'Kategori tidak dijumpai.' });
  }

  const txCount = db.prepare('SELECT COUNT(*) AS c FROM transactions WHERE organization_id = ? AND category_id = ?').get(req.user.organization_id, id).c;
  if (txCount > 0) {
    return res.status(400).json({ error: 'Kategori ini telah digunakan dalam transaksi. Nyahaktifkannya jika tidak lagi diperlukan.' });
  }

  db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  return res.json({ message: 'Kategori berjaya dipadam.' });
});

export default router;
