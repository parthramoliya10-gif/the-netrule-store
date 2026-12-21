import 'dotenv/config';
import express from 'express';
import { createClient } from '@supabase/supabase-js';

const { VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: key } = process.env;
if (!url || !key) throw new Error('Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in the project .env file.');

const app = express();
const port = Number(process.env.PORT || process.env.API_PORT || 5000);
const allowedOrigins = (process.env.APP_URL || process.env.APP_URLS || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (allowedOrigins.includes('*') || (origin && allowedOrigins.includes(origin.replace(/\/+$/, '')))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.use(express.json({ limit: '1mb' }));

const publicDb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
app.use('/api/v1', async (req, _res, next) => {
  const token = req.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  req.user = null;
  req.db = publicDb;
  if (token) {
    const { data, error } = await publicDb.auth.getUser(token);
    if (!error && data.user) {
      req.user = data.user;
      req.db = createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
        global: { headers: { Authorization: `Bearer ${token}` } },
      });
    }
  }
  next();
});

const requireUser = (req, res, next) => req.user ? next() : res.status(401).json({ success: false, message: 'Sign in required.' });
const sendDbError = (res, error) => res.status(error.code === '42501' ? 403 : 400).json({ success: false, message: error.message });
app.get('/api/v1/health', (_req, res) => res.json({ success: true, data: { status: 'ok', database: 'configured' } }));

for (const table of ['products', 'categories']) {
  const router = express.Router();
  router.get('/', async (req, res) => {
    const { data, error } = await req.db.from(table).select('id,data').order('created_at', { ascending: false });
    if (error) return sendDbError(res, error);
    const rows = (data || []).map((row) => row.data);
    res.json({ success: true, data: rows });
  });
  router.post('/', requireUser, async (req, res) => {
    if (!req.body?.id) return res.status(400).json({ success: false, message: 'A record id is required.' });
    const { data, error } = await req.db.from(table).upsert({ id: String(req.body.id), data: req.body }, { onConflict: 'id' }).select('data').single();
    if (error) return sendDbError(res, error);
    res.status(201).json({ success: true, data: data.data });
  });
  router.delete('/:id', requireUser, async (req, res) => {
    const { error } = await req.db.from(table).delete().eq('id', req.params.id);
    if (error) return sendDbError(res, error);
    res.json({ success: true });
  });
  app.use(`/api/v1/${table}`, router);
}

app.get('/api/v1/profile', requireUser, async (req, res) => {
  const { data, error } = await req.db.from('profiles').select('*').eq('id', req.user.id).single();
  if (error) return sendDbError(res, error);
  res.json({ success: true, data });
});
app.patch('/api/v1/profile', requireUser, async (req, res) => {
  const allowed = ['full_name', 'mobile', 'dob', 'addresses'];
  const updates = Object.fromEntries(Object.entries(req.body || {}).filter(([field]) => allowed.includes(field)));
  const { data, error } = await req.db.from('profiles').update(updates).eq('id', req.user.id).select('*').single();
  if (error) return sendDbError(res, error);
  res.json({ success: true, data });
});

app.get('/api/v1/orders', requireUser, async (req, res) => {
  const { data, error } = await req.db.from('orders').select('data').order('created_at', { ascending: false });
  if (error) return sendDbError(res, error);
  res.json({ success: true, data: (data || []).map((row) => row.data) });
});
app.post('/api/v1/orders', requireUser, async (req, res) => {
  const record = req.body;
  if (!record?.id || !Array.isArray(record.items)) return res.status(400).json({ success: false, message: 'Order id and items are required.' });
  const { data, error } = await req.db.from('orders').insert({ id: String(record.id), user_id: req.user.id, data: { ...record, userId: req.user.id } }).select('data').single();
  if (error) return sendDbError(res, error);
  res.status(201).json({ success: true, data: data.data });
});
app.patch('/api/v1/orders/:id', requireUser, async (req, res) => {
  const allowed = ['orderStatus', 'paymentStatus', 'trackingNumber', 'timeline'];
  const updates = Object.fromEntries(Object.entries(req.body || {}).filter(([field]) => allowed.includes(field)));
  if (!Object.keys(updates).length) return res.status(400).json({ success: false, message: 'No supported order updates provided.' });
  const { data: existing, error: readError } = await req.db.from('orders').select('data').eq('id', req.params.id).single();
  if (readError) return sendDbError(res, readError);
  const { data, error } = await req.db.from('orders').update({ data: { ...existing.data, ...updates } }).eq('id', req.params.id).select('data').single();
  if (error) return sendDbError(res, error);
  res.json({ success: true, data: data.data });
});

app.post('/api/v1/inquiries', async (req, res) => {
  const { fullName, email, message } = req.body || {};
  if (!fullName || !email || !message) return res.status(400).json({ success: false, message: 'Name, email and message are required.' });
  const { data, error } = await req.db.from('contact_inquiries').insert({ data: req.body }).select('id,data,created_at').single();
  if (error) return sendDbError(res, error);
  res.status(201).json({ success: true, data });
});
app.post('/api/v1/newsletter/subscribe', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ success: false, message: 'A valid email is required.' });
  const { data, error } = await req.db.from('newsletter_subscribers').upsert({ email, source: String(req.body?.source || 'website') }, { onConflict: 'email', ignoreDuplicates: true }).select('email').maybeSingle();
  if (error) return sendDbError(res, error);
  res.status(201).json({ success: true, data: data || { email, alreadySubscribed: true } });
});

app.listen(port, () => console.log(`Aurelia API listening on http://localhost:${port}/api/v1`));
