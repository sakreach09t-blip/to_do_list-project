const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const cors = require('cors');
const express = require('express');
const connectDB = require('./config/db');
const errorMiddleware = require('./middleware/errorMiddleware');
const taskRoutes = require('./routes/taskRoutes');

const app = express();

app.use(cors());
app.use(express.json({ limit: '10kb' }));

app.get('/', (req, res) => {
  res.json({ message: 'To-Do List API is running.' });
});

app.use('/api/tasks', taskRoutes);
app.use((req, res, next) => {
  const error = new Error('Route not found.');
  error.statusCode = 404;
  next(error);
});
app.use(errorMiddleware);

async function startServer() {
  await connectDB();
  const port = process.env.PORT || 5000;

  if (!/^\d+$/.test(String(port)) || Number(port) < 1 || Number(port) > 65535) {
    throw new Error(`Invalid PORT: ${port}`);
  }

  return new Promise((resolve, reject) => {
    const server = app.listen(Number(port), () => {
      console.log(`Server listening on http://localhost:${port}`);
      resolve(server);
    });

    server.once('error', (error) => {
      reject(new Error(`Unable to listen on port ${port}: ${error.message}`));
    });

    server.on('clientError', (error, socket) => {
      console.error(`Client connection error: ${error.message}`);
      if (socket.writable) {
        socket.end('HTTP/1.1 400 Bad Request\r\n\r\n');
      }
    });
  });
}

if (require.main === module) {
  startServer()
    .then((server) => {
      const shutdown = (signal) => {
        console.log(`${signal} received. Shutting down gracefully.`);
        const forceExitTimer = setTimeout(() => {
          console.error('Server shutdown timed out.');
          process.exitCode = 1;
        }, 10000);
        forceExitTimer.unref();

        server.close(async () => {
          clearTimeout(forceExitTimer);
          if (typeof server.closeIdleConnections === 'function') {
            server.closeIdleConnections();
          }
          try {
            await require('mongoose').disconnect();
          } catch (error) {
            console.error(`Error while disconnecting from MongoDB: ${error.message}`);
          }
          process.exitCode = 0;
        });
      };

      process.once('SIGINT', () => shutdown('SIGINT'));
      process.once('SIGTERM', () => shutdown('SIGTERM'));
    })
    .catch(async (error) => {
      console.error(`Unable to start the server: ${error.message}`);
      try {
        await require('mongoose').disconnect();
      } catch (disconnectError) {
        console.error(`Error while disconnecting from MongoDB: ${disconnectError.message}`);
      }
      process.exitCode = 1;
    });
}

module.exports = app;