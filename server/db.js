import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DATA_DIR = path.resolve(process.env.DATA_DIR || './data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'masjid.db');
export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS organizations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'Masjid',
    registration_no TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    logo_url TEXT NOT NULL DEFAULT '',
    pengerusi_name TEXT NOT NULL DEFAULT '',
    bendahari_name TEXT NOT NULL DEFAULT '',
    pemeriksa_name TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    organization_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin', 'bendahari', 'pemeriksa')),
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    organization_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    account_type TEXT NOT NULL DEFAULT 'tabung' CHECK(account_type IN ('tunai', 'bank', 'tabung')),
    account_no TEXT NOT NULL DEFAULT '',
    opening_balance REAL NOT NULL DEFAULT 0,
    description TEXT NOT NULL DEFAULT '',
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    organization_id INTEGER NOT NULL,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
    color TEXT NOT NULL DEFAULT '#059669',
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    organization_id INTEGER NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('income', 'expense', 'transfer')),
    account_id INTEGER NOT NULL,
    to_account_id INTEGER,
    category_id INTEGER,
    amount REAL NOT NULL CHECK(amount > 0),
    transaction_date TEXT NOT NULL,
    reference_no TEXT NOT NULL DEFAULT '',
    payee_or_payer TEXT NOT NULL DEFAULT '',
    description TEXT NOT NULL DEFAULT '',
    created_by INTEGER,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
    FOREIGN KEY (account_id) REFERENCES accounts(id),
    FOREIGN KEY (to_account_id) REFERENCES accounts(id),
    FOREIGN KEY (category_id) REFERENCES categories(id),
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
  );

  CREATE INDEX IF NOT EXISTS idx_tx_org_date ON transactions(organization_id, transaction_date);
  CREATE INDEX IF NOT EXISTS idx_tx_org_type ON transactions(organization_id, type);
  CREATE INDEX IF NOT EXISTS idx_tx_org_account ON transactions(organization_id, account_id);
  CREATE INDEX IF NOT EXISTS idx_users_org ON users(organization_id);
`);

export const DEFAULT_ACCOUNTS = [
  { name: 'Tunai di Tangan', account_type: 'tunai', description: 'Wang tunai fizikal di bawah jagaan Bendahari', opening_balance: 0 },
  { name: 'Akaun Bank Utama', account_type: 'bank', description: 'Akaun semasa bank rasmi masjid/surau', opening_balance: 0 },
  { name: 'Tabung Pembangunan', account_type: 'tabung', description: 'Dana khas untuk pembinaan dan naik taraf', opening_balance: 0 },
  { name: 'Tabung Kebajikan & Asnaf', account_type: 'tabung', description: 'Dana bantuan fakir miskin, anak yatim & khairat', opening_balance: 0 },
];

export const DEFAULT_INCOME_CATEGORIES = [
  { name: 'Kutipan Jumaat', color: '#059669' },
  { name: 'Tabung Harian / Waktu', color: '#10b981' },
  { name: 'Sumbangan & Infaq Am', color: '#0d9488' },
  { name: 'Derma Pembangunan', color: '#0284c7' },
  { name: 'Sumbangan Kebajikan & Asnaf', color: '#2563eb' },
  { name: 'Program & Majlis (Ramadan / Korban)', color: '#7c3aed' },
  { name: 'Sewaan & Aset', color: '#d97706' },
  { name: 'Geran / Peruntukan Kerajaan', color: '#047857' },
  { name: 'Lain-lain Pendapatan', color: '#64748b' },
];

export const DEFAULT_EXPENSE_CATEGORIES = [
  { name: 'Bil Utiliti (Elektrik, Air & Internet)', color: '#dc2626' },
  { name: 'Elaun Imam, Bilal & Siak', color: '#ea580c' },
  { name: 'Saguhati Penceramah & Kuliah', color: '#d97706' },
  { name: 'Penyelenggaraan & Pembaikan', color: '#b91c1c' },
  { name: 'Jamuan, Majlis & Program', color: '#e11d48' },
  { name: 'Bantuan Kebajikan & Asnaf', color: '#9333ea' },
  { name: 'Pembangunan & Naik Taraf', color: '#0369a1' },
  { name: 'Kebersihan & Kelengkapan Masjid', color: '#0f766e' },
  { name: 'Pentadbiran & Alat Tulis', color: '#475569' },
  { name: 'Lain-lain Perbelanjaan', color: '#64748b' },
];

export function seedOrganizationDefaults(orgId) {
  const insertAcc = db.prepare(`
    INSERT INTO accounts (organization_id, name, account_type, description, opening_balance)
    VALUES (?, ?, ?, ?, ?)
  `);
  const accountIds = {};
  for (const acc of DEFAULT_ACCOUNTS) {
    const res = insertAcc.run(orgId, acc.name, acc.account_type, acc.description, acc.opening_balance);
    accountIds[acc.name] = Number(res.lastInsertRowid);
  }

  const insertCat = db.prepare(`
    INSERT INTO categories (organization_id, name, type, color)
    VALUES (?, ?, ?, ?)
  `);
  const categoryIds = {};
  for (const cat of DEFAULT_INCOME_CATEGORIES) {
    const res = insertCat.run(orgId, cat.name, 'income', cat.color);
    categoryIds[`income:${cat.name}`] = Number(res.lastInsertRowid);
  }
  for (const cat of DEFAULT_EXPENSE_CATEGORIES) {
    const res = insertCat.run(orgId, cat.name, 'expense', cat.color);
    categoryIds[`expense:${cat.name}`] = Number(res.lastInsertRowid);
  }

  return { accountIds, categoryIds };
}
