import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';
import { connectPG } from './config/pg.js';
import logRoutes from './routes/logRoutes.js';
import authRoutes from './routes/authRoutes.js';
import recyclingRoutes from './routes/recyclingRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';
import alertsRoutes from './routes/alertsRoutes.js';

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Rutas API
app.use('/api', logRoutes);
app.use('/api', analyticsRoutes);
app.use('/api', alertsRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/recycling', recyclingRoutes);

// Ruta raíz
app.get('/', (req, res) => {
  res.json({
    service: 'Sentinel-Recycle API',
    version: '1.0.0',
    endpoints: {
      health: 'GET /api/health',
      createLog: 'POST /api/logs',
      createLogsBatch: 'POST /api/logs/batch',
      getLogs: 'GET /api/logs',
      getLogsStats: 'GET /api/logs/stats',
      analytics: 'GET /api/analytics/daily',
      alerts: 'GET /api/alerts',
      auth: 'POST /api/auth/login, POST /api/auth/register, GET /api/auth/me',
      recycling: 'POST /api/recycling, GET /api/recycling',
    },
  });
});

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint no encontrado' });
});

// Iniciar servidor
const startServer = async () => {
  try {
    await connectDB();
    await connectPG();
    app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
      console.log(`📋 API disponible en http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('Error al iniciar el servidor:', error);
    process.exit(1);
  }
};

startServer();
