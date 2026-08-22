const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const { testConnection } = require('./src/config/db');
const routes = require('./src/routes');
const errorHandler = require('./src/middleware/errorHandler');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Core Middlewares
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// API Routes
app.use('/api', routes);

// Root Welcome Endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to the Human Resource Management System (HRMS) REST API',
    version: '1.0.0',
    documentation: '/api/health',
    endpoints: {
      auth: '/api/auth/login',
      employees: '/api/employees',
      departments: '/api/departments',
      designations: '/api/designations',
      workLocations: '/api/work-locations',
      attendance: '/api/attendance',
      timeOff: '/api/time-off/requests',
      salary: '/api/salary/structures',
      payroll: '/api/payroll'
    }
  });
});

// 404 Route Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route Not Found',
    message: `Cannot ${req.method} ${req.originalUrl}`
  });
});

// Central Error Handler
app.use(errorHandler);

// Start Server
async function startServer() {
  console.log('====================================================');
  console.log('  Human Resource Management System (HRMS) Backend   ');
  console.log('====================================================');

  await testConnection();

  app.listen(PORT, () => {
    console.log(`[Server] HRMS REST API running on http://localhost:${PORT}`);
    console.log(`[Server] Health Check: http://localhost:${PORT}/api/health`);
  });
}

startServer();

module.exports = app;
