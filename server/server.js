const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorMiddleware');

// Route imports
const authRoutes = require('./routes/authRoutes');
const studentRoutes = require('./routes/studentRoutes');
const courseRoutes = require('./routes/courseRoutes');
const requestRoutes = require('./routes/requestRoutes');
const documentRoutes = require('./routes/documentRoutes');
const { protect } = require('./middleware/authMiddleware');
const { authorizeRoles } = require('./middleware/roleMiddleware');
const { downloadStudentReport } = require('./controllers/documentController');

// Load environment variables from .env file into process.env
dotenv.config();

// Initialize the Express application
const app = express();

// ==========================================
// MIDDLEWARE CONFIGURATION
// ==========================================
// Enable Cross-Origin Resource Sharing (CORS) so the React frontend can call this API
app.use(cors());

// Parse incoming JSON request bodies (makes data available on req.body)
app.use(express.json());

// Parse URL-encoded form data
app.use(express.urlencoded({ extended: true }));

// ==========================================
// BASIC ROUTES (MODULE 1)
// ==========================================
// How requests flow in Express:
// 1. A client sends an HTTP request (e.g., GET /api/health).
// 2. Express matches the URL and HTTP method to a route handler.
// 3. The route handler (or controller) processes the request and sends back a JSON response.

// Root API welcome route
app.get('/api', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Welcome to the CampusConnect API',
        version: '1.0.0'
    });
});

// Health check route to verify the server is running
app.get('/api/health', (req, res) => {
    res.status(200).json({
        success: true,
        status: 'UP',
        message: 'CampusConnect server is running smoothly',
        timestamp: new Date().toISOString()
    });
});

// ==========================================
// API MODULE ROUTES
// ==========================================
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/documents', documentRoutes);
app.get('/api/reports/students', protect, authorizeRoles('admin'), downloadStudentReport);

// ==========================================
// 404 NOT FOUND HANDLER
// ==========================================
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });
});

// ==========================================
// GLOBAL ERROR HANDLING MIDDLEWARE
// ==========================================
app.use(errorHandler);

// ==========================================
// START SERVER AFTER DATABASE CONNECTION
// ==========================================
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    // Connect to MongoDB Atlas first; only start Express if DB connection succeeds
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server is running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
        console.log(`Health check available at: http://localhost:${PORT}/api/health`);
    });
};

startServer();
