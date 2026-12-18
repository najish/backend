import express from 'express';
import { connectDB } from './config/connectDB.js';

const app = express();

import customerRoutes from "./routes/customerRoutes.js";

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
const initializeApp = async () => {
    await connectDB();
};


app.use("/customers", customerRoutes);
// Health check
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'E-commerce API is running'
    });
});

export { app, initializeApp };
