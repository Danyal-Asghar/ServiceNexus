import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { getMessages } from '../api/messages';
import { Send } from 'lucide-react';

let socket = null;

export default function ChatBox({ bookingId }) {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const typingTimeout = useRef(null);

  // Load existing messages
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const { data } = await getMessages(bookingId);
        setMessages(data.messages || []);
      } catch (err) {
        console.error('Failed to load messages', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMessages();
  }, [bookingId]);

  // Setup socket
  useEffect(() => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    socket = io(socketUrl, {
      auth: { token },
    });

    socket.emit('join_room', bookingId);

    socket.on('new_message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on('user_typing', () => setTyping(true));
    socket.on('user_stop_typing', () => setTyping(false));

    return () => {
      socket.emit('leave_room', bookingId);
      socket.off('new_message');
      socket.off('user_typing');
      socket.off('user_stop_typing');
      socket.disconnect();
    };
  }, [bookingId]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim() || !socket) return;

    socket.emit('send_message', {
      bookingId,
      content: input.trim(),
      type: 'text',
    });

    socket.emit('stop_typing', { bookingId });
    setInput('');
  };

  const handleTyping = (e) => {
    setInput(e.target.value);
    if (!socket) return;

    socket.emit('typing', { bookingId });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit('stop_typing', { bookingId });
    }, 1500);
  };

  if (loading) {
    return (
      <div className="chatbox">
        <div className="loading-center" style={{ minHeight: '200px' }}>
          <div className="spinner" />
        </div>
      </div>
    );
  }

  return (
    <div className="chatbox">
      <div className="chat-header">
        <h4>💬 Chat</h4>
        <span className="chat-count">{messages.length} messages</span>
      </div>

      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="chat-empty">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.sender?._id === user?._id || msg.sender === user?._id;
            return (
              <div key={msg._id} className={`chat-bubble ${isMine ? 'mine' : 'theirs'}`}>
                {!isMine && (
                  <span className="bubble-sender">{msg.sender?.name || 'User'}</span>
                )}
                <p className="bubble-content">{msg.content}</p>
                <span className="bubble-time">
                  {new Date(msg.createdAt).toLocaleTimeString('en-PK', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            );
          })
        )}
        {typing && (
          <div className="chat-typing">
            <span className="typing-dots">
              <span /><span /><span />
            </span>
            Typing...
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className="chat-input" onSubmit={handleSend}>
        <input
          type="text"
          placeholder="Type a message..."
          value={input}
          onChange={handleTyping}
          className="form-input"
        />
        <button type="submit" className="btn btn-primary btn-icon" disabled={!input.trim()}>
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
