import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', (req, res) => {
  const { startDate, endDate, type, categoryId, accountId, search, limit = 200 } = req.query;
  const orgId = req.user.organization_id;

  const where = ['t.organization_id = ?'];
  const params = [orgId];

  if (startDate) {
    where.push('t.transaction_date >= ?');
    params.push(startDate);
  }
  if (endDate) {
    where.push('t.transaction_date <= ?');
    params.push(endDate);
  }
  if (type && ['income', 'expense', 'transfer'].includes(type)) {
    where.push('t.type = ?');
    params.push(type);
  }
  if (categoryId) {
    where.push('t.category_id = ?');
    params.push(Number(categoryId));
  }
  if (accountId) {
    where.push('(t.account_id = ? OR t.to_account_id = ?)');
    params.push(Number(accountId), Number(accountId));
  }
  if (search && String(search).trim()) {
    const q = `%${String(search).trim()}%`;
    where.push('(t.description LIKE ? OR t.reference_no LIKE ? OR t.payee_or_payer LIKE ? OR c.name LIKE ? OR a.name LIKE ?)');
    params.push(q, q, q, q, q);
  }

  const maxLimit = Math.min(Math.max(Number(limit) || 200, 1), 2000);
  params.push(maxLimit);

  const rows = db.prepare(`
    SELECT
      t.*,
      a.name AS account_name,
      a.account_type AS account_type,
      ta.name AS to_account_name,
      c.name AS category_name,
      c.color AS category_color,
      u.name AS created_by_name
    FROM transactions t
    JOIN accounts a ON a.id = t.account_id
    LEFT JOIN accounts ta ON ta.id = t.to_account_id
    LEFT JOIN categories c ON c.id = t.category_id
    LEFT JOIN users u ON u.id = t.created_by
    WHERE ${where.join(' AND ')}
    ORDER BY t.transaction_date DESC, t.id DESC
    LIMIT ?
  `).all(...params);

  return res.json(rows);
});

function validateTransactionPayload(orgId, body) {
  const {
    type,
    account_id,
    to_account_id,
    category_id,
    amount,
    transaction_date,
    reference_no = '',
    payee_or_payer = '',
    description = '',
  } = body || {};

  if (!['income', 'expense', 'transfer'].includes(type)) {
    return { error: 'Jenis transaksi tidak sah.' };
  }

  const numAmount = Number(amount);
  if (!Number.isFinite(numAmount) || numAmount <= 0) {
    return { error: 'Jumlah wang mestilah lebih daripada RM 0.00.' };
  }

  if (!transaction_date || !/^\d{4}-\d{2}-\d{2}$/.test(transaction_date)) {
    return { error: 'Sila masukkan tarikh transaksi yang sah (YYYY-MM-DD).' };
  }

  const accId = Number(account_id);
  const acc = db.prepare('SELECT id FROM accounts WHERE id = ? AND organization_id = ?').get(accId, orgId);
  if (!acc) {
    return { error: 'Tabung atau akaun sumber tidak dijumpai.' };
  }

  let toAccId = null;
  let catId = null;

  if (type === 'transfer') {
    toAccId = Number(to_account_id);
    if (!toAccId || toAccId === accId) {
      return { error: 'Sila pilih tabung/akaun destinasi yang berbeza untuk pindahan.' };
    }
    const toAcc = db.prepare('SELECT id FROM accounts WHERE id = ? AND organization_id = ?').get(toAccId, orgId);
    if (!toAcc) {
      return { error: 'Tabung/akaun destinasi tidak dijumpai.' };
    }
  } else {
    catId = Number(category_id);
    const cat = db.prepare('SELECT id, type FROM categories WHERE id = ? AND organization_id = ?').get(catId, orgId);
    if (!cat || cat.type !== type) {
      return { error: 'Sila pilih jenis/kategori yang sepadan dengan transaksi.' };
    }
  }

  return {
    data: {
      type,
      account_id: accId,
      to_account_id: toAccId,
      category_id: catId,
      amount: Number(numAmount.toFixed(2)),
      transaction_date,
      reference_no: String(reference_no || '').trim(),
      payee_or_payer: String(payee_or_payer || '').trim(),
      description: String(description || '').trim(),
    },
  };
}

router.post('/', requireRole('admin', 'bendahari'), (req, res) => {
  const orgId = req.user.organization_id;
  const validated = validateTransactionPayload(orgId, req.body);
  if (validated.error) {
    return res.status(400).json({ error: validated.error });
  }
  const d = validated.data;

  const result = db.prepare(`
    INSERT INTO transactions (
      organization_id, type, account_id, to_account_id, category_id,
      amount, transaction_date, reference_no, payee_or_payer, description, created_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    orgId,
    d.type,
    d.account_id,
    d.to_account_id,
    d.category_id,
    d.amount,
    d.transaction_date,
    d.reference_no,
    d.payee_or_payer,
    d.description,
    req.user.id
  );

  const created = db.prepare(`
    SELECT t.*, a.name AS account_name, ta.name AS to_account_name,
           c.name AS category_name, c.color AS category_color, u.name AS created_by_name
    FROM transactions t
    JOIN accounts a ON a.id = t.account_id
    LEFT JOIN accounts ta ON ta.id = t.to_account_id
    LEFT JOIN categories c ON c.id = t.category_id
    LEFT JOIN users u ON u.id = t.created_by
    WHERE t.id = ?
  `).get(Number(result.lastInsertRowid));

  return res.status(201).json(created);
});

router.put('/:id', requireRole('admin', 'bendahari'), (req, res) => {
  const id = Number(req.params.id);
  const orgId = req.user.organization_id;
  const existing = db.prepare('SELECT id FROM transactions WHERE id = ? AND organization_id = ?').get(id, orgId);
  if (!existing) {
    return res.status(404).json({ error: 'Rekod transaksi tidak dijumpai.' });
  }

  const validated = validateTransactionPayload(orgId, req.body);
  if (validated.error) {
    return res.status(400).json({ error: validated.error });
  }
  const d = validated.data;

  db.prepare(`
    UPDATE transactions
    SET type = ?, account_id = ?, to_account_id = ?, category_id = ?,
        amount = ?, transaction_date = ?, reference_no = ?, payee_or_payer = ?,
        description = ?, updated_at = datetime('now')
    WHERE id = ? AND organization_id = ?
  `).run(
    d.type,
    d.account_id,
    d.to_account_id,
    d.category_id,
    d.amount,
    d.transaction_date,
    d.reference_no,
    d.payee_or_payer,
    d.description,
    id,
    orgId
  );

  const updated = db.prepare(`
    SELECT t.*, a.name AS account_name, ta.name AS to_account_name,
           c.name AS category_name, c.color AS category_color, u.name AS created_by_name
    FROM transactions t
    JOIN accounts a ON a.id = t.account_id
    LEFT JOIN accounts ta ON ta.id = t.to_account_id
    LEFT JOIN categories c ON c.id = t.category_id
    LEFT JOIN users u ON u.id = t.created_by
    WHERE t.id = ?
  `).get(id);

  return res.json(updated);
});

router.delete('/:id', requireRole('admin', 'bendahari'), (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM transactions WHERE id = ? AND organization_id = ?').get(id, req.user.organization_id);
  if (!existing) {
    return res.status(404).json({ error: 'Rekod transaksi tidak dijumpai.' });
  }

  db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
  return res.json({ message: 'Transaksi berjaya dipadam.' });
});

export default router;
