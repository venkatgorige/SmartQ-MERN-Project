import dotenv from 'dotenv';
import http from 'http';
import { Server } from 'socket.io';

import app from './app.js';
import connectDB from './config/db.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

// Create HTTP server
const httpServer = http.createServer(app);

// Initialize Socket.IO
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT']
  }
});

// Make Socket.IO available to controllers
app.set('io', io);

// Socket connection
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('joinQueueRoom', (serviceId) => {
    socket.join(`queue_${serviceId}`);
    console.log(`Client joined queue: ${serviceId}`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Connect database and start server
connectDB().then(() => {
  httpServer.listen(PORT, () => {
    console.log(
      `SmartQ server running on port ${PORT}`
    );
  });
}).catch((err) => {
  console.error(`Database connection failed: ${err.message}`);
  process.exit(1);
}); 