require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const express = require('express');
const mysql   = require('mysql2/promise');
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const crypto  = require('crypto');
const path    = require('path');
const multer  = require('multer');
const fs      = require('fs');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
const multerStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => cb(null, crypto.randomBytes(16).toString('hex') + path.extname(file.originalname)),
});
const upload = multer({ storage: multerStorage, limits: { fileSize: 20 * 1024 * 1024 } });

// ── DB ──────────────────────────────────────────────────────────────────────
const db = mysql.createPool({
  host:     process.env.DB_HOST || '127.0.0.1',
  port:     parseInt(process.env.DB_PORT) || 3306,
  user:     process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  typeCast(field, next) {
    if (field.type === 'TINY' && field.length === 1) return field.string() === '1';
    return next();
  },
});

function id() { return 'c' + crypto.randomBytes(16).toString('hex'); }

// ── DB HELPERS ───────────────────────────────────────────────────────────────
let _dbOk = null;
async function checkDb() {
  try { const c = await db.getConnection(); await c.ping(); c.release(); _dbOk = true; }
  catch { _dbOk = false; }
  return _dbOk;
}
function isDbDown(err) {
  return ['ECONNREFUSED','ENOTFOUND','PROTOCOL_CONNECTION_LOST','ETIMEDOUT'].includes(err.code) || err.errno === -4078;
}

const DEMO_USER = { id: 'demo-admin', name: 'System Admin', email: 'admin@crm.local', role: 'admin', userType: 'System Admin' };

// ── AUTH MIDDLEWARE ──────────────────────────────────────────────────────────
function auth(req, res, next) {
  const token = (req.headers.authorization || '').split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Admin only' });
  next();
}

