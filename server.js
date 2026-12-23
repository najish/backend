
'use strict';

require('dotenv').config();

const { app, initializeApp } = require('./app.js');

const PORT = Number(process.env.PORT || 5001);

const startServer = async () => {
  try {
    // Connect to MySQL first
    await initializeApp();

    // Start Express after successful connection
    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on port ${PORT}`);
    });

    // Graceful shutdown
    const shutdown = (signal) => {
      console.log(`${signal} received. Closing server...`);

      server.close(async () => {
        try {
          const { sequelize } = require('./config/connectDB.js');
          await sequelize.close();

          console.log('Database connection closed.');
          process.exit(0);
        } catch (error) {
          console.error('Shutdown error:', error.message);
          process.exit(1);
        }
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));

  } catch (error) {
    console.error('Application startup failed:', error.message);
    process.exit(1);
  }
};

startServer();
