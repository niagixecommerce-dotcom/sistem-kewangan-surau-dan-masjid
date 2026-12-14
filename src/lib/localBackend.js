// Complete in-browser database & API engine for standalone index.html / GitHub Pages mode.
// Mirrors the exact contract of the Node.js + SQLite backend so the entire UI works identically.

const DB_KEY = 'masjid_kewangan_local_db_v2';
const LEGACY_DB_KEY = 'masjid_kewangan_local_db_v1';
const MALAY_MONTHS_SHORT = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];

const DEFAULT_ACCOUNTS = [
  { name: 'Tunai di Tangan', account_type: 'tunai', description: 'Wang tunai fizikal di bawah jagaan Bendahari', opening_balance: 0 },
  { name: 'Akaun Bank Utama', account_type: 'bank', description: 'Akaun semasa bank rasmi masjid/surau', opening_balance: 0 },
  { name: 'Tabung Pembangunan', account_type: 'tabung', description: 'Dana khas untuk pembinaan dan naik taraf', opening_balance: 0 },
  { name: 'Tabung Kebajikan & Asnaf', account_type: 'tabung', description: 'Dana bantuan fakir miskin, anak yatim & khairat', opening_balance: 0 },
];

const DEFAULT_INCOME_CATEGORIES = [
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

const DEFAULT_EXPENSE_CATEGORIES = [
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

let memoryFallbackDB = null;

function createEmptyDB() {
  return {
    seq: { organizations: 1, users: 1, accounts: 1, categories: 1, transactions: 1 },
    organizations: [],
    users: [],
    accounts: [],
    categories: [],
    transactions: [],
  };
}

function seedOrgDefaultsInMemory(db, orgId) {
  const nowIso = new Date().toISOString();
  const accountIds = {};
  for (const acc of DEFAULT_ACCOUNTS) {
    const id = db.seq.accounts++;
    db.accounts.push({
      id,
      organization_id: orgId,
      name: acc.name,
      account_type: acc.account_type,
      account_no: '',
      opening_balance: acc.opening_balance,
      description: acc.description,
      is_active: 1,
      created_at: nowIso,
    });
    accountIds[acc.name] = id;
  }

  const categoryIds = {};
  for (const c of DEFAULT_INCOME_CATEGORIES) {
    const id = db.seq.categories++;
    db.categories.push({ id, organization_id: orgId, name: c.name, type: 'income', color: c.color, is_active: 1, created_at: nowIso });
    categoryIds[`income:${c.name}`] = id;
  }
  for (const c of DEFAULT_EXPENSE_CATEGORIES) {
    const id = db.seq.categories++;
    db.categories.push({ id, organization_id: orgId, name: c.name, type: 'expense', color: c.color, is_active: 1, created_at: nowIso });
    categoryIds[`expense:${c.name}`] = id;
  }
  return { accountIds, categoryIds };
}

function loadDB() {
  try {
    // Clean up old demo storage key if present
    if (localStorage.getItem(LEGACY_DB_KEY)) {
      localStorage.removeItem(LEGACY_DB_KEY);
    }
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.organizations)) {
        return parsed;
      }
    }
  } catch {
    if (memoryFallbackDB) return memoryFallbackDB;
  }
  const emptyDb = createEmptyDB();
  saveDB(emptyDb);
  return emptyDb;
}

function saveDB(db) {
  memoryFallbackDB = db;
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    // Fallback to memory if localStorage quota exceeded or blocked
  }
}

export function exportLocalBackup() {
  const db = loadDB();
  return JSON.stringify(db, null, 2);
}

export function importLocalBackup(jsonText) {
  const parsed = JSON.parse(jsonText);
  if (
    !parsed ||
    !Array.isArray(parsed.organizations) ||
    !Array.isArray(parsed.users) ||
    !Array.isArray(parsed.accounts) ||
    !Array.isArray(parsed.categories) ||
    !Array.isArray(parsed.transactions)
  ) {
    throw new Error('Format fail sandaran tidak sah.');
  }
  saveDB(parsed);
  return true;
}

function makeToken(user) {
  return `local:${user.id}:${user.organization_id}`;
}

