
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import 'dotenv/config';
import mongoose from 'mongoose';

import connectDB from './config/mongodb.js';
import connectCloudinary from './config/cloudinary.js';

import adminRouter from './routes/adminRoute.js';
import doctorRouter from './routes/doctorRoute.js';
import userRouter from './routes/userRoute.js';
import hospitalRouter from './routes/hospitalRoute.js';

// Initialize Express
const app = express();
const port = process.env.PORT || 4000;

// Trust Render's reverse proxy
// Required for express-rate-limit to identify client IPs correctly.
app.set('trust proxy', 1);

// Connect database and Cloudinary
connectDB();
connectCloudinary();

// Allowed frontend origins
const allowedOrigins = (
    process.env.ALLOWED_ORIGINS ||
    'http://localhost:5173,http://localhost:5174'
)
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

// CORS configuration
const corsOptions = {
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(
            new Error('This origin is not allowed by CORS')
        );
    },

    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],

    allowedHeaders: [
        'Content-Type',
        'Authorization',
        'token',
        'atoken',
        'dtoken'
    ]
};

// Security middleware
app.use(helmet());
app.use(cors(corsOptions));

// Request body parsing
app.use(express.json());

// API routes
app.use('/api/admin', adminRouter);
app.use('/api/doctor', doctorRouter);
app.use('/api/user', userRouter);
app.use('/api/hospital', hospitalRouter);

// Backend health check
app.get('/', (req, res) => {
    res.status(200).send('API Working');
});

// Database health check
app.get('/test-db', (req, res) => {
    const state = mongoose.connection.readyState;

    if (state === 1) {
        return res.status(200).send('Database is connected');
    }

    return res.status(503).send('Database is NOT connected');
});

// Handle unexpected errors
app.use((error, req, res, next) => {
    console.error('Server Error:', error.message);

    if (res.headersSent) {
        return next(error);
    }

    return res.status(500).json({
        success: false,
        message: 'Internal server error'
    });
});

// Start server
app.listen(port, () => {
    console.log(`Server started on PORT:${port}`);
});
