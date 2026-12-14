import { Router } from 'express';
import { db } from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

const MALAY_MONTHS_SHORT = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];

router.get('/summary', (req, res) => {
  const orgId = req.user.organization_id;
  const now = new Date();
  const defaultYear = now.getFullYear();
  const defaultMonth = String(now.getMonth() + 1).padStart(2, '0');
  const lastDayOfMonth = new Date(defaultYear, now.getMonth() + 1, 0).getDate();

  const startDate = req.query.startDate || `${defaultYear}-${defaultMonth}-01`;
  const endDate = req.query.endDate || `${defaultYear}-${defaultMonth}-${String(lastDayOfMonth).padStart(2, '0')}`;
  const accountId = req.query.accountId ? Number(req.query.accountId) : null;
  const chartYear = Number(req.query.year) || Number(startDate.slice(0, 4)) || defaultYear;

  // 1. All accounts and their period-accurate opening / in / out / closing balances
  const accounts = db.prepare(`
    SELECT * FROM accounts WHERE organization_id = ? ORDER BY is_active DESC, id ASC
  `).all(orgId);

  const accountSummary = accounts.map((acc) => {
    const beforeIn = db.prepare(`
      SELECT COALESCE(SUM(amount), 0) AS s FROM transactions
      WHERE organization_id = ? AND transaction_date < ? AND (
        (type = 'income' AND account_id = ?) OR (type = 'transfer' AND to_account_id = ?)
      )
    `).get(orgId, startDate, acc.id, acc.id).s;

    const beforeOut = db.prepare(`
      SELECT COALESCE(SUM(amount), 0) AS s FROM transactions
      WHERE organization_id = ? AND transaction_date < ? AND (
        (type = 'expense' AND account_id = ?) OR (type = 'transfer' AND account_id = ?)
      )
    `).get(orgId, startDate, acc.id, acc.id).s;

    const periodIncome = db.prepare(`
      SELECT COALESCE(SUM(amount), 0) AS s FROM transactions
      WHERE organization_id = ? AND transaction_date >= ? AND transaction_date <= ?
        AND type = 'income' AND account_id = ?
    `).get(orgId, startDate, endDate, acc.id).s;

    const periodExpense = db.prepare(`
      SELECT COALESCE(SUM(amount), 0) AS s FROM transactions
      WHERE organization_id = ? AND transaction_date >= ? AND transaction_date <= ?
        AND type = 'expense' AND account_id = ?
    `).get(orgId, startDate, endDate, acc.id).s;

    const periodTransferIn = db.prepare(`
      SELECT COALESCE(SUM(amount), 0) AS s FROM transactions
      WHERE organization_id = ? AND transaction_date >= ? AND transaction_date <= ?
        AND type = 'transfer' AND to_account_id = ?
    `).get(orgId, startDate, endDate, acc.id).s;

    const periodTransferOut = db.prepare(`
      SELECT COALESCE(SUM(amount), 0) AS s FROM transactions
      WHERE organization_id = ? AND transaction_date >= ? AND transaction_date <= ?
        AND type = 'transfer' AND account_id = ?
    `).get(orgId, startDate, endDate, acc.id).s;

    const openingPeriod = Number((acc.opening_balance + beforeIn - beforeOut).toFixed(2));
    const totalIn = Number((periodIncome + periodTransferIn).toFixed(2));
    const totalOut = Number((periodExpense + periodTransferOut).toFixed(2));
    const closingPeriod = Number((openingPeriod + totalIn - totalOut).toFixed(2));

    return {
      id: acc.id,
      name: acc.name,
      account_type: acc.account_type,
      account_no: acc.account_no,
      is_active: acc.is_active,
      opening_balance_period: openingPeriod,
      period_income: Number(periodIncome.toFixed(2)),
      period_expense: Number(periodExpense.toFixed(2)),
      period_transfer_in: Number(periodTransferIn.toFixed(2)),
      period_transfer_out: Number(periodTransferOut.toFixed(2)),
      period_in: totalIn,
      period_out: totalOut,
      closing_balance_period: closingPeriod,
    };
  });

  const relevantAccounts = accountId
    ? accountSummary.filter((a) => a.id === accountId)
    : accountSummary;

  const openingBalance = Number(
    relevantAccounts.reduce((sum, a) => sum + a.opening_balance_period, 0).toFixed(2)
  );
  const closingBalance = Number(
    relevantAccounts.reduce((sum, a) => sum + a.closing_balance_period, 0).toFixed(2)
  );

  // 2. Period income & expense totals (excluding internal transfers from income/expense)
  const accFilterSql = accountId ? ' AND t.account_id = ?' : '';
  const baseParams = accountId ? [orgId, startDate, endDate, accountId] : [orgId, startDate, endDate];

  const incomeRows = db.prepare(`
    SELECT
      c.id AS category_id,
      c.name AS name,
      c.color AS color,
      COUNT(t.id) AS count,
      COALESCE(SUM(t.amount), 0) AS total
    FROM transactions t
    JOIN categories c ON c.id = t.category_id
    WHERE t.organization_id = ?
      AND t.transaction_date >= ?
      AND t.transaction_date <= ?
      AND t.type = 'income'
      ${accFilterSql}
    GROUP BY c.id, c.name, c.color
    ORDER BY total DESC
  `).all(...baseParams);

  const expenseRows = db.prepare(`
    SELECT
      c.id AS category_id,
      c.name AS name,
      c.color AS color,
      COUNT(t.id) AS count,
      COALESCE(SUM(t.amount), 0) AS total
    FROM transactions t
    JOIN categories c ON c.id = t.category_id
    WHERE t.organization_id = ?
      AND t.transaction_date >= ?
      AND t.transaction_date <= ?
      AND t.type = 'expense'
      ${accFilterSql}
    GROUP BY c.id, c.name, c.color
    ORDER BY total DESC
  `).all(...baseParams);

  const totalIncome = Number(incomeRows.reduce((s, r) => s + r.total, 0).toFixed(2));
  const totalExpense = Number(expenseRows.reduce((s, r) => s + r.total, 0).toFixed(2));
  const netSurplus = Number((totalIncome - totalExpense).toFixed(2));

  const incomeByCategory = incomeRows.map((r) => ({
    ...r,
    total: Number(r.total.toFixed(2)),
    percentage: totalIncome > 0 ? Number(((r.total / totalIncome) * 100).toFixed(1)) : 0,
  }));

  const expenseByCategory = expenseRows.map((r) => ({
    ...r,
    total: Number(r.total.toFixed(2)),
    percentage: totalExpense > 0 ? Number(((r.total / totalExpense) * 100).toFixed(1)) : 0,
  }));

  // 3. Monthly trend for chartYear (Jan..Dec)
  const yearStart = `${chartYear}-01-01`;
  const yearEnd = `${chartYear}-12-31`;
  const trendParams = accountId ? [orgId, yearStart, yearEnd, accountId] : [orgId, yearStart, yearEnd];

  const monthlyRaw = db.prepare(`
    SELECT
      substr(t.transaction_date, 6, 2) AS month_num,
      t.type,
      COALESCE(SUM(t.amount), 0) AS total
    FROM transactions t
    WHERE t.organization_id = ?
      AND t.transaction_date >= ?
      AND t.transaction_date <= ?
      AND t.type IN ('income', 'expense')
      ${accFilterSql}
    GROUP BY month_num, t.type
  `).all(...trendParams);

  const monthlyMap = {};
  for (let i = 1; i <= 12; i++) {
    const key = String(i).padStart(2, '0');
    monthlyMap[key] = {
      month: MALAY_MONTHS_SHORT[i - 1],
      monthNum: i,
      income: 0,
      expense: 0,
      net: 0,
    };
  }
  for (const row of monthlyRaw) {
    if (!monthlyMap[row.month_num]) continue;
    if (row.type === 'income') monthlyMap[row.month_num].income = Number(row.total.toFixed(2));
    if (row.type === 'expense') monthlyMap[row.month_num].expense = Number(row.total.toFixed(2));
  }
  const monthlyTrend = Object.values(monthlyMap).map((m) => ({
    ...m,
    net: Number((m.income - m.expense).toFixed(2)),
  }));

  // 4. Period transactions (for printable detailed report & recent activity)
  const txWhere = ['t.organization_id = ?', 't.transaction_date >= ?', 't.transaction_date <= ?'];
  const txParams = [orgId, startDate, endDate];
  if (accountId) {
    txWhere.push('(t.account_id = ? OR t.to_account_id = ?)');
    txParams.push(accountId, accountId);
  }

  const transactions = db.prepare(`
    SELECT
      t.*,
      a.name AS account_name,
      ta.name AS to_account_name,
      c.name AS category_name,
      c.color AS category_color,
      u.name AS created_by_name
    FROM transactions t
    JOIN accounts a ON a.id = t.account_id
    LEFT JOIN accounts ta ON ta.id = t.to_account_id
    LEFT JOIN categories c ON c.id = t.category_id
    LEFT JOIN users u ON u.id = t.created_by
    WHERE ${txWhere.join(' AND ')}
    ORDER BY t.transaction_date DESC, t.id DESC
    LIMIT 1000
  `).all(...txParams);

  const txCount = transactions.filter((t) => t.type !== 'transfer').length;

  return res.json({
    period: { startDate, endDate, chartYear, accountId },
    totals: {
      openingBalance,
      totalIncome,
      totalExpense,
      netSurplus,
      closingBalance,
      txCount,
      incomeTxCount: incomeRows.reduce((s, r) => s + r.count, 0),
      expenseTxCount: expenseRows.reduce((s, r) => s + r.count, 0),
    },
    incomeByCategory,
    expenseByCategory,
    monthlyTrend,
    accountSummary: relevantAccounts,
    allAccountsSummary: accountSummary,
    transactions,
  });
});

export default router;