function getAuthUser(db, token) {
  if (!token || !token.startsWith('local:')) {
    const err = new Error('Sesi tidak sah. Sila log masuk semula.');
    err.status = 401;
    throw err;
  }
  const userId = Number(token.split(':')[1]);
  const user = db.users.find((u) => u.id === userId);
  if (!user || !user.is_active) {
    const err = new Error('Akaun tidak aktif atau tidak dijumpai.');
    err.status = 401;
    throw err;
  }
  return user;
}

function requireRole(user, roles) {
  if (!roles.includes(user.role)) {
    const err = new Error('Anda tiada kebenaran untuk tindakan ini.');
    err.status = 403;
    throw err;
  }
}

function sanitizeUser(u) {
  return {
    id: u.id,
    organization_id: u.organization_id,
    name: u.name,
    email: u.email,
    role: u.role,
    is_active: u.is_active,
    created_at: u.created_at,
  };
}

function enrichTransaction(db, t) {
  const acc = db.accounts.find((a) => a.id === t.account_id);
  const toAcc = t.to_account_id ? db.accounts.find((a) => a.id === t.to_account_id) : null;
  const cat = t.category_id ? db.categories.find((c) => c.id === t.category_id) : null;
  const usr = t.created_by ? db.users.find((u) => u.id === t.created_by) : null;
  return {
    ...t,
    account_name: acc?.name || '-',
    account_type: acc?.account_type || 'tabung',
    to_account_name: toAcc?.name || null,
    category_name: cat?.name || null,
    category_color: cat?.color || null,
    created_by_name: usr?.name || null,
  };
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca fail logo.'));
    reader.readAsDataURL(file);
  });
}

