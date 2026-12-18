import dotenv from 'dotenv';
dotenv.config();

import { app, initializeApp } from './app.js';

const PORT = process.env.PORT || 5001;

const startServer = async () => {
    try {
        await initializeApp();

        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error('Application startup failed:', error.message);
        process.exit(1);
    }
};

startServer();