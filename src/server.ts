import express from 'express';
import syllabusRoutes from './sayllaybusCreation/routes';
import { errorHandler } from './middleware/errorHandler';

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api', syllabusRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Syllabus Management API',
    version: '1.0.0',
    endpoints: {
      health: '/health',
      syllabus: '/api/syllabus',
      units: '/api/unit',
      topics: '/api/topic'
    }
  });
});

// Global error handler (must be last)
app.use(errorHandler);

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

