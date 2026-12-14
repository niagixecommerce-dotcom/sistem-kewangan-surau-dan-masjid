import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import { db } from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
const UPLOADS_DIR = path.resolve(process.env.UPLOADS_DIR || './uploads');
const LOGOS_DIR = path.join(UPLOADS_DIR, 'logos');
if (!fs.existsSync(LOGOS_DIR)) {
  fs.mkdirSync(LOGOS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, LOGOS_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '.png').toLowerCase();
    const safeExt = ['.png', '.jpg', '.jpeg', '.webp', '.svg'].includes(ext) ? ext : '.png';
    cb(null, `org-${req.user.organization_id}-${Date.now()}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 3 * 1024 * 1024 }, // 3MB
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/svg+xml'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Format fail tidak disokong. Sila muat naik fail PNG, JPG, WEBP atau SVG.'));
    }
  },
});

router.use(requireAuth);

router.get('/', (req, res) => {
  const organization = db.prepare('SELECT * FROM organizations WHERE id = ?').get(req.user.organization_id);
  return res.json(organization);
});

router.put('/', requireRole('admin'), (req, res) => {
  const {
    name,
    type,
    registration_no = '',
    address = '',
    phone = '',
    email = '',
    pengerusi_name = '',
    bendahari_name = '',
    pemeriksa_name = '',
  } = req.body || {};

  if (!name?.trim()) {
    return res.status(400).json({ error: 'Nama masjid/surau tidak boleh kosong.' });
  }
  const validType = type === 'Surau' ? 'Surau' : 'Masjid';

  db.prepare(`
    UPDATE organizations
    SET name = ?, type = ?, registration_no = ?, address = ?, phone = ?, email = ?,
        pengerusi_name = ?, bendahari_name = ?, pemeriksa_name = ?
    WHERE id = ?
  `).run(
    name.trim(),
    validType,
    registration_no.trim(),
    address.trim(),
    phone.trim(),
    email.trim(),
    pengerusi_name.trim(),
    bendahari_name.trim(),
    pemeriksa_name.trim(),
    req.user.organization_id
  );

  const updated = db.prepare('SELECT * FROM organizations WHERE id = ?').get(req.user.organization_id);
  return res.json(updated);
});

router.post('/logo', requireRole('admin'), (req, res) => {
  upload.single('logo')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Gagal memuat naik logo.' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Sila pilih fail gambar logo.' });
    }

    const current = db.prepare('SELECT logo_url FROM organizations WHERE id = ?').get(req.user.organization_id);
    if (current?.logo_url && current.logo_url.startsWith('/uploads/logos/')) {
      const oldFile = path.join(LOGOS_DIR, path.basename(current.logo_url));
      if (fs.existsSync(oldFile)) {
        try { fs.unlinkSync(oldFile); } catch {}
      }
    }

    const logoUrl = `/uploads/logos/${req.file.filename}`;
    db.prepare('UPDATE organizations SET logo_url = ? WHERE id = ?').run(logoUrl, req.user.organization_id);
    const updated = db.prepare('SELECT * FROM organizations WHERE id = ?').get(req.user.organization_id);
    return res.json(updated);
  });
});

router.delete('/logo', requireRole('admin'), (req, res) => {
  const current = db.prepare('SELECT logo_url FROM organizations WHERE id = ?').get(req.user.organization_id);
  if (current?.logo_url && current.logo_url.startsWith('/uploads/logos/')) {
    const oldFile = path.join(LOGOS_DIR, path.basename(current.logo_url));
    if (fs.existsSync(oldFile)) {
      try { fs.unlinkSync(oldFile); } catch {}
    }
  }
  db.prepare("UPDATE organizations SET logo_url = '' WHERE id = ?").run(req.user.organization_id);
  const updated = db.prepare('SELECT * FROM organizations WHERE id = ?').get(req.user.organization_id);
  return res.json(updated);
});

// --- AJK / Users Management ---

router.get('/users', requireRole('admin'), (req, res) => {
  const users = db.prepare(`
    SELECT id, name, email, role, is_active, created_at
    FROM users
    WHERE organization_id = ?
    ORDER BY created_at ASC
  `).all(req.user.organization_id);
  return res.json(users);
});

router.post('/users', requireRole('admin'), (req, res) => {
  const { name, email, password, role } = req.body || {};
  if (!name?.trim() || !email?.trim() || !password) {
    return res.status(400).json({ error: 'Sila lengkapkan nama, emel dan kata laluan AJK.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Kata laluan mestilah sekurang-kurangnya 6 aksara.' });
  }
  if (!['admin', 'bendahari', 'pemeriksa'].includes(role)) {
    return res.status(400).json({ error: 'Peranan tidak sah.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({ error: 'Emel ini sudah digunakan oleh akaun lain.' });
  }

  const hash = bcrypt.hashSync(password, 10);
  const resInsert = db.prepare(`
    INSERT INTO users (organization_id, name, email, password_hash, role)
    VALUES (?, ?, ?, ?, ?)
  `).run(req.user.organization_id, name.trim(), normalizedEmail, hash, role);

  const created = db.prepare('SELECT id, name, email, role, is_active, created_at FROM users WHERE id = ?').get(Number(resInsert.lastInsertRowid));
  return res.status(201).json(created);
});

router.put('/users/:id', requireRole('admin'), (req, res) => {
  const userId = Number(req.params.id);
  const target = db.prepare('SELECT * FROM users WHERE id = ? AND organization_id = ?').get(userId, req.user.organization_id);
  if (!target) {
    return res.status(404).json({ error: 'Pengguna tidak dijumpai.' });
  }

  const { name, role, is_active, password } = req.body || {};
  const nextName = name?.trim() || target.name;
  const nextRole = ['admin', 'bendahari', 'pemeriksa'].includes(role) ? role : target.role;
  const nextActive = typeof is_active === 'boolean' ? (is_active ? 1 : 0) : target.is_active;

  // Prevent demoting or deactivating the last active admin
  if (target.role === 'admin' && (nextRole !== 'admin' || nextActive === 0)) {
    const activeAdmins = db.prepare(`
      SELECT COUNT(*) AS c FROM users
      WHERE organization_id = ? AND role = 'admin' AND is_active = 1 AND id != ?
    `).get(req.user.organization_id, userId).c;
    if (activeAdmins === 0) {
      return res.status(400).json({ error: 'Mesti ada sekurang-kurangnya seorang Admin yang aktif.' });
    }
  }

  if (password && password.length > 0) {
    if (password.length < 6) {
      return res.status(400).json({ error: 'Kata laluan baru mestilah sekurang-kurangnya 6 aksara.' });
    }
    const hash = bcrypt.hashSync(password, 10);
    db.prepare('UPDATE users SET name = ?, role = ?, is_active = ?, password_hash = ? WHERE id = ?')
      .run(nextName, nextRole, nextActive, hash, userId);
  } else {
    db.prepare('UPDATE users SET name = ?, role = ?, is_active = ? WHERE id = ?')
      .run(nextName, nextRole, nextActive, userId);
  }

  const updated = db.prepare('SELECT id, name, email, role, is_active, created_at FROM users WHERE id = ?').get(userId);
  return res.json(updated);
});

router.delete('/users/:id', requireRole('admin'), (req, res) => {
  const userId = Number(req.params.id);
  if (userId === req.user.id) {
    return res.status(400).json({ error: 'Anda tidak boleh memadam akaun anda sendiri.' });
  }
  const target = db.prepare('SELECT * FROM users WHERE id = ? AND organization_id = ?').get(userId, req.user.organization_id);
  if (!target) {
    return res.status(404).json({ error: 'Pengguna tidak dijumpai.' });
  }
  if (target.role === 'admin') {
    const activeAdmins = db.prepare(`
      SELECT COUNT(*) AS c FROM users
      WHERE organization_id = ? AND role = 'admin' AND is_active = 1 AND id != ?
    `).get(req.user.organization_id, userId).c;
    if (activeAdmins === 0) {
      return res.status(400).json({ error: 'Tidak boleh padam satu-satunya Admin yang aktif.' });
    }
  }

  db.prepare('DELETE FROM users WHERE id = ?').run(userId);
  return res.json({ message: 'Pengguna berjaya dipadam.' });
});

export default router;