// ── AUTH ROUTES ──────────────────────────────────────────────────────────────
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email and password required' });
  try {
    const [rows] = await db.execute(
      'SELECT * FROM users WHERE email = ? OR phone = ? OR username = ? LIMIT 1',
      [email.trim(), email.trim(), email.trim()]
    );
    const user = rows[0];
    if (!user || !user.isActive || !await bcrypt.compare(password, user.password)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name, userType: user.userType },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, userType: user.userType } });
  } catch (err) {
    if (isDbDown(err)) {
      // DB unreachable — allow demo login with default admin credentials
      if (email.trim() === 'admin@crm.local' && password === 'Admin@1234') {
        const token = jwt.sign(DEMO_USER, process.env.JWT_SECRET, { expiresIn: '8h' });
        return res.json({ token, user: DEMO_USER, demo: true });
      }
      return res.status(503).json({ error: 'Database unavailable. Try: admin@crm.local / Admin@1234' });
    }
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/auth/me', auth, async (req, res) => {
  if (req.user.id === 'demo-admin') return res.json({ ...DEMO_USER, isActive: true });
  try {
    const [rows] = await db.execute(
      'SELECT id, name, email, role, userType, isActive, createdAt FROM users WHERE id = ? LIMIT 1',
      [req.user.id]
    );
    rows[0] ? res.json(rows[0]) : res.status(404).json({ error: 'User not found' });
  } catch (err) {
    if (isDbDown(err)) return res.status(503).json({ error: 'Database unavailable' });
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/auth/change-password', auth, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 8) return res.status(400).json({ error: 'New password must be at least 8 characters' });
  try {
    const [rows] = await db.execute('SELECT password FROM users WHERE id = ? LIMIT 1', [req.user.id]);
    if (!rows[0]) return res.status(404).json({ error: 'User not found' });
    if (!await bcrypt.compare(currentPassword, rows[0].password)) return res.status(400).json({ error: 'Current password is incorrect' });
    await db.execute('UPDATE users SET password = ?, updatedAt = NOW() WHERE id = ?', [await bcrypt.hash(newPassword, 12), req.user.id]);
    res.json({ message: 'Password changed successfully' });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// ── USERS ────────────────────────────────────────────────────────────────────
app.get('/api/users', auth, adminOnly, async (_req, res) => {
  const [rows] = await db.execute(
    'SELECT id, name, email, username, phone, role, userType, isActive, createdAt FROM users ORDER BY createdAt ASC'
  );
  res.json(rows);
});

app.post('/api/users', auth, adminOnly, async (req, res) => {
  const { name, email, password, role, userType, username, phone } = req.body;
  try {
    const [[{ total }]] = await db.execute('SELECT COUNT(*) as total FROM users');
    if (total >= 11) return res.status(400).json({ error: 'User limit reached (max 11)' });
    const [ex] = await db.execute('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (ex.length) return res.status(400).json({ error: 'Email already in use' });
    const uid = id(), now = new Date();
    await db.execute(
      'INSERT INTO users (id, name, email, username, phone, password, role, userType, isActive, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)',
      [uid, name, email, username || null, phone || null, await bcrypt.hash(password, 12), role || 'user', userType || 'Sales', now, now]
    );
    const [rows] = await db.execute('SELECT id, name, email, username, phone, role, userType, isActive, createdAt FROM users WHERE id = ?', [uid]);
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'Username or phone already in use' });
    console.error(err); res.status(500).json({ error: 'Server error' });
  }
});

app.put('/api/users/:id', auth, adminOnly, async (req, res) => {
  const { name, role, userType, isActive, username, phone } = req.body;
  try {
    const [check] = await db.execute('SELECT id FROM users WHERE id = ? LIMIT 1', [req.params.id]);
    if (!check.length) return res.status(404).json({ error: 'User not found' });
    await db.execute(
      'UPDATE users SET name=?, role=?, userType=?, isActive=?, username=?, phone=?, updatedAt=NOW() WHERE id=?',
      [name, role, userType, isActive ? 1 : 0, username || null, phone || null, req.params.id]
    );
    const [rows] = await db.execute('SELECT id, name, email, username, phone, role, userType, isActive FROM users WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'Username or phone already in use' });
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/users/:id/reset-password', auth, adminOnly, async (req, res) => {
  const { newPassword } = req.body;
  try {
    const [check] = await db.execute('SELECT id FROM users WHERE id = ? LIMIT 1', [req.params.id]);
    if (!check.length) return res.status(404).json({ error: 'User not found' });
    await db.execute('UPDATE users SET password=?, updatedAt=NOW() WHERE id=?', [await bcrypt.hash(newPassword, 12), req.params.id]);
    res.json({ message: 'Password reset successfully' });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.delete('/api/users/:id', auth, adminOnly, async (req, res) => {
  if (req.params.id === req.user.id) return res.status(400).json({ error: 'Cannot delete your own account' });
  try {
    const [check] = await db.execute('SELECT id FROM users WHERE id = ? LIMIT 1', [req.params.id]);
    if (!check.length) return res.status(404).json({ error: 'User not found' });
    await db.execute('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'User deleted' });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// ── LEADS ────────────────────────────────────────────────────────────────────
const LEAD_SQL = `
  SELECT l.*, u1.id AS at_id, u1.name AS at_name, u1.email AS at_email, u2.id AS cb_id, u2.name AS cb_name
  FROM leads l
  LEFT JOIN users u1 ON l.assignedToId = u1.id
  LEFT JOIN users u2 ON l.createdById  = u2.id`;

function shapeLead(r) {
  return {
    id: r.id, firstName: r.firstName, lastName: r.lastName, email: r.email, phone: r.phone,
    company: r.company, jobTitle: r.jobTitle, status: r.status, source: r.source,
    notes: r.notes, rating: r.rating, assignedToId: r.assignedToId, createdById: r.createdById,
    createdAt: r.createdAt, updatedAt: r.updatedAt,
    assignedTo: r.at_id ? { id: r.at_id, name: r.at_name, email: r.at_email } : null,
    createdBy:  { id: r.cb_id, name: r.cb_name },
  };
}

app.get('/api/leads', auth, async (req, res) => {
  const { status, assignedToId, search, page = 1, limit = 25 } = req.query;
  const conditions = [], params = [];
  if (req.user.role !== 'admin') { conditions.push('l.assignedToId = ?'); params.push(req.user.id); }
  else if (assignedToId) { conditions.push('l.assignedToId = ?'); params.push(assignedToId); }
  if (status) { conditions.push('l.status = ?'); params.push(status); }
  if (search) {
    conditions.push('(l.firstName LIKE ? OR l.lastName LIKE ? OR l.company LIKE ? OR l.email LIKE ?)');
    const like = `%${search}%`; params.push(like, like, like, like);
  }
  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
  const skip = (Number(page) - 1) * Number(limit);
  try {
    const [rows] = await db.query(`${LEAD_SQL} ${where} ORDER BY l.createdAt DESC LIMIT ? OFFSET ?`, [...params, Number(limit), skip]);
    const [[{ total }]] = await db.query(`SELECT COUNT(*) as total FROM leads l ${where}`, params);
    res.json({ data: rows.map(shapeLead), total, page: Number(page), limit: Number(limit) });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/leads/stats', auth, async (req, res) => {
  const where = req.user.role === 'admin' ? '' : 'WHERE assignedToId = ?';
  const params = req.user.role === 'admin' ? [] : [req.user.id];
  const [rows] = await db.query(`SELECT status, COUNT(*) as _count FROM leads ${where} GROUP BY status`, params);
  res.json(rows);
});

app.get('/api/leads/:id', auth, async (req, res) => {
  try {
    const [rows] = await db.execute(`${LEAD_SQL} WHERE l.id = ? LIMIT 1`, [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Lead not found' });
    const lead = shapeLead(rows[0]);
    if (req.user.role !== 'admin' && lead.assignedToId !== req.user.id) return res.status(403).json({ error: 'Access denied' });
    const [opps] = await db.execute('SELECT id, name, stage, amount FROM opportunities WHERE leadId = ?', [lead.id]);
    res.json({ ...lead, opportunities: opps });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/leads', auth, async (req, res) => {
  const { firstName, lastName, email, phone, company, jobTitle, status, source, notes, rating, assignedToId } = req.body;
  const uid = id(), now = new Date();
  try {
    await db.execute(
      'INSERT INTO leads (id, firstName, lastName, email, phone, company, jobTitle, status, source, notes, rating, assignedToId, createdById, createdAt, updatedAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
      [uid, firstName, lastName, email||null, phone||null, company||null, jobTitle||null, status||'New', source||null, notes||null, rating||null, assignedToId||req.user.id, req.user.id, now, now]
    );
    const [rows] = await db.execute(`${LEAD_SQL} WHERE l.id = ? LIMIT 1`, [uid]);
    res.status(201).json(shapeLead(rows[0]));
  } catch (err) { console.error(err); if (isDbDown(err)) return res.status(503).json({ error: 'Database unavailable — records cannot be saved in demo mode.' }); res.status(500).json({ error: 'Server error' }); }
});

app.put('/api/leads/:id', auth, async (req, res) => {
  const { firstName, lastName, email, phone, company, jobTitle, status, source, notes, rating, assignedToId } = req.body;
  try {
    const [existing] = await db.execute('SELECT id, status, assignedToId FROM leads WHERE id = ? LIMIT 1', [req.params.id]);
    if (!existing[0]) return res.status(404).json({ error: 'Lead not found' });
    if (req.user.role !== 'admin' && existing[0].assignedToId !== req.user.id) return res.status(403).json({ error: 'Access denied' });
    await db.execute(
      'UPDATE leads SET firstName=?,lastName=?,email=?,phone=?,company=?,jobTitle=?,status=?,source=?,notes=?,rating=?,assignedToId=?,updatedAt=NOW() WHERE id=?',
      [firstName, lastName, email||null, phone||null, company||null, jobTitle||null, status, source||null, notes||null, rating||null, assignedToId||null, req.params.id]
    );
    const [rows] = await db.execute(`${LEAD_SQL} WHERE l.id = ? LIMIT 1`, [req.params.id]);
    const lead = shapeLead(rows[0]);
    let autoOpportunity = null;
    if (status === 'Converted' && existing[0].status !== 'Converted') {
      const oppId = id(), now = new Date();
      const oppName = `${lead.firstName} ${lead.lastName}${lead.company ? ` - ${lead.company}` : ''}`;
      await db.execute(
        "INSERT INTO opportunities (id, name, accountName, description, stage, leadId, assignedToId, createdById, createdAt, updatedAt) VALUES (?,?,?,?,'Prospecting',?,?,?,?,?)",
        [oppId, oppName, lead.company||null, lead.notes||null, lead.id, lead.assignedToId||null, req.user.id, now, now]
      );
      autoOpportunity = { id: oppId, name: oppName, stage: 'Prospecting' };
    }
    res.json({ ...lead, autoOpportunity });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

app.delete('/api/leads/:id', auth, async (req, res) => {
  try {
    const [check] = await db.execute('SELECT id FROM leads WHERE id = ? LIMIT 1', [req.params.id]);
    if (!check.length) return res.status(404).json({ error: 'Lead not found' });
    await db.execute('DELETE FROM leads WHERE id = ?', [req.params.id]);
    res.json({ message: 'Lead deleted' });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// ── OPPORTUNITIES ─────────────────────────────────────────────────────────────
const OPP_SQL = `
  SELECT o.*, u1.id AS at_id, u1.name AS at_name, u1.email AS at_email, u2.id AS cb_id, u2.name AS cb_name,
    l.id AS lead_id, l.firstName AS lead_firstName, l.lastName AS lead_lastName, l.company AS lead_company
  FROM opportunities o
  LEFT JOIN users u1 ON o.assignedToId = u1.id
  LEFT JOIN users u2 ON o.createdById  = u2.id
  LEFT JOIN leads  l  ON o.leadId       = l.id`;

function shapeOpp(r) {
  return {
    id: r.id, name: r.name, accountName: r.accountName, amount: r.amount, stage: r.stage,
    closeDate: r.closeDate, probability: r.probability, description: r.description, type: r.type,
    leadId: r.leadId, assignedToId: r.assignedToId, createdById: r.createdById,
    createdAt: r.createdAt, updatedAt: r.updatedAt,
    assignedTo: r.at_id ? { id: r.at_id, name: r.at_name, email: r.at_email } : null,
    createdBy:  { id: r.cb_id, name: r.cb_name },
    lead: r.lead_id ? { id: r.lead_id, firstName: r.lead_firstName, lastName: r.lead_lastName, company: r.lead_company } : null,
  };
}

app.get('/api/opportunities', auth, async (req, res) => {
  const { stage, assignedToId, search, page = 1, limit = 25 } = req.query;
  const conditions = [], params = [];
  if (req.user.role !== 'admin') { conditions.push('o.assignedToId = ?'); params.push(req.user.id); }
  else if (assignedToId) { conditions.push('o.assignedToId = ?'); params.push(assignedToId); }
  if (stage) { conditions.push('o.stage = ?'); params.push(stage); }
  if (search) {
    conditions.push('(o.name LIKE ? OR o.accountName LIKE ?)');
    const like = `%${search}%`; params.push(like, like);
  }
  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
  const skip = (Number(page) - 1) * Number(limit);
  try {
    const [rows] = await db.query(`${OPP_SQL} ${where} ORDER BY o.createdAt DESC LIMIT ? OFFSET ?`, [...params, Number(limit), skip]);
    const [[{ total }]] = await db.query(`SELECT COUNT(*) as total FROM opportunities o ${where}`, params);
    res.json({ data: rows.map(shapeOpp), total, page: Number(page), limit: Number(limit) });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/opportunities/stats', auth, async (req, res) => {
  const where = req.user.role === 'admin' ? '' : 'WHERE assignedToId = ?';
  const wa    = req.user.role === 'admin' ? '' : 'AND assignedToId = ?';
  const params = req.user.role === 'admin' ? [] : [req.user.id];
  const [byStage] = await db.query(`SELECT stage, COUNT(*) as _count, SUM(amount) as _sum_amount FROM opportunities ${where} GROUP BY stage`, params);
  const [[totRow]] = await db.query(`SELECT SUM(amount) as total FROM opportunities ${where}`, params);
  res.json({ byStage: byStage.map(r => ({ stage: r.stage, _count: r._count, _sum: { amount: r._sum_amount } })), totalPipelineValue: totRow.total || 0 });
});

app.get('/api/opportunities/:id', auth, async (req, res) => {
  try {
    const [rows] = await db.execute(`${OPP_SQL} WHERE o.id = ? LIMIT 1`, [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Opportunity not found' });
    const opp = shapeOpp(rows[0]);
    if (req.user.role !== 'admin' && opp.assignedToId !== req.user.id) return res.status(403).json({ error: 'Access denied' });
    res.json(opp);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/opportunities', auth, async (req, res) => {
  const { name, accountName, amount, stage, closeDate, probability, description, type, leadId, assignedToId } = req.body;
  const uid = id(), now = new Date();
  try {
    await db.execute(
      'INSERT INTO opportunities (id, name, accountName, amount, stage, closeDate, probability, description, type, leadId, assignedToId, createdById, createdAt, updatedAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
      [uid, name, accountName||null, amount!=null?Number(amount):null, stage||'Prospecting', closeDate?new Date(closeDate):null, probability!=null?Number(probability):null, description||null, type||null, leadId||null, assignedToId||req.user.id, req.user.id, now, now]
    );
    const [rows] = await db.execute(`${OPP_SQL} WHERE o.id = ? LIMIT 1`, [uid]);
    res.status(201).json(shapeOpp(rows[0]));
  } catch (err) { console.error(err); if (isDbDown(err)) return res.status(503).json({ error: 'Database unavailable — records cannot be saved in demo mode.' }); res.status(500).json({ error: 'Server error' }); }
});

app.put('/api/opportunities/:id', auth, async (req, res) => {
  const { name, accountName, amount, stage, closeDate, probability, description, type, leadId, assignedToId } = req.body;
  try {
    const [existing] = await db.execute('SELECT id, assignedToId FROM opportunities WHERE id = ? LIMIT 1', [req.params.id]);
    if (!existing[0]) return res.status(404).json({ error: 'Opportunity not found' });
    if (req.user.role !== 'admin' && existing[0].assignedToId !== req.user.id) return res.status(403).json({ error: 'Access denied' });
    await db.execute(
      'UPDATE opportunities SET name=?,accountName=?,amount=?,stage=?,closeDate=?,probability=?,description=?,type=?,leadId=?,assignedToId=?,updatedAt=NOW() WHERE id=?',
      [name, accountName||null, amount!=null?Number(amount):null, stage, closeDate?new Date(closeDate):null, probability!=null?Number(probability):null, description||null, type||null, leadId||null, assignedToId||null, req.params.id]
    );
    const [rows] = await db.execute(`${OPP_SQL} WHERE o.id = ? LIMIT 1`, [req.params.id]);
    res.json(shapeOpp(rows[0]));
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

app.delete('/api/opportunities/:id', auth, async (req, res) => {
  try {
    const [check] = await db.execute('SELECT id FROM opportunities WHERE id = ? LIMIT 1', [req.params.id]);
    if (!check.length) return res.status(404).json({ error: 'Opportunity not found' });
    await db.execute('DELETE FROM opportunities WHERE id = ?', [req.params.id]);
    res.json({ message: 'Opportunity deleted' });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// ── CASES ─────────────────────────────────────────────────────────────────────
const CASE_SQL = `
  SELECT c.*, u1.id AS at_id, u1.name AS at_name, u1.email AS at_email, u2.id AS cb_id, u2.name AS cb_name
  FROM \`cases\` c
  LEFT JOIN users u1 ON c.assignedToId = u1.id
  LEFT JOIN users u2 ON c.createdById  = u2.id`;

function shapeCase(r) {
  return {
    id: r.id, subject: r.subject, description: r.description, status: r.status, priority: r.priority,
    type: r.type, accountName: r.accountName, contactName: r.contactName, contactEmail: r.contactEmail,
    resolution: r.resolution, assignedToId: r.assignedToId, createdById: r.createdById,
    createdAt: r.createdAt, updatedAt: r.updatedAt,
    assignedTo: r.at_id ? { id: r.at_id, name: r.at_name, email: r.at_email } : null,
    createdBy:  { id: r.cb_id, name: r.cb_name },
  };
}

app.get('/api/cases', auth, async (req, res) => {
  const { status, priority, assignedToId, search, page = 1, limit = 25 } = req.query;
  const conditions = [], params = [];
  if (req.user.role !== 'admin') { conditions.push('c.assignedToId = ?'); params.push(req.user.id); }
  else if (assignedToId) { conditions.push('c.assignedToId = ?'); params.push(assignedToId); }
  if (status)   { conditions.push('c.status = ?');   params.push(status); }
  if (priority) { conditions.push('c.priority = ?'); params.push(priority); }
  if (search) {
    conditions.push('(c.subject LIKE ? OR c.accountName LIKE ? OR c.contactName LIKE ? OR c.contactEmail LIKE ?)');
    const like = `%${search}%`; params.push(like, like, like, like);
  }
  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
  const skip = (Number(page) - 1) * Number(limit);
  try {
    const [rows] = await db.query(`${CASE_SQL} ${where} ORDER BY c.createdAt DESC LIMIT ? OFFSET ?`, [...params, Number(limit), skip]);
    const [[{ total }]] = await db.query(`SELECT COUNT(*) as total FROM \`cases\` c ${where}`, params);
    res.json({ data: rows.map(shapeCase), total, page: Number(page), limit: Number(limit) });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/cases/stats', auth, async (req, res) => {
  const where = req.user.role === 'admin' ? '' : 'WHERE assignedToId = ?';
  const params = req.user.role === 'admin' ? [] : [req.user.id];
  const [byStatus]   = await db.query(`SELECT status,   COUNT(*) as _count FROM \`cases\` ${where} GROUP BY status`,   params);
  const [byPriority] = await db.query(`SELECT priority, COUNT(*) as _count FROM \`cases\` ${where} GROUP BY priority`, params);
  res.json({ byStatus, byPriority });
});

app.get('/api/cases/:id', auth, async (req, res) => {
  try {
    const [rows] = await db.execute(`${CASE_SQL} WHERE c.id = ? LIMIT 1`, [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Case not found' });
    const c = shapeCase(rows[0]);
    if (req.user.role !== 'admin' && c.assignedToId !== req.user.id) return res.status(403).json({ error: 'Access denied' });
    res.json(c);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/cases', auth, async (req, res) => {
  const { subject, description, status, priority, type, accountName, contactName, contactEmail, resolution, assignedToId } = req.body;
  const uid = id(), now = new Date();
  try {
    await db.execute(
      'INSERT INTO `cases` (id, subject, description, status, priority, type, accountName, contactName, contactEmail, resolution, assignedToId, createdById, createdAt, updatedAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
      [uid, subject, description||null, status||'Open', priority||'Medium', type||null, accountName||null, contactName||null, contactEmail||null, resolution||null, assignedToId||req.user.id, req.user.id, now, now]
    );
    const [rows] = await db.execute(`${CASE_SQL} WHERE c.id = ? LIMIT 1`, [uid]);
    res.status(201).json(shapeCase(rows[0]));
  } catch (err) { console.error(err); if (isDbDown(err)) return res.status(503).json({ error: 'Database unavailable — records cannot be saved in demo mode.' }); res.status(500).json({ error: 'Server error' }); }
});

app.put('/api/cases/:id', auth, async (req, res) => {
  const { subject, description, status, priority, type, accountName, contactName, contactEmail, resolution, assignedToId } = req.body;
  try {
    const [existing] = await db.execute('SELECT id, assignedToId FROM `cases` WHERE id = ? LIMIT 1', [req.params.id]);
    if (!existing[0]) return res.status(404).json({ error: 'Case not found' });
    if (req.user.role !== 'admin' && existing[0].assignedToId !== req.user.id) return res.status(403).json({ error: 'Access denied' });
    await db.execute(
      'UPDATE `cases` SET subject=?,description=?,status=?,priority=?,type=?,accountName=?,contactName=?,contactEmail=?,resolution=?,assignedToId=?,updatedAt=NOW() WHERE id=?',
      [subject, description||null, status, priority, type||null, accountName||null, contactName||null, contactEmail||null, resolution||null, assignedToId||null, req.params.id]
    );
    const [rows] = await db.execute(`${CASE_SQL} WHERE c.id = ? LIMIT 1`, [req.params.id]);
    res.json(shapeCase(rows[0]));
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.delete('/api/cases/:id', auth, async (req, res) => {
  try {
    const [check] = await db.execute('SELECT id FROM `cases` WHERE id = ? LIMIT 1', [req.params.id]);
    if (!check.length) return res.status(404).json({ error: 'Case not found' });
    await db.execute('DELETE FROM `cases` WHERE id = ?', [req.params.id]);
    res.json({ message: 'Case deleted' });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// ── ACCOUNTS ──────────────────────────────────────────────────────────────────
app.get('/api/accounts', auth, async (req, res) => {
  const { search, type, page = 1, limit = 25 } = req.query;
  const conditions = [], params = [];
  if (type) { conditions.push('a.type = ?'); params.push(type); }
  if (search) {
    conditions.push('(a.name LIKE ? OR a.industry LIKE ? OR a.billingCity LIKE ?)');
    const like = `%${search}%`; params.push(like, like, like);
  }
  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
  const skip = (Number(page) - 1) * Number(limit);
  try {
    const [rows] = await db.query(
      `SELECT a.*, u.id AS cb_id, u.name AS cb_name, (SELECT COUNT(*) FROM contacts c WHERE c.accountId = a.id) AS contactCount
       FROM accounts a LEFT JOIN users u ON a.createdById = u.id ${where} ORDER BY a.createdAt DESC LIMIT ? OFFSET ?`,
      [...params, Number(limit), skip]
    );
    const [[{ total }]] = await db.query(`SELECT COUNT(*) as total FROM accounts a ${where}`, params);
    res.json({ data: rows.map(r => ({ ...r, createdBy: { id: r.cb_id, name: r.cb_name }, _count: { contacts: r.contactCount } })), total, page: Number(page), limit: Number(limit) });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/accounts/:id', auth, async (req, res) => {
  try {
    const [rows] = await db.execute(
      'SELECT a.*, u.id AS cb_id, u.name AS cb_name FROM accounts a LEFT JOIN users u ON a.createdById = u.id WHERE a.id = ? LIMIT 1',
      [req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ error: 'Account not found' });
    const [contacts] = await db.execute('SELECT * FROM contacts WHERE accountId = ? ORDER BY createdAt DESC', [req.params.id]);
    const r = rows[0];
    res.json({ ...r, createdBy: { id: r.cb_id, name: r.cb_name }, contacts });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/accounts', auth, async (req, res) => {
  const { name, type, industry, website, phone, billingCity, billingState, billingCountry, annualRevenue, employees, description } = req.body;
  const uid = id(), now = new Date();
  try {
    await db.execute(
      'INSERT INTO accounts (id, name, type, industry, website, phone, billingCity, billingState, billingCountry, annualRevenue, employees, description, createdById, createdAt, updatedAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)',
      [uid, name, type||null, industry||null, website||null, phone||null, billingCity||null, billingState||null, billingCountry||null, annualRevenue?Number(annualRevenue):null, employees?Number(employees):null, description||null, req.user.id, now, now]
    );
    const [rows] = await db.execute(
      'SELECT a.*, u.id AS cb_id, u.name AS cb_name, (SELECT COUNT(*) FROM contacts c WHERE c.accountId = a.id) AS contactCount FROM accounts a LEFT JOIN users u ON a.createdById = u.id WHERE a.id = ?',
      [uid]
    );
    const r = rows[0];
    res.status(201).json({ ...r, createdBy: { id: r.cb_id, name: r.cb_name }, _count: { contacts: r.contactCount } });
  } catch (err) { console.error(err); if (isDbDown(err)) return res.status(503).json({ error: 'Database unavailable — records cannot be saved in demo mode.' }); res.status(500).json({ error: 'Server error' }); }
});

app.put('/api/accounts/:id', auth, async (req, res) => {
  const { name, type, industry, website, phone, billingCity, billingState, billingCountry, annualRevenue, employees, description } = req.body;
  try {
    const [check] = await db.execute('SELECT id FROM accounts WHERE id = ? LIMIT 1', [req.params.id]);
    if (!check.length) return res.status(404).json({ error: 'Account not found' });
    await db.execute(
      'UPDATE accounts SET name=?,type=?,industry=?,website=?,phone=?,billingCity=?,billingState=?,billingCountry=?,annualRevenue=?,employees=?,description=?,updatedAt=NOW() WHERE id=?',
      [name, type||null, industry||null, website||null, phone||null, billingCity||null, billingState||null, billingCountry||null, annualRevenue?Number(annualRevenue):null, employees?Number(employees):null, description||null, req.params.id]
    );
    const [rows] = await db.execute(
      'SELECT a.*, u.id AS cb_id, u.name AS cb_name, (SELECT COUNT(*) FROM contacts c WHERE c.accountId = a.id) AS contactCount FROM accounts a LEFT JOIN users u ON a.createdById = u.id WHERE a.id = ?',
      [req.params.id]
    );
    const r = rows[0];
    res.json({ ...r, createdBy: { id: r.cb_id, name: r.cb_name }, _count: { contacts: r.contactCount } });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

app.delete('/api/accounts/:id', auth, async (req, res) => {
  try {
    const [check] = await db.execute('SELECT id FROM accounts WHERE id = ? LIMIT 1', [req.params.id]);
    if (!check.length) return res.status(404).json({ error: 'Account not found' });
    await db.execute('DELETE FROM accounts WHERE id = ?', [req.params.id]);
    res.json({ message: 'Account deleted' });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// ── CONTACTS ──────────────────────────────────────────────────────────────────
const CONTACT_SQL = `
  SELECT ct.*, a.id AS acct_id, a.name AS acct_name, u.id AS cb_id, u.name AS cb_name
  FROM contacts ct
  LEFT JOIN accounts a ON ct.accountId   = a.id
  LEFT JOIN users   u  ON ct.createdById = u.id`;

function shapeContact(r) {
  return {
    id: r.id, firstName: r.firstName, lastName: r.lastName, email: r.email, phone: r.phone,
    jobTitle: r.jobTitle, department: r.department, leadSource: r.leadSource,
    accountId: r.accountId, createdById: r.createdById, createdAt: r.createdAt, updatedAt: r.updatedAt,
    account:   r.acct_id ? { id: r.acct_id, name: r.acct_name } : null,
    createdBy: { id: r.cb_id, name: r.cb_name },
  };
}

app.get('/api/contacts', auth, async (req, res) => {
  const { search, accountId, page = 1, limit = 25 } = req.query;
  const conditions = [], params = [];
  if (accountId) { conditions.push('ct.accountId = ?'); params.push(accountId); }
  if (search) {
    conditions.push('(ct.firstName LIKE ? OR ct.lastName LIKE ? OR ct.email LIKE ? OR ct.jobTitle LIKE ?)');
    const like = `%${search}%`; params.push(like, like, like, like);
  }
  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
  const skip = (Number(page) - 1) * Number(limit);
  try {
    const [rows] = await db.query(`${CONTACT_SQL} ${where} ORDER BY ct.createdAt DESC LIMIT ? OFFSET ?`, [...params, Number(limit), skip]);
    const [[{ total }]] = await db.query(`SELECT COUNT(*) as total FROM contacts ct ${where}`, params);
    res.json({ data: rows.map(shapeContact), total, page: Number(page), limit: Number(limit) });
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/contacts/:id', auth, async (req, res) => {
  const [rows] = await db.execute(`${CONTACT_SQL} WHERE ct.id = ? LIMIT 1`, [req.params.id]);
  rows[0] ? res.json(shapeContact(rows[0])) : res.status(404).json({ error: 'Contact not found' });
});

app.post('/api/contacts', auth, async (req, res) => {
  const { firstName, lastName, email, phone, jobTitle, department, leadSource, accountId } = req.body;
  const uid = id(), now = new Date();
  try {
    await db.execute(
      'INSERT INTO contacts (id, firstName, lastName, email, phone, jobTitle, department, leadSource, accountId, createdById, createdAt, updatedAt) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)',
      [uid, firstName, lastName, email||null, phone||null, jobTitle||null, department||null, leadSource||null, accountId||null, req.user.id, now, now]
    );
    const [rows] = await db.execute(`${CONTACT_SQL} WHERE ct.id = ? LIMIT 1`, [uid]);
    res.status(201).json(shapeContact(rows[0]));
  } catch (err) { console.error(err); if (isDbDown(err)) return res.status(503).json({ error: 'Database unavailable — records cannot be saved in demo mode.' }); res.status(500).json({ error: 'Server error' }); }
});

app.put('/api/contacts/:id', auth, async (req, res) => {
  const { firstName, lastName, email, phone, jobTitle, department, leadSource, accountId } = req.body;
  try {
    const [check] = await db.execute('SELECT id FROM contacts WHERE id = ? LIMIT 1', [req.params.id]);
    if (!check.length) return res.status(404).json({ error: 'Contact not found' });
    await db.execute(
      'UPDATE contacts SET firstName=?,lastName=?,email=?,phone=?,jobTitle=?,department=?,leadSource=?,accountId=?,updatedAt=NOW() WHERE id=?',
      [firstName, lastName, email||null, phone||null, jobTitle||null, department||null, leadSource||null, accountId||null, req.params.id]
    );
    const [rows] = await db.execute(`${CONTACT_SQL} WHERE ct.id = ? LIMIT 1`, [req.params.id]);
    res.json(shapeContact(rows[0]));
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.delete('/api/contacts/:id', auth, async (req, res) => {
  try {
    const [check] = await db.execute('SELECT id FROM contacts WHERE id = ? LIMIT 1', [req.params.id]);
    if (!check.length) return res.status(404).json({ error: 'Contact not found' });
    await db.execute('DELETE FROM contacts WHERE id = ?', [req.params.id]);
    res.json({ message: 'Contact deleted' });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// ── DOCUMENTS ─────────────────────────────────────────────────────────────────
app.get('/api/documents', auth, async (req, res) => {
  const { search } = req.query;
  const conditions = [], params = [];
  if (req.user.role !== 'admin') { conditions.push('d.uploadedById = ?'); params.push(req.user.id); }
  if (search) {
    conditions.push('(d.name LIKE ? OR d.originalName LIKE ?)');
    const like = `%${search}%`; params.push(like, like);
  }
  const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';
  try {
    const [rows] = await db.query(
      `SELECT d.*, u.name AS uploaderName FROM documents d LEFT JOIN users u ON d.uploadedById = u.id ${where} ORDER BY d.createdAt DESC`,
      params
    );
    res.json(rows);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

app.post('/api/documents', auth, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const { name } = req.body;
  const uid = id(), now = new Date();
  try {
    await db.execute(
      'INSERT INTO documents (id, name, originalName, mimeType, size, storedName, uploadedById, createdAt, updatedAt) VALUES (?,?,?,?,?,?,?,?,?)',
      [uid, name || req.file.originalname, req.file.originalname, req.file.mimetype, req.file.size, req.file.filename, req.user.id, now, now]
    );
    const [rows] = await db.execute(
      'SELECT d.*, u.name AS uploaderName FROM documents d LEFT JOIN users u ON d.uploadedById = u.id WHERE d.id = ?', [uid]
    );
    res.status(201).json(rows[0]);
  } catch (err) { console.error(err); res.status(500).json({ error: 'Server error' }); }
});

app.get('/api/documents/:id/file', auth, async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM documents WHERE id = ? LIMIT 1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Document not found' });
    const doc = rows[0];
    if (req.user.role !== 'admin' && doc.uploadedById !== req.user.id) return res.status(403).json({ error: 'Access denied' });
    const filePath = path.join(UPLOAD_DIR, doc.storedName);
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File not found on disk' });
    res.download(filePath, doc.originalName);
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

app.delete('/api/documents/:id', auth, async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM documents WHERE id = ? LIMIT 1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ error: 'Document not found' });
    const doc = rows[0];
    if (req.user.role !== 'admin' && doc.uploadedById !== req.user.id) return res.status(403).json({ error: 'Access denied' });
    const filePath = path.join(UPLOAD_DIR, doc.storedName);
    try { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); } catch (_) {}
    await db.execute('DELETE FROM documents WHERE id = ?', [req.params.id]);
    res.json({ message: 'Document deleted' });
  } catch (err) { res.status(500).json({ error: 'Server error' }); }
});

// ── REPORTS ───────────────────────────────────────────────────────────────────
app.get('/api/reports/overview', auth, async (req, res) => {
  const isAdmin = req.user.role === 'admin';
  const uid = req.user.id;
  const mk = (...extra) => {
    const c = [...(isAdmin ? [] : ['assignedToId = ?']), ...extra].filter(Boolean);
    return c.length ? 'WHERE ' + c.join(' AND ') : '';
  };
  const p = isAdmin ? [] : [uid];
  try {
    const [
      [tlR],[clR],[woR],[wlR],[toR],[pipeR],[ocR],[ccR],
      [mlR],[mrR],[mcR],[bsrcR],[bstgR],[bpriR],
    ] = await Promise.all([
      db.query(`SELECT COUNT(*) n FROM leads ${mk()}`, p),
      db.query(`SELECT COUNT(*) n FROM leads ${mk("status='Converted'")}`, p),
      db.query(`SELECT COUNT(*) n, COALESCE(SUM(amount),0) rev FROM opportunities ${mk("stage='Closed Won'")}`, p),
      db.query(`SELECT COUNT(*) n FROM opportunities ${mk("stage='Closed Lost'")}`, p),
      db.query(`SELECT COUNT(*) n FROM opportunities ${mk()}`, p),
      db.query(`SELECT COALESCE(SUM(amount),0) total FROM opportunities ${mk("stage NOT IN ('Closed Won','Closed Lost')")}`, p),
      db.query(`SELECT COUNT(*) n FROM \`cases\` ${mk("status='Open'")}`, p),
      db.query(`SELECT COUNT(*) n FROM \`cases\` ${mk("status IN ('Resolved','Closed')")}`, p),
      db.query(`SELECT DATE_FORMAT(createdAt,'%Y-%m') m, COUNT(*) n FROM leads ${mk('createdAt >= DATE_SUB(NOW(), INTERVAL 12 MONTH)')} GROUP BY m ORDER BY m`, p),
      db.query(`SELECT DATE_FORMAT(createdAt,'%Y-%m') m, COALESCE(SUM(amount),0) rev FROM opportunities ${mk("stage='Closed Won'", 'createdAt >= DATE_SUB(NOW(), INTERVAL 12 MONTH)')} GROUP BY m ORDER BY m`, p),
      db.query(`SELECT DATE_FORMAT(createdAt,'%Y-%m') m, COUNT(*) n FROM \`cases\` ${mk('createdAt >= DATE_SUB(NOW(), INTERVAL 12 MONTH)')} GROUP BY m ORDER BY m`, p),
      db.query(`SELECT COALESCE(source,'Unknown') src, COUNT(*) n FROM leads ${mk()} GROUP BY src ORDER BY n DESC LIMIT 8`, p),
      db.query(`SELECT stage, COUNT(*) n, COALESCE(SUM(amount),0) rev FROM opportunities ${mk()} GROUP BY stage`, p),
      db.query(`SELECT priority, COUNT(*) n FROM \`cases\` ${mk()} GROUP BY priority`, p),
    ]);
    const tl = tlR[0].n, cl = clR[0].n, wonN = woR[0].n, wonRev = woR[0].rev;
    const lostN = wlR[0].n, totalOpps = toR[0].n, pipe = pipeR[0].total;
    const openC = ocR[0].n, closedC = ccR[0].n;
    res.json({
      kpis: {
        totalLeads: tl, convertedLeads: cl, conversionRate: tl ? Math.round(cl/tl*100) : 0,
        totalOpportunities: totalOpps, wonOpportunities: wonN, lostOpportunities: lostN,
        winRate: totalOpps ? Math.round(wonN/totalOpps*100) : 0,
        totalRevenue: wonRev, pipelineValue: pipe,
        openCases: openC, closedCases: closedC,
        caseResolutionRate: (openC+closedC) ? Math.round(closedC/(openC+closedC)*100) : 0,
      },
      trends: { monthlyLeads: mlR, monthlyRevenue: mrR, monthlyCases: mcR },
      breakdown: {
        bySource: bsrcR.map(r => ({ name: r.src, value: r.n })),
        byStage:  bstgR.map(r => ({ stage: r.stage, count: r.n, revenue: r.rev })),
        byPriority: bpriR.map(r => ({ priority: r.priority, count: r.n })),
      },
    });
  } catch (err) {
    if (isDbDown(err)) return res.json({ kpis:{}, trends:{ monthlyLeads:[], monthlyRevenue:[], monthlyCases:[] }, breakdown:{ bySource:[], byStage:[], byPriority:[] } });
    console.error(err); res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/reports/service', auth, async (req, res) => {
  const isAdmin = req.user.role === 'admin';
  const uid = req.user.id;
  const mk = (...extra) => {
    const c = [...(isAdmin ? [] : ['assignedToId = ?']), ...extra].filter(Boolean);
    return c.length ? 'WHERE ' + c.join(' AND ') : '';
  };
  const p = isAdmin ? [] : [uid];
  try {
    const [[byStatusR],[byPriorityR],[monthlyR],[avgResR]] = await Promise.all([
      db.query(`SELECT status, COUNT(*) n FROM \`cases\` ${mk()} GROUP BY status`, p),
      db.query(`SELECT priority, COUNT(*) n FROM \`cases\` ${mk()} GROUP BY priority`, p),
      db.query(`SELECT DATE_FORMAT(createdAt,'%Y-%m') m, COUNT(*) n FROM \`cases\` ${mk('createdAt >= DATE_SUB(NOW(), INTERVAL 12 MONTH)')} GROUP BY m ORDER BY m`, p),
      db.query(`SELECT priority, ROUND(AVG(TIMESTAMPDIFF(HOUR,createdAt,updatedAt)),1) avg_h FROM \`cases\` ${mk("status IN ('Resolved','Closed')")} GROUP BY priority`, p),
    ]);
    let agentData = [];
    if (isAdmin) {
      const [ar] = await db.query(
        `SELECT u.name, u.userType, COUNT(c.id) total, SUM(c.status IN ('Resolved','Closed')) closed_n, SUM(c.priority='High') high_n
         FROM users u LEFT JOIN \`cases\` c ON c.assignedToId = u.id
         WHERE u.isActive=1 GROUP BY u.id, u.name, u.userType ORDER BY total DESC LIMIT 10`
      );
      agentData = ar;
    }
    res.json({ byStatus: byStatusR, byPriority: byPriorityR, monthly: monthlyR, avgRes: avgResR, byAgent: agentData });
  } catch (err) {
    if (isDbDown(err)) return res.json({ byStatus:[], byPriority:[], monthly:[], avgRes:[], byAgent:[] });
    console.error(err); res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/reports/financial', auth, adminOnly, async (req, res) => {
  try {
    const [[totR],[pipeR],[agentR],[monthlyR],[stageR]] = await Promise.all([
      db.query(`SELECT COALESCE(SUM(amount),0) total FROM opportunities WHERE stage='Closed Won'`),
      db.query(`SELECT COALESCE(SUM(amount),0) pipe FROM opportunities WHERE stage NOT IN ('Closed Won','Closed Lost')`),
      db.query(`SELECT COUNT(*) n FROM users WHERE isActive=1`),
      db.query(`SELECT DATE_FORMAT(createdAt,'%Y-%m') m, COALESCE(SUM(amount),0) rev FROM opportunities WHERE stage='Closed Won' AND createdAt >= DATE_SUB(NOW(), INTERVAL 12 MONTH) GROUP BY m ORDER BY m`),
      db.query(`SELECT stage, COALESCE(SUM(amount),0) rev, COUNT(*) n FROM opportunities GROUP BY stage`),
    ]);
    const totalRev = totR[0].total;
    const monthly = monthlyR.map(r => ({ month: r.m, revenue: r.rev, cost: Math.round(r.rev*0.62), profit: Math.round(r.rev*0.38) }));
    res.json({
      summary: {
        grossRevenue: totalRev, totalCost: Math.round(totalRev*0.62),
        grossProfit: Math.round(totalRev*0.38), profitMargin: 38,
        pipelineValue: pipeR[0].pipe, agentCount: agentR[0].n,
        estimatedAgentCost: agentR[0].n * 180000,
      },
      monthly,
      byStage: stageR.map(r => ({ stage: r.stage, revenue: r.rev, count: r.n })),
    });
  } catch (err) {
    if (isDbDown(err)) return res.json({ summary:{}, monthly:[], byStage:[] });
    console.error(err); res.status(500).json({ error: 'Server error' });
  }
});

// ── DASHBOARD ─────────────────────────────────────────────────────────────────
app.get('/api/dashboard', auth, async (req, res) => {
  const w  = req.user.role === 'admin' ? '' : 'WHERE assignedToId = ?';
  const wa = req.user.role === 'admin' ? '' : 'AND assignedToId = ?';
  const p  = req.user.role === 'admin' ? [] : [req.user.id];
  try {
    const [[tl], [to], [tc], [oc], [wo], [pipe]] = await Promise.all([
      db.query(`SELECT COUNT(*) as n FROM leads ${w}`, p),
      db.query(`SELECT COUNT(*) as n FROM opportunities ${w}`, p),
      db.query(`SELECT COUNT(*) as n FROM \`cases\` ${w}`, p),
      db.query(`SELECT COUNT(*) as n FROM \`cases\` WHERE status='Open' ${wa}`, p),
      db.query(`SELECT COUNT(*) as n FROM opportunities WHERE stage='Closed Won' ${wa}`, p),
      db.query(`SELECT SUM(amount) as total FROM opportunities WHERE stage NOT IN ('Closed Won','Closed Lost') ${wa}`, p),
    ]);
    res.json({
      totalLeads: tl[0].n, totalOpportunities: to[0].n, totalCases: tc[0].n,
      openCases: oc[0].n, wonOpportunities: wo[0].n, activePipelineValue: pipe[0].total || 0,
    });
  } catch (err) {
    if (isDbDown(err)) return res.json({ totalLeads:0,totalOpportunities:0,totalCases:0,openCases:0,wonOpportunities:0,activePipelineValue:0 });
    console.error(err); res.status(500).json({ error: 'Server error' });
  }
});

// ── SETTINGS ──────────────────────────────────────────────────────────────────
const ALL_VALUES = {
  lead:        { all: ['New','Contacted','Qualified','Unqualified','Converted'] },
  opportunity: { all: ['Prospecting','Qualification','Proposal','Negotiation','Closed Won','Closed Lost'] },
  case:        { all: ['Open','In Progress','Resolved','Closed'] },
};
const DEFAULTS = {
  lead:        { steps: ['New','Contacted','Qualified'], terminal: ['Unqualified','Converted'] },
  opportunity: { steps: ['Prospecting','Qualification','Proposal','Negotiation'], terminal: ['Closed Won','Closed Lost'] },
  case:        { steps: ['Open','In Progress','Resolved'], terminal: ['Closed'] },
};

app.get('/api/settings/path-config/:object', auth, async (req, res) => {
  const obj = req.params.object?.toLowerCase();
  if (!ALL_VALUES[obj]) return res.status(400).json({ error: 'Invalid object' });
  const [rows] = await db.execute('SELECT value FROM settings WHERE `key` = ? LIMIT 1', [`path_config_${obj}`]);
  const config = rows[0] ? JSON.parse(rows[0].value) : DEFAULTS[obj];
  res.json({ ...config, all: ALL_VALUES[obj].all });
});

app.put('/api/settings/path-config/:object', auth, adminOnly, async (req, res) => {
  const obj = req.params.object?.toLowerCase();
  if (!ALL_VALUES[obj]) return res.status(400).json({ error: 'Invalid object' });
  const { steps, terminal } = req.body;
  const key = `path_config_${obj}`, val = JSON.stringify({ steps, terminal });
  await db.execute('INSERT INTO settings (`key`, value, updatedAt) VALUES (?,?,NOW()) ON DUPLICATE KEY UPDATE value=?,updatedAt=NOW()', [key, val, val]);
  res.json({ steps, terminal, all: ALL_VALUES[obj].all });
});

app.get('/api/settings/user-performance', auth, adminOnly, async (_req, res) => {
  try {
    const [users] = await db.execute('SELECT id, name, role, userType FROM users WHERE isActive = 1');
    if (!users.length) return res.json([]);
    const ids = users.map(u => u.id);
    const ph  = ids.map(() => '?').join(',');
    const [lc, cc, oc, wo, cas, clos] = await Promise.all([
      db.query(`SELECT assignedToId, COUNT(*) as _count FROM leads WHERE assignedToId IN (${ph}) GROUP BY assignedToId`, ids),
      db.query(`SELECT assignedToId, COUNT(*) as _count FROM leads WHERE assignedToId IN (${ph}) AND status='Converted' GROUP BY assignedToId`, ids),
      db.query(`SELECT assignedToId, COUNT(*) as _count FROM opportunities WHERE assignedToId IN (${ph}) GROUP BY assignedToId`, ids),
      db.query(`SELECT assignedToId, amount FROM opportunities WHERE assignedToId IN (${ph}) AND stage='Closed Won'`, ids),
      db.query(`SELECT assignedToId, COUNT(*) as _count FROM \`cases\` WHERE assignedToId IN (${ph}) GROUP BY assignedToId`, ids),
      db.query(`SELECT assignedToId, COUNT(*) as _count FROM \`cases\` WHERE assignedToId IN (${ph}) AND status IN ('Resolved','Closed') GROUP BY assignedToId`, ids),
    ]);
    const byId = arr => arr[0].reduce((m, r) => { m[r.assignedToId] = r._count; return m; }, {});
    const wonByUser = wo[0].reduce((m, o) => { (m[o.assignedToId] = m[o.assignedToId] || []).push(o); return m; }, {});
    res.json(users.map(u => {
      const leads = byId(lc)[u.id] || 0, conv = byId(cc)[u.id] || 0;
      const opps  = byId(oc)[u.id] || 0, won  = wonByUser[u.id] || [];
      const cases = byId(cas)[u.id] || 0, closed = byId(clos)[u.id] || 0;
      return { ...u, leads, leadsConverted: conv, leadConvRate: leads ? Math.round((conv/leads)*100) : 0,
        opps, oppsWon: won.length, wonRevenue: won.reduce((s,o)=>s+(o.amount||0),0), winRate: opps ? Math.round((won.length/opps)*100) : 0,
        cases, casesClosed: closed };
    }));
  } catch (err) {
    if (isDbDown(err)) return res.json([]);
    console.error(err); res.status(500).json({ error: 'Server error' });
  }
});

// ── HEALTH & CATCH-ALL ────────────────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok', db: _dbOk }));
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Not found' });
  res.sendFile(path.join(__dirname, 'public/index.html'));
});

// ── GLOBAL ERROR HANDLER ──────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, _next) => {
  if (isDbDown(err)) return res.status(503).json({ error: 'Database unavailable', data: [] });
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  console.log(`CRM running on port ${PORT}`);
  try {
    const conn = await db.getConnection();
    await conn.ping();
    conn.release();
    console.log('DB connected OK');
  } catch (err) {
    console.error('DB connection FAILED:', err.message);
  }
});

process.on('unhandledRejection', (err) => console.error('Unhandled rejection:', err));
process.on('uncaughtException',  (err) => console.error('Uncaught exception:', err));
