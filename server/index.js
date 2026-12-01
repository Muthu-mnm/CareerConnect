import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import companiesRouter from './routes/companies.js';
import experiencesRouter from './routes/experiences.js';
import resourcesRouter from './routes/resources.js';
import trendsRouter from './routes/trends.js';

dotenv.config();
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

// Security headers: allow Google Drive & Docs in <iframe> previews
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        'frame-src': ["'self'", 'https://drive.google.com', 'https://docs.google.com'],
      },
    },
  })
);

// Allow requests from the React dev server or comma-separated deployed frontends
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
  })
);

// Parse incoming JSON request bodies
app.use(express.json());

// Root status route
app.get('/', (req, res) => {
  res.json({ name: 'TCE CareerConnect API', status: 'ok', health: '/health' });
});

// Health check endpoint (useful for Render/Railway cold-start checks)
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes
app.use('/api/companies', companiesRouter);
app.use('/api/experiences', experiencesRouter);
app.use('/api/resources', resourcesRouter);
app.use('/api/trends', trendsRouter);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
