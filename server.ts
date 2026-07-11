import express from 'express';
import cors from 'cors';
import { Pool } from 'pg';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const defaultDbUrl = 'postgresql://postgres:%5Bsacnnner13414%5D@db.cjyfvwycxphekjsgfvdv.supabase.co:5432/postgres';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL || defaultDbUrl,
  ssl: {
    rejectUnauthorized: false
  },
  connectionTimeoutMillis: 5000 // fail fast if ipv6 is blocked
});

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));

let dbConnected = false;
let memUsers = [
  { id: 1, username: 'tropadomess', password: 'corpolindo01', role: 'admin', plan_type: 'permanent', expires_at: null, created_at: new Date().toISOString() }
];
let memLogs: any[] = [];

async function initDb() {
  try {
    await pool.query('SELECT 1');
    dbConnected = true;
    await pool.query(`
      CREATE TABLE IF NOT EXISTS scanner_users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'user',
        plan_type VARCHAR(50) NOT NULL DEFAULT 'permanent',
        expires_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS scanner_logs (
        id SERIAL PRIMARY KEY,
        invite_by VARCHAR(255) NOT NULL,
        file_name VARCHAR(255) NOT NULL,
        threats_found JSONB NOT NULL,
        stats JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    const adminRes = await pool.query('SELECT * FROM scanner_users WHERE username = $1', ['tropadomess']);
    if (adminRes.rowCount === 0) {
      await pool.query(
        'INSERT INTO scanner_users (username, password, role, plan_type) VALUES ($1, $2, $3, $4)',
        ['tropadomess', 'corpolindo01', 'admin', 'permanent']
      );
    }
    console.log('Database initialized successfully.');
  } catch (error: any) {
    console.log('Database connection failed (Likely IPv6 issue with Supabase). Using in-memory fallback.');
    dbConnected = false;
  }
}
initDb();

app.post('/api/login', async (req, res) => {
  try {
    const { username, password, passkey } = req.body;
    
    // Get client IP
    const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
    const ipStr = String(ip);

    if (username === 'tropadomess') {
      if (!ipStr.includes('168.205.175.132')) {
        if (passkey !== 'ANGELA01') {
          return res.status(401).json({ 
            requirePasskey: true, 
            error: passkey ? 'Pass key incorreta' : 'Dispositivo não reconhecido. Informe o código de segurança enviado por email.' 
          });
        }
      }
    }
    
    if (!dbConnected) {
      const user = memUsers.find(u => u.username === username);
      if (!user || user.password !== password) return res.status(401).json({ error: 'Credenciais inválidas' });
      if (user.plan_type !== 'permanent' && user.expires_at && new Date(user.expires_at) < new Date()) {
        return res.status(403).json({ error: 'Acesso expirado' });
      }
      return res.json({ id: user.id, username: user.username, role: user.role, plan_type: user.plan_type, expires_at: user.expires_at });
    }

    const result = await pool.query('SELECT * FROM scanner_users WHERE username = $1', [username]);
    if (result.rowCount === 0 || result.rows[0].password !== password) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const user = result.rows[0];
    if (user.plan_type !== 'permanent' && user.expires_at && new Date(user.expires_at) < new Date()) {
      return res.status(403).json({ error: 'Acesso expirado' });
    }

    res.json({ id: user.id, username: user.username, role: user.role, plan_type: user.plan_type, expires_at: user.expires_at });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/users', async (req, res) => {
  if (!dbConnected) {
    return res.json(memUsers.map(u => ({ id: u.id, username: u.username, role: u.role, plan_type: u.plan_type, expires_at: u.expires_at, created_at: u.created_at })));
  }
  try {
    const result = await pool.query('SELECT id, username, role, plan_type, expires_at, created_at FROM scanner_users ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/users', async (req, res) => {
  const { username, password, role, plan_type } = req.body;
  // TODO: Em um ambiente real, deve-se validar o token de quem está criando, aqui validamos apenas por frontend (o admin).
  let expiresAt: Date | null = null;
  if (plan_type === 'daily') expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  else if (plan_type === 'weekly') expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  else if (plan_type === 'annual') expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);

  if (!dbConnected) {
    if (memUsers.find(u => u.username === username)) return res.status(400).json({ error: 'Username taken' });
    const newUser = { id: Date.now(), username, password, role: role || 'user', plan_type: plan_type || 'permanent', expires_at: expiresAt ? expiresAt.toISOString() : null, created_at: new Date().toISOString() };
    memUsers.push(newUser);
    return res.json({ id: newUser.id, username, role: newUser.role, plan_type: newUser.plan_type, expires_at: newUser.expires_at, created_at: newUser.created_at });
  }
  try {
    const result = await pool.query(
      `INSERT INTO scanner_users (username, password, role, plan_type, expires_at) 
       VALUES ($1, $2, $3, $4, $5) RETURNING id, username, role, plan_type, expires_at, created_at`,
      [username, password, role || 'user', plan_type || 'permanent', expiresAt]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Username taken' });
  }
});

app.delete('/api/users/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  if (!dbConnected) {
    memUsers = memUsers.filter(u => u.id !== id);
    return res.json({ success: true });
  }
  try {
    await pool.query('DELETE FROM scanner_users WHERE id = $1', [id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.put('/api/users/:id/renew', async (req, res) => {
  const id = parseInt(req.params.id);
  const { plan_type } = req.body;
  let expiresAt: Date | null = null;
  if (plan_type === 'daily') expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  else if (plan_type === 'weekly') expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  else if (plan_type === 'annual') expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);

  if (!dbConnected) {
    const user = memUsers.find(u => u.id === id);
    if (user) {
      user.plan_type = plan_type;
      user.expires_at = expiresAt ? expiresAt.toISOString() : null;
      return res.json(user);
    }
    return res.status(404).json({ error: 'Not found' });
  }
  try {
    const result = await pool.query(
      `UPDATE scanner_users 
       SET plan_type = $1, expires_at = $2 
       WHERE id = $3 RETURNING id, username, role, plan_type, expires_at`,
      [plan_type, expiresAt, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/logs', async (req, res) => {
  const { invite_by, file_name, threats_found, stats } = req.body;
  
  if (!dbConnected) {
    const newLog = { id: Date.now(), invite_by, file_name, threats_found, stats, created_at: new Date().toISOString() };
    memLogs.push(newLog);
    return res.json(newLog);
  }
  
  try {
    const result = await pool.query(
      `INSERT INTO scanner_logs (invite_by, file_name, threats_found, stats) VALUES ($1, $2, $3, $4) RETURNING *`,
      [invite_by, file_name, JSON.stringify(threats_found), JSON.stringify(stats)]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/logs', async (req, res) => {
  if (!dbConnected) {
    return res.json(memLogs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
  }
  try {
    const result = await pool.query('SELECT * FROM scanner_logs ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.get('/api/logs/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  if (!dbConnected) {
    const log = memLogs.find(l => l.id === id);
    if (log) return res.json(log);
    return res.status(404).json({ error: 'Not found' });
  }
  try {
    const result = await pool.query('SELECT * FROM scanner_logs WHERE id = $1', [id]);
    if (result.rowCount === 0) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

async function startServer() {
  const PORT = 3000;
  
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
