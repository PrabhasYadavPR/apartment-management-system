const app = require('./app');
const { testConnection } = require('./config/db');
require('dotenv').config();

const PORT = parseInt(process.env.PORT, 10) || 5000;

const startServer = () => {
  try {
    app.listen(PORT, () => {
      console.log(`================================================================`);
      console.log(` APARTMENT MANAGEMENT SYSTEM - BACKEND API`);
      console.log(` Running on port: ${PORT}`);
      console.log(` Base URL: http://localhost:${PORT}/api`);
      console.log(` Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`================================================================`);
    });

    // Test DB connection asynchronously without holding up the port listener
    testConnection();
  } catch (error) {
    console.error('Fatal: Server startup failed:', error);
    process.exit(1);
  }
};

startServer();

