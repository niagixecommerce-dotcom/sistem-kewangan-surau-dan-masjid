import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { db, seedOrganizationDefaults } from '../db.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = Router();

router.post('/register', (req, res) => {
  try {
    const {
      organizationName,
      organizationType = 'Masjid',
      registrationNo = '',
      address = '',
      phone = '',
      adminName,
      email,
      password,
    } = req.body || {};

    if (!organizationName?.trim() || !adminName?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ error: 'Sila lengkapkan nama masjid/surau, nama pentadbir, emel dan kata laluan.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Kata laluan mestilah sekurang-kurangnya 6 aksara.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
    if (existing) {
      return res.status(409).json({ error: 'Emel ini telah didaftarkan. Sila gunakan emel lain atau log masuk.' });
    }

    const validType = organizationType === 'Surau' ? 'Surau' : 'Masjid';
    const hash = bcrypt.hashSync(password, 10);

    db.exec('BEGIN');
    try {
      const orgRes = db.prepare(`
        INSERT INTO organizations (name, type, registration_no, address, phone, email, pengerusi_name)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        organizationName.trim(),
        validType,
        registrationNo.trim(),
        address.trim(),
        phone.trim(),
        normalizedEmail,
        adminName.trim()
      );
      const orgId = Number(orgRes.lastInsertRowid);

      const userRes = db.prepare(`
        INSERT INTO users (organization_id, name, email, password_hash, role)
        VALUES (?, ?, ?, ?, 'admin')
      `).run(orgId, adminName.trim(), normalizedEmail, hash);
      const userId = Number(userRes.lastInsertRowid);

      seedOrganizationDefaults(orgId);
      db.exec('COMMIT');

      const user = db.prepare('SELECT id, organization_id, name, email, role FROM users WHERE id = ?').get(userId);
      const organization = db.prepare('SELECT * FROM organizations WHERE id = ?').get(orgId);
      const token = signToken(user);

      return res.status(201).json({ token, user, organization });
    } catch (innerErr) {
      db.exec('ROLLBACK');
      throw innerErr;
    }
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Gagal mendaftar akaun. Sila cuba lagi.' });
  }
});

router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email?.trim() || !password) {
      return res.status(400).json({ error: 'Sila masukkan emel dan kata laluan.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(normalizedEmail);
    if (!userRow || !bcrypt.compareSync(password, userRow.password_hash)) {
      return res.status(401).json({ error: 'Emel atau kata laluan tidak tepat.' });
    }
    if (!userRow.is_active) {
      return res.status(403).json({ error: 'Akaun anda telah dinyahaktifkan. Sila hubungi Admin masjid/surau.' });
    }

    const organization = db.prepare('SELECT * FROM organizations WHERE id = ?').get(userRow.organization_id);
    const user = {
      id: userRow.id,
      organization_id: userRow.organization_id,
      name: userRow.name,
      email: userRow.email,
      role: userRow.role,
    };
    const token = signToken(user);

    return res.json({ token, user, organization });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Gagal log masuk.' });
  }
});

router.get('/me', requireAuth, (req, res) => {
  const organization = db.prepare('SELECT * FROM organizations WHERE id = ?').get(req.user.organization_id);
  return res.json({
    user: {
      id: req.user.id,
      organization_id: req.user.organization_id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    },
    organization,
  });
});

router.put('/password', requireAuth, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword || newPassword.length < 6) {
    return res.status(400).json({ error: 'Kata laluan baru mestilah sekurang-kurangnya 6 aksara.' });
  }
  const userRow = db.prepare('SELECT password_hash FROM users WHERE id = ?').get(req.user.id);
  if (!bcrypt.compareSync(currentPassword, userRow.password_hash)) {
    return res.status(400).json({ error: 'Kata laluan semasa tidak tepat.' });
  }
  const hash = bcrypt.hashSync(newPassword, 10);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, req.user.id);
  return res.json({ message: 'Kata laluan berjaya dikemaskini.' });
});

export default router;
