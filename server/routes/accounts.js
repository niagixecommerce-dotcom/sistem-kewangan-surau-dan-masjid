import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', (req, res) => {
  const orgId = req.user.organization_id;
  const rows = db.prepare(`
    SELECT
      a.*,
      COALESCE((
        SELECT SUM(amount) FROM transactions t
        WHERE t.organization_id = a.organization_id AND t.account_id = a.id AND t.type = 'income'
      ), 0) AS total_income,
      COALESCE((
        SELECT SUM(amount) FROM transactions t
        WHERE t.organization_id = a.organization_id AND t.account_id = a.id AND t.type = 'expense'
      ), 0) AS total_expense,
      COALESCE((
        SELECT SUM(amount) FROM transactions t
        WHERE t.organization_id = a.organization_id AND t.to_account_id = a.id AND t.type = 'transfer'
      ), 0) AS total_transfer_in,
      COALESCE((
        SELECT SUM(amount) FROM transactions t
        WHERE t.organization_id = a.organization_id AND t.account_id = a.id AND t.type = 'transfer'
      ), 0) AS total_transfer_out,
      (
        SELECT COUNT(*) FROM transactions t
        WHERE t.organization_id = a.organization_id AND (t.account_id = a.id OR t.to_account_id = a.id)
      ) AS tx_count
    FROM accounts a
    WHERE a.organization_id = ?
    ORDER BY a.is_active DESC, a.id ASC
  `).all(orgId);

  const enriched = rows.map((a) => ({
    ...a,
    current_balance: Number(
      (
        a.opening_balance +
        a.total_income -
        a.total_expense +
        a.total_transfer_in -
        a.total_transfer_out
      ).toFixed(2)
    ),
  }));

  return res.json(enriched);
});

router.post('/', requireRole('admin', 'bendahari'), (req, res) => {
  const { name, account_type = 'tabung', account_no = '', opening_balance = 0, description = '' } = req.body || {};
  if (!name?.trim()) {
    return res.status(400).json({ error: 'Nama tabung atau akaun wajib diisi.' });
  }
  const validType = ['tunai', 'bank', 'tabung'].includes(account_type) ? account_type : 'tabung';
  const openBal = Number(opening_balance) || 0;

  const result = db.prepare(`
    INSERT INTO accounts (organization_id, name, account_type, account_no, opening_balance, description)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(req.user.organization_id, name.trim(), validType, account_no.trim(), openBal, description.trim());

  const created = db.prepare('SELECT * FROM accounts WHERE id = ?').get(Number(result.lastInsertRowid));
  return res.status(201).json({ ...created, current_balance: openBal, tx_count: 0 });
});

router.put('/:id', requireRole('admin', 'bendahari'), (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM accounts WHERE id = ? AND organization_id = ?').get(id, req.user.organization_id);
  if (!existing) {
    return res.status(404).json({ error: 'Tabung/akaun tidak dijumpai.' });
  }

  const { name, account_type, account_no, opening_balance, description, is_active } = req.body || {};
  const nextName = name?.trim() || existing.name;
  const nextType = ['tunai', 'bank', 'tabung'].includes(account_type) ? account_type : existing.account_type;
  const nextAccNo = account_no !== undefined ? String(account_no).trim() : existing.account_no;
  const nextOpenBal = opening_balance !== undefined ? (Number(opening_balance) || 0) : existing.opening_balance;
  const nextDesc = description !== undefined ? String(description).trim() : existing.description;
  const nextActive = typeof is_active === 'boolean' ? (is_active ? 1 : 0) : existing.is_active;

  db.prepare(`
    UPDATE accounts
    SET name = ?, account_type = ?, account_no = ?, opening_balance = ?, description = ?, is_active = ?
    WHERE id = ?
  `).run(nextName, nextType, nextAccNo, nextOpenBal, nextDesc, nextActive, id);

  const updated = db.prepare('SELECT * FROM accounts WHERE id = ?').get(id);
  return res.json(updated);
});

router.delete('/:id', requireRole('admin', 'bendahari'), (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM accounts WHERE id = ? AND organization_id = ?').get(id, req.user.organization_id);
  if (!existing) {
    return res.status(404).json({ error: 'Tabung/akaun tidak dijumpai.' });
  }

  const txCount = db.prepare('SELECT COUNT(*) AS c FROM transactions WHERE organization_id = ? AND (account_id = ? OR to_account_id = ?)').get(req.user.organization_id, id, id).c;
  if (txCount > 0) {
    return res.status(400).json({ error: 'Tabung/akaun ini mempunyai rekod transaksi. Nyahaktifkannya jika tidak lagi digunakan.' });
  }

  db.prepare('DELETE FROM accounts WHERE id = ?').run(id);
  return res.json({ message: 'Tabung/akaun berjaya dipadam.' });
});

export default router;