export async function handleLocalApi(pathWithQuery, method, body, token) {
  const [pathname, queryStr = ''] = pathWithQuery.split('?');
  const query = new URLSearchParams(queryStr);
  const db = loadDB();

  // --- AUTH ---
  if (pathname === '/api/auth/login' && method === 'POST') {
    const email = String(body?.email || '').trim().toLowerCase();
    const password = String(body?.password || '');
    const user = db.users.find((u) => u.email.toLowerCase() === email && u.password === password);
    if (!user) throw new Error('Emel atau kata laluan tidak tepat.');
    if (!user.is_active) throw new Error('Akaun anda telah dinyahaktifkan.');
    const org = db.organizations.find((o) => o.id === user.organization_id);
    return { token: makeToken(user), user: sanitizeUser(user), organization: org };
  }

  if (pathname === '/api/auth/register' && method === 'POST') {
    const {
      organizationName,
      organizationType = 'Masjid',
      registrationNo = '',
      address = '',
      phone = '',
      adminName,
      email,
      password,
    } = body || {};
    if (!organizationName?.trim() || !adminName?.trim() || !email?.trim() || !password) {
      throw new Error('Sila lengkapkan nama masjid/surau, nama pentadbir, emel dan kata laluan.');
    }
    if (password.length < 6) {
      throw new Error('Kata laluan mestilah sekurang-kurangnya 6 aksara.');
    }
    const normEmail = email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === normEmail)) {
      throw new Error('Emel ini telah didaftarkan. Sila gunakan emel lain atau log masuk.');
    }

    const nowIso = new Date().toISOString();
    const orgId = db.seq.organizations++;
    const org = {
      id: orgId,
      name: organizationName.trim(),
      type: organizationType === 'Surau' ? 'Surau' : 'Masjid',
      registration_no: registrationNo.trim(),
      address: address.trim(),
      phone: phone.trim(),
      email: normEmail,
      logo_url: '',
      pengerusi_name: adminName.trim(),
      bendahari_name: '',
      pemeriksa_name: '',
      created_at: nowIso,
    };
    db.organizations.push(org);

    const userId = db.seq.users++;
    const user = {
      id: userId,
      organization_id: orgId,
      name: adminName.trim(),
      email: normEmail,
      password,
      role: 'admin',
      is_active: 1,
      created_at: nowIso,
    };
    db.users.push(user);

    seedOrgDefaultsInMemory(db, orgId);
    saveDB(db);
    return { token: makeToken(user), user: sanitizeUser(user), organization: org };
  }

  // Protected routes below
  const user = getAuthUser(db, token);
  const orgId = user.organization_id;

  if (pathname === '/api/auth/me' && method === 'GET') {
    const org = db.organizations.find((o) => o.id === orgId);
    return { user: sanitizeUser(user), organization: org };
  }

  if (pathname === '/api/auth/password' && method === 'PUT') {
    const { currentPassword, newPassword } = body || {};
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      throw new Error('Kata laluan baru mestilah sekurang-kurangnya 6 aksara.');
    }
    if (user.password !== currentPassword) {
      throw new Error('Kata laluan semasa tidak tepat.');
    }
    user.password = newPassword;
    saveDB(db);
    return { message: 'Kata laluan berjaya dikemaskini.' };
  }

  // --- ORGANIZATION ---
  if (pathname === '/api/organization' && method === 'GET') {
    return db.organizations.find((o) => o.id === orgId);
  }

  if (pathname === '/api/organization' && method === 'PUT') {
    requireRole(user, ['admin']);
    const org = db.organizations.find((o) => o.id === orgId);
    if (!body?.name?.trim()) throw new Error('Nama masjid/surau tidak boleh kosong.');
    org.name = body.name.trim();
    org.type = body.type === 'Surau' ? 'Surau' : 'Masjid';
    org.registration_no = String(body.registration_no || '').trim();
    org.address = String(body.address || '').trim();
    org.phone = String(body.phone || '').trim();
    org.email = String(body.email || '').trim();
    org.pengerusi_name = String(body.pengerusi_name || '').trim();
    org.bendahari_name = String(body.bendahari_name || '').trim();
    org.pemeriksa_name = String(body.pemeriksa_name || '').trim();
    saveDB(db);
    return org;
  }

  if (pathname === '/api/organization/logo' && method === 'POST') {
    requireRole(user, ['admin']);
    const file = body instanceof FormData ? body.get('logo') : null;
    if (!file) throw new Error('Sila pilih fail gambar logo.');
    if (file.size > 3 * 1024 * 1024) throw new Error('Saiz logo melebihi 3MB.');
    const dataUrl = await fileToDataUrl(file);
    const org = db.organizations.find((o) => o.id === orgId);
    org.logo_url = dataUrl;
    saveDB(db);
    return org;
  }

  if (pathname === '/api/organization/logo' && method === 'DELETE') {
    requireRole(user, ['admin']);
    const org = db.organizations.find((o) => o.id === orgId);
    org.logo_url = '';
    saveDB(db);
    return org;
  }

  // --- ORGANIZATION USERS ---
  if (pathname === '/api/organization/users' && method === 'GET') {
    requireRole(user, ['admin']);
    return db.users.filter((u) => u.organization_id === orgId).map(sanitizeUser);
  }

  if (pathname === '/api/organization/users' && method === 'POST') {
    requireRole(user, ['admin']);
    const { name, email, password, role } = body || {};
    if (!name?.trim() || !email?.trim() || !password) throw new Error('Sila lengkapkan nama, emel dan kata laluan AJK.');
    if (password.length < 6) throw new Error('Kata laluan mestilah sekurang-kurangnya 6 aksara.');
    if (!['admin', 'bendahari', 'pemeriksa'].includes(role)) throw new Error('Peranan tidak sah.');
    const normEmail = email.trim().toLowerCase();
    if (db.users.some((u) => u.email.toLowerCase() === normEmail)) throw new Error('Emel ini sudah digunakan oleh akaun lain.');
    const created = {
      id: db.seq.users++,
      organization_id: orgId,
      name: name.trim(),
      email: normEmail,
      password,
      role,
      is_active: 1,
      created_at: new Date().toISOString(),
    };
    db.users.push(created);
    saveDB(db);
    return sanitizeUser(created);
  }

  const userIdMatch = pathname.match(/^\/api\/organization\/users\/(\d+)$/);
  if (userIdMatch) {
    requireRole(user, ['admin']);
    const targetId = Number(userIdMatch[1]);
    const target = db.users.find((u) => u.id === targetId && u.organization_id === orgId);
    if (!target) throw new Error('Pengguna tidak dijumpai.');

    if (method === 'PUT') {
      const nextName = body?.name?.trim() || target.name;
      const nextRole = ['admin', 'bendahari', 'pemeriksa'].includes(body?.role) ? body.role : target.role;
      const nextActive = typeof body?.is_active === 'boolean' ? (body.is_active ? 1 : 0) : target.is_active;
      if (target.role === 'admin' && (nextRole !== 'admin' || nextActive === 0)) {
        const otherAdmins = db.users.filter((u) => u.organization_id === orgId && u.role === 'admin' && u.is_active && u.id !== targetId);
        if (otherAdmins.length === 0) throw new Error('Mesti ada sekurang-kurangnya seorang Admin yang aktif.');
      }
      if (body?.password) {
        if (body.password.length < 6) throw new Error('Kata laluan baru mestilah sekurang-kurangnya 6 aksara.');
        target.password = body.password;
      }
      target.name = nextName;
      target.role = nextRole;
      target.is_active = nextActive;
      saveDB(db);
      return sanitizeUser(target);
    }

    if (method === 'DELETE') {
      if (targetId === user.id) throw new Error('Anda tidak boleh memadam akaun anda sendiri.');
      db.users = db.users.filter((u) => u.id !== targetId);
      saveDB(db);
      return { message: 'Pengguna berjaya dipadam.' };
    }
  }

  // --- ACCOUNTS ---
  if (pathname === '/api/accounts' && method === 'GET') {
    const orgTx = db.transactions.filter((t) => t.organization_id === orgId);
    return db.accounts
      .filter((a) => a.organization_id === orgId)
      .map((a) => {
        const total_income = orgTx.filter((t) => t.type === 'income' && t.account_id === a.id).reduce((s, t) => s + t.amount, 0);
        const total_expense = orgTx.filter((t) => t.type === 'expense' && t.account_id === a.id).reduce((s, t) => s + t.amount, 0);
        const total_transfer_in = orgTx.filter((t) => t.type === 'transfer' && t.to_account_id === a.id).reduce((s, t) => s + t.amount, 0);
        const total_transfer_out = orgTx.filter((t) => t.type === 'transfer' && t.account_id === a.id).reduce((s, t) => s + t.amount, 0);
        const tx_count = orgTx.filter((t) => t.account_id === a.id || t.to_account_id === a.id).length;
        return {
          ...a,
          total_income,
          total_expense,
          total_transfer_in,
          total_transfer_out,
          tx_count,
          current_balance: Number((a.opening_balance + total_income - total_expense + total_transfer_in - total_transfer_out).toFixed(2)),
        };
      });
  }

  if (pathname === '/api/accounts' && method === 'POST') {
    requireRole(user, ['admin', 'bendahari']);
    if (!body?.name?.trim()) throw new Error('Nama tabung atau akaun wajib diisi.');
    const openBal = Number(body.opening_balance) || 0;
    const created = {
      id: db.seq.accounts++,
      organization_id: orgId,
      name: body.name.trim(),
      account_type: ['tunai', 'bank', 'tabung'].includes(body.account_type) ? body.account_type : 'tabung',
      account_no: String(body.account_no || '').trim(),
      opening_balance: openBal,
      description: String(body.description || '').trim(),
      is_active: 1,
      created_at: new Date().toISOString(),
    };
    db.accounts.push(created);
    saveDB(db);
    return { ...created, current_balance: openBal, tx_count: 0 };
  }

  const accMatch = pathname.match(/^\/api\/accounts\/(\d+)$/);
  if (accMatch) {
    requireRole(user, ['admin', 'bendahari']);
    const id = Number(accMatch[1]);
    const acc = db.accounts.find((a) => a.id === id && a.organization_id === orgId);
    if (!acc) throw new Error('Tabung/akaun tidak dijumpai.');
    if (method === 'PUT') {
      acc.name = body?.name?.trim() || acc.name;
      if (['tunai', 'bank', 'tabung'].includes(body?.account_type)) acc.account_type = body.account_type;
      if (body?.account_no !== undefined) acc.account_no = String(body.account_no).trim();
      if (body?.opening_balance !== undefined) acc.opening_balance = Number(body.opening_balance) || 0;
      if (body?.description !== undefined) acc.description = String(body.description).trim();
      if (typeof body?.is_active === 'boolean') acc.is_active = body.is_active ? 1 : 0;
      saveDB(db);
      return acc;
    }
    if (method === 'DELETE') {
      const used = db.transactions.some((t) => t.organization_id === orgId && (t.account_id === id || t.to_account_id === id));
      if (used) throw new Error('Tabung/akaun ini mempunyai rekod transaksi. Nyahaktifkannya jika tidak lagi digunakan.');
      db.accounts = db.accounts.filter((a) => a.id !== id);
      saveDB(db);
      return { message: 'Tabung/akaun berjaya dipadam.' };
    }
  }

  // --- CATEGORIES ---
  if (pathname === '/api/categories' && method === 'GET') {
    const typeQ = query.get('type');
    return db.categories
      .filter((c) => c.organization_id === orgId && (!typeQ || c.type === typeQ))
      .map((c) => ({
        ...c,
        tx_count: db.transactions.filter((t) => t.organization_id === orgId && t.category_id === c.id).length,
      }))
      .sort((a, b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name));
  }

  if (pathname === '/api/categories' && method === 'POST') {
    requireRole(user, ['admin', 'bendahari']);
    if (!body?.name?.trim() || !['income', 'expense'].includes(body?.type)) {
      throw new Error('Sila masukkan nama kategori dan jenis.');
    }
    const created = {
      id: db.seq.categories++,
      organization_id: orgId,
      name: body.name.trim(),
      type: body.type,
      color: body.color || '#059669',
      is_active: 1,
      created_at: new Date().toISOString(),
    };
    db.categories.push(created);
    saveDB(db);
    return { ...created, tx_count: 0 };
  }

  const catMatch = pathname.match(/^\/api\/categories\/(\d+)$/);
  if (catMatch) {
    requireRole(user, ['admin', 'bendahari']);
    const id = Number(catMatch[1]);
    const cat = db.categories.find((c) => c.id === id && c.organization_id === orgId);
    if (!cat) throw new Error('Kategori tidak dijumpai.');
    if (method === 'PUT') {
      cat.name = body?.name?.trim() || cat.name;
      if (body?.color) cat.color = body.color;
      if (typeof body?.is_active === 'boolean') cat.is_active = body.is_active ? 1 : 0;
      saveDB(db);
      return cat;
    }
    if (method === 'DELETE') {
      const used = db.transactions.some((t) => t.organization_id === orgId && t.category_id === id);
      if (used) throw new Error('Kategori ini telah digunakan dalam transaksi.');
      db.categories = db.categories.filter((c) => c.id !== id);
      saveDB(db);
      return { message: 'Kategori berjaya dipadam.' };
    }
  }

  // --- TRANSACTIONS ---
  if (pathname === '/api/transactions' && method === 'GET') {
    const startDate = query.get('startDate');
    const endDate = query.get('endDate');
    const typeF = query.get('type');
    const catId = query.get('categoryId') ? Number(query.get('categoryId')) : null;
    const accId = query.get('accountId') ? Number(query.get('accountId')) : null;
    const search = (query.get('search') || '').trim().toLowerCase();
    const limit = Number(query.get('limit')) || 500;

    return db.transactions
      .filter((t) => t.organization_id === orgId)
      .filter((t) => !startDate || t.transaction_date >= startDate)
      .filter((t) => !endDate || t.transaction_date <= endDate)
      .filter((t) => !typeF || t.type === typeF)
      .filter((t) => !catId || t.category_id === catId)
      .filter((t) => !accId || t.account_id === accId || t.to_account_id === accId)
      .map((t) => enrichTransaction(db, t))
      .filter((t) => {
        if (!search) return true;
        return [t.description, t.reference_no, t.payee_or_payer, t.category_name, t.account_name]
          .some((s) => String(s || '').toLowerCase().includes(search));
      })
      .sort((a, b) => b.transaction_date.localeCompare(a.transaction_date) || b.id - a.id)
      .slice(0, limit);
  }

  if (pathname === '/api/transactions' && method === 'POST') {
    requireRole(user, ['admin', 'bendahari']);
    const d = validateTx(db, orgId, body);
    const nowIso = new Date().toISOString();
    const created = {
      id: db.seq.transactions++,
      organization_id: orgId,
      ...d,
      created_by: user.id,
      created_at: nowIso,
      updated_at: nowIso,
    };
    db.transactions.push(created);
    saveDB(db);
    return enrichTransaction(db, created);
  }

  const txMatch = pathname.match(/^\/api\/transactions\/(\d+)$/);
  if (txMatch) {
    requireRole(user, ['admin', 'bendahari']);
    const id = Number(txMatch[1]);
    const tx = db.transactions.find((t) => t.id === id && t.organization_id === orgId);
    if (!tx) throw new Error('Rekod transaksi tidak dijumpai.');
    if (method === 'PUT') {
      const d = validateTx(db, orgId, body);
      Object.assign(tx, d, { updated_at: new Date().toISOString() });
      saveDB(db);
      return enrichTransaction(db, tx);
    }
    if (method === 'DELETE') {
      db.transactions = db.transactions.filter((t) => t.id !== id);
      saveDB(db);
      return { message: 'Transaksi berjaya dipadam.' };
    }
  }

  // --- REPORTS SUMMARY ---
  if (pathname === '/api/reports/summary' && method === 'GET') {
    const now = new Date();
    const defaultYear = now.getFullYear();
    const defaultMonth = String(now.getMonth() + 1).padStart(2, '0');
    const lastDay = new Date(defaultYear, now.getMonth() + 1, 0).getDate();

    const startDate = query.get('startDate') || `${defaultYear}-${defaultMonth}-01`;
    const endDate = query.get('endDate') || `${defaultYear}-${defaultMonth}-${String(lastDay).padStart(2, '0')}`;
    const accountId = query.get('accountId') ? Number(query.get('accountId')) : null;
    const chartYear = Number(query.get('year')) || Number(startDate.slice(0, 4)) || defaultYear;

    const orgAccounts = db.accounts.filter((a) => a.organization_id === orgId);
    const orgTx = db.transactions.filter((t) => t.organization_id === orgId);

    const accountSummary = orgAccounts.map((acc) => {
      let beforeIn = 0, beforeOut = 0, periodIncome = 0, periodExpense = 0, periodTrIn = 0, periodTrOut = 0;
      for (const t of orgTx) {
        if (t.transaction_date < startDate) {
          if ((t.type === 'income' && t.account_id === acc.id) || (t.type === 'transfer' && t.to_account_id === acc.id)) beforeIn += t.amount;
          if ((t.type === 'expense' && t.account_id === acc.id) || (t.type === 'transfer' && t.account_id === acc.id)) beforeOut += t.amount;
        } else if (t.transaction_date <= endDate) {
          if (t.type === 'income' && t.account_id === acc.id) periodIncome += t.amount;
          if (t.type === 'expense' && t.account_id === acc.id) periodExpense += t.amount;
          if (t.type === 'transfer' && t.to_account_id === acc.id) periodTrIn += t.amount;
          if (t.type === 'transfer' && t.account_id === acc.id) periodTrOut += t.amount;
        }
      }
      const openingPeriod = Number((acc.opening_balance + beforeIn - beforeOut).toFixed(2));
      const totalIn = Number((periodIncome + periodTrIn).toFixed(2));
      const totalOut = Number((periodExpense + periodTrOut).toFixed(2));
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
        period_transfer_in: Number(periodTrIn.toFixed(2)),
        period_transfer_out: Number(periodTrOut.toFixed(2)),
        period_in: totalIn,
        period_out: totalOut,
        closing_balance_period: closingPeriod,
      };
    });

    const relevantAccounts = accountId ? accountSummary.filter((a) => a.id === accountId) : accountSummary;
    const openingBalance = Number(relevantAccounts.reduce((s, a) => s + a.opening_balance_period, 0).toFixed(2));
    const closingBalance = Number(relevantAccounts.reduce((s, a) => s + a.closing_balance_period, 0).toFixed(2));

    const periodTxs = orgTx.filter((t) => {
      if (t.transaction_date < startDate || t.transaction_date > endDate) return false;
      if (accountId && t.account_id !== accountId && t.to_account_id !== accountId) return false;
      return true;
    });

    const groupByCat = (txType) => {
      const map = new Map();
      for (const t of periodTxs) {
        if (t.type !== txType) continue;
        if (accountId && t.account_id !== accountId) continue;
        const cat = db.categories.find((c) => c.id === t.category_id);
        if (!cat) continue;
        if (!map.has(cat.id)) {
          map.set(cat.id, { category_id: cat.id, name: cat.name, color: cat.color, count: 0, total: 0 });
        }
        const entry = map.get(cat.id);
        entry.count += 1;
        entry.total += t.amount;
      }
      const list = Array.from(map.values()).sort((a, b) => b.total - a.total);
      const grand = list.reduce((s, x) => s + x.total, 0);
      return {
        grand: Number(grand.toFixed(2)),
        rows: list.map((r) => ({
          ...r,
          total: Number(r.total.toFixed(2)),
          percentage: grand > 0 ? Number(((r.total / grand) * 100).toFixed(1)) : 0,
        })),
      };
    };

    const inc = groupByCat('income');
    const exp = groupByCat('expense');
    const totalIncome = inc.grand;
    const totalExpense = exp.grand;
    const netSurplus = Number((totalIncome - totalExpense).toFixed(2));

    const monthlyTrend = [];
    for (let i = 1; i <= 12; i++) {
      const mStr = `${chartYear}-${String(i).padStart(2, '0')}`;
      let mInc = 0, mExp = 0;
      for (const t of orgTx) {
        if (!t.transaction_date.startsWith(mStr)) continue;
        if (accountId && t.account_id !== accountId) continue;
        if (t.type === 'income') mInc += t.amount;
        if (t.type === 'expense') mExp += t.amount;
      }
      monthlyTrend.push({
        month: MALAY_MONTHS_SHORT[i - 1],
        monthNum: i,
        income: Number(mInc.toFixed(2)),
        expense: Number(mExp.toFixed(2)),
        net: Number((mInc - mExp).toFixed(2)),
      });
    }

    const enrichedTxs = periodTxs
      .map((t) => enrichTransaction(db, t))
      .sort((a, b) => b.transaction_date.localeCompare(a.transaction_date) || b.id - a.id);

    return {
      period: { startDate, endDate, chartYear, accountId },
      totals: {
        openingBalance,
        totalIncome,
        totalExpense,
        netSurplus,
        closingBalance,
        txCount: enrichedTxs.filter((t) => t.type !== 'transfer').length,
        incomeTxCount: inc.rows.reduce((s, r) => s + r.count, 0),
        expenseTxCount: exp.rows.reduce((s, r) => s + r.count, 0),
      },
      incomeByCategory: inc.rows,
      expenseByCategory: exp.rows,
      monthlyTrend,
      accountSummary: relevantAccounts,
      allAccountsSummary: accountSummary,
      transactions: enrichedTxs,
    };
  }

  throw new Error(`Laluan tidak disokong: ${method} ${pathname}`);
}

