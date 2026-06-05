require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// ─── Swagger Docs ──────────────────────────────────────────────────────
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  customSiteTitle: 'Auth API Docs',
  customCss: '.swagger-ui .topbar { background: #6c63ff; }',
}));

// ─── Routes ───────────────────────────────────────────────────────────
const authRoutes = require('./routes/authRoutes');
app.use('/auth', authRoutes);

// ─── Dev: See all users in memory ─────────────────────────────────────
app.get('/dev/users', (req, res) => {
  const users = require('./data/users');
  res.json(users.map(({ password, ...u }) => u));
});

// ─── Health Check ──────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({ status: 'auth-api running', port: PORT });
});

// ─── Global Error Handler ──────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({ error: err.message || 'Internal Server Error' });
});

app.listen(PORT, () => {
  console.log(`✅ auth-api running on http://localhost:${PORT}`);
  console.log(`📚 Swagger docs at http://localhost:${PORT}/docs`);
});