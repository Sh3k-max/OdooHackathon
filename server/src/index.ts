import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { seedInitialData } from './database.js';
import { authenticateToken, requireRole, optionalAuth } from './middleware/auth.js';
import { authController } from './controllers/authController.js';
import { verificationController } from './controllers/verificationController.js';
import { employeeController } from './controllers/employeeController.js';
import { attendanceController } from './controllers/attendanceController.js';
import { timeoffController } from './controllers/timeoffController.js';
import { companyController } from './controllers/companyController.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Try loading env from multiple relative paths to guarantee compatibility
dotenv.config();
dotenv.config({ path: path.join(process.cwd(), 'server', '.env') });
dotenv.config({ path: path.join(__dirname, '..', '.env') });
dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

console.log('HRMS Server Env Loaded:', {
  PORT: process.env.PORT,
  SMTP_HOST: process.env.SMTP_HOST,
  SMTP_USER: process.env.SMTP_USER,
  SMTP_PASS: process.env.SMTP_PASS ? 'PRESENT' : 'MISSING'
});

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for Vite frontend and all local development hosts
app.use(
  cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:3000', '*'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
  })
);

// Body Parsers with generous limit for avatars/logos
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));
app.use(optionalAuth);

// Health Check & Root Info Endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    service: 'HRMS Authentication & Verification Backend API',
    version: '1.0.0'
  });
});

// -------------------------------------------------------------
// 1. Authentication Routes (/api/auth)
// -------------------------------------------------------------
const authRouter = express.Router();

// Public Auth Endpoints
authRouter.post('/register-company', authController.registerCompany);
authRouter.post('/verify-registration', authController.verifyCompanyRegistration);
authRouter.post('/login', authController.login);
authRouter.post('/send-otp', authController.sendOTP);
authRouter.post('/verify-otp', authController.verifyOTP);
authRouter.post('/reset-password', authController.resetPassword);
authRouter.post('/change-temp-password', authController.changeTempPassword);

// Protected Auth Endpoints
authRouter.get('/me', authenticateToken, authController.getMe);

app.use('/api/auth', authRouter);

// -------------------------------------------------------------
// 2. Verification & Audit Routes (/api/verification)
// -------------------------------------------------------------
const verificationRouter = express.Router();

verificationRouter.post('/validate-login-id', verificationController.validateLoginId);
verificationRouter.post('/verify-document', verificationController.verifyDocument);
verificationRouter.get('/audit-logs', authenticateToken, requireRole(['hr']), verificationController.getAuditLogs);

app.use('/api/verification', verificationRouter);

// -------------------------------------------------------------
// 3. Companies Routes (/api/companies)
// -------------------------------------------------------------
const companyRouter = express.Router();

companyRouter.get('/', companyController.getAll);
companyRouter.get('/current', companyController.getCurrent);
companyRouter.put('/current', authenticateToken, requireRole(['hr']), companyController.update);

app.use('/api/companies', companyRouter);

// -------------------------------------------------------------
// 4. Employee Management Routes (/api/employees)
// -------------------------------------------------------------
const employeeRouter = express.Router();

employeeRouter.get('/', authenticateToken, employeeController.getAll); // Authenticated listing
employeeRouter.get('/:id', authenticateToken, employeeController.getById);
employeeRouter.post('/', authenticateToken, requireRole(['hr']), employeeController.create);
employeeRouter.put('/:id', authenticateToken, employeeController.update);
employeeRouter.delete('/:id', authenticateToken, requireRole(['hr']), employeeController.delete);

app.use('/api/employees', employeeRouter);

// -------------------------------------------------------------
// 5. Attendance Routes (/api/attendance)
// -------------------------------------------------------------
const attendanceRouter = express.Router();

attendanceRouter.get('/', authenticateToken, attendanceController.getLogs);
attendanceRouter.post('/check-in', authenticateToken, attendanceController.checkIn);
attendanceRouter.post('/check-out', authenticateToken, attendanceController.checkOut);

app.use('/api/attendance', attendanceRouter);

// -------------------------------------------------------------
// 6. Time-off / Leaves Routes (/api/timeoff)
// -------------------------------------------------------------
const timeoffRouter = express.Router();

timeoffRouter.get('/', authenticateToken, timeoffController.getAll);
timeoffRouter.post('/', authenticateToken, timeoffController.create);
timeoffRouter.patch('/:id/status', authenticateToken, requireRole(['hr']), timeoffController.updateStatus);

app.use('/api/timeoff', timeoffRouter);

// -------------------------------------------------------------
// Global Error Handler
// -------------------------------------------------------------
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('[Server Unhandled Error]:', err);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// Start Server
const startServer = async () => {
  try {
    await seedInitialData();
    app.listen(PORT, () => {
      console.log(`\n========================================================`);
      console.log(`🚀 HRMS Backend Server running on http://localhost:${PORT}`);
      console.log(`📡 Health Check: http://localhost:${PORT}/api/health`);
      console.log(`🔐 Authentication & Verification API Active`);
      console.log(`========================================================\n`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export default app;