function validateTx(db, orgId, body) {
  const { type, account_id, to_account_id, category_id, amount, transaction_date, reference_no = '', payee_or_payer = '', description = '' } = body || {};
  if (!['income', 'expense', 'transfer'].includes(type)) throw new Error('Jenis transaksi tidak sah.');
  const numAmount = Number(amount);
  if (!Number.isFinite(numAmount) || numAmount <= 0) throw new Error('Jumlah wang mestilah lebih daripada RM 0.00.');
  if (!transaction_date || !/^\d{4}-\d{2}-\d{2}$/.test(transaction_date)) throw new Error('Sila masukkan tarikh transaksi yang sah.');
  const accId = Number(account_id);
  if (!db.accounts.some((a) => a.id === accId && a.organization_id === orgId)) throw new Error('Tabung atau akaun sumber tidak dijumpai.');

  let toAccId = null;
  let catId = null;
  if (type === 'transfer') {
    toAccId = Number(to_account_id);
    if (!toAccId || toAccId === accId) throw new Error('Sila pilih tabung/akaun destinasi yang berbeza untuk pindahan.');
    if (!db.accounts.some((a) => a.id === toAccId && a.organization_id === orgId)) throw new Error('Tabung/akaun destinasi tidak dijumpai.');
  } else {
    catId = Number(category_id);
    const cat = db.categories.find((c) => c.id === catId && c.organization_id === orgId);
    if (!cat || cat.type !== type) throw new Error('Sila pilih jenis/kategori yang sepadan dengan transaksi.');
  }
  return {
    type,
    account_id: accId,
    to_account_id: toAccId,
    category_id: catId,
    amount: Number(numAmount.toFixed(2)),
    transaction_date,
    reference_no: String(reference_no || '').trim(),
    payee_or_payer: String(payee_or_payer || '').trim(),
    description: String(description || '').trim(),
  };
}
