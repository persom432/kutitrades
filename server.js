// server.js
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const bodyParser = require('body-parser');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(helmet());
app.use(cors());
app.use(bodyParser.json());

const users = [];
const contactMessages = [];
let demoAccount = { balance: 12548.00, equity: 12600.00 };

// Health check
app.get('/api/ping', (req, res) => res.json({ ok: true, time: new Date() }));

// Contact form
app.post('/api/contact', (req, res) => {
  const { name, email, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Missing fields' });
  }
  contactMessages.push({ id: crypto.randomUUID(), name, email, message, createdAt: new Date() });
  console.log('📩 New contact message:', name, email, message);
  res.json({ ok: true, message: 'Message received, we will respond shortly.' });
});

// Signup
app.post('/api/signup', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Missing email/password' });
  if (users.find(u => u.email === email)) return res.status(409).json({ error: 'User already exists' });
  const newUser = { id: crypto.randomUUID(), email, password };
  users.push(newUser);
  res.json({ ok: true, user: { id: newUser.id, email: newUser.email } });
});

// Login
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  res.json({ ok: true, user: { id: user.id, email: user.email } });
});

// Prices
app.get('/api/prices', (req, res) => {
  const prices = [
    { symbol: 'EUR/USD', price: (1.05 + Math.random() * 0.05).toFixed(4) },
    { symbol: 'BTC/USD', price: (45000 + Math.random() * 6000).toFixed(2) },
  ];
  res.json({ prices });
});

// Account
app.get('/api/account', (req, res) => {
  res.json(demoAccount);
});

app.listen(PORT, () => console.log(`✅ Broker site backend running on http://localhost:${PORT}`));
