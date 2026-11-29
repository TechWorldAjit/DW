import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import companiesRoutes from './routes/companies';

const app = express();

// Middleware setup
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// CORS configuration: allow Vite local dev and production origin
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow localhost, vercel preview domains, and same-origin requests
      if (!origin || origin.startsWith('http://localhost') || origin.endsWith('.vercel.app')) {
        callback(null, true);
      } else {
        callback(null, true);
      }
    },
    credentials: true,
  })
);

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    app: 'Company Career Directory API',
    timestamp: new Date().toISOString(),
  });
});

// Mount public API routes (auth & admin routes removed for public access)
app.use('/api/companies', companiesRoutes);

// Global 404 handler for API routes
app.use((req, res) => {
  if (req.path.startsWith('/api')) {
    res.status(404).json({ error: 'API route not found' });
  } else {
    res.status(404).send('Not Found');
  }
});

export default app;
