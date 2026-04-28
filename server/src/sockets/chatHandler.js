import jwt from 'jsonwebtoken';
import Message from '../models/Message.js';

export const initializeSocket = (io) => {
  // Authentication middleware for socket connections
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 User connected: ${socket.userId}`);

    // Join personal room for notifications
    socket.join(`user:${socket.userId}`);

    // Join a booking chat room
    socket.on('join_room', (bookingId) => {
      socket.join(`booking:${bookingId}`);
      console.log(`👤 User ${socket.userId} joined room: booking:${bookingId}`);
    });

    // Leave a booking chat room
    socket.on('leave_room', (bookingId) => {
      socket.leave(`booking:${bookingId}`);
    });

    // Handle real-time message
    socket.on('send_message', async (data) => {
      try {
        const message = await Message.create({
          booking: data.bookingId,
          sender: socket.userId,
          content: data.content,
          type: data.type || 'text',
          readBy: [socket.userId],
        });

        const populatedMessage = await Message.findById(message._id)
          .populate('sender', 'name avatar role');

        io.to(`booking:${data.bookingId}`).emit('new_message', populatedMessage);
      } catch (error) {
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Typing indicator
    socket.on('typing', (data) => {
      socket.to(`booking:${data.bookingId}`).emit('user_typing', {
        userId: socket.userId,
        bookingId: data.bookingId,
      });
    });

    // Stop typing
    socket.on('stop_typing', (data) => {
      socket.to(`booking:${data.bookingId}`).emit('user_stop_typing', {
        userId: socket.userId,
        bookingId: data.bookingId,
      });
    });

    // Mark messages as read
    socket.on('mark_read', async (data) => {
      await Message.updateMany(
        {
          booking: data.bookingId,
          sender: { $ne: socket.userId },
          readBy: { $nin: [socket.userId] },
        },
        { $addToSet: { readBy: socket.userId } }
      );

      socket.to(`booking:${data.bookingId}`).emit('messages_read', {
        userId: socket.userId,
        bookingId: data.bookingId,
      });
    });

    socket.on('disconnect', () => {
      console.log(`🔌 User disconnected: ${socket.userId}`);
    });
  });
};
