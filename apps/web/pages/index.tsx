import { useEffect, useState } from 'react';
import io from 'socket.io-client';

export default function Home() {
  const [connected, setConnected] = useState(false);
  const [apiStatus, setApiStatus] = useState<string>('checking...');

  useEffect(() => {
    // Check API health
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/health`)
      .then(res => res.json())
      .then(data => setApiStatus(data.status))
      .catch(() => setApiStatus('offline'));

    // Connect to Socket.io
    const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'ws://localhost:3001');

    socket.on('connect', () => {
      setConnected(true);
      console.log('Connected to Socket.io');
    });

    socket.on('disconnect', () => {
      setConnected(false);
      console.log('Disconnected from Socket.io');
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui' }}>
      <h1>Welcome to Landing Page</h1>
      <div style={{ marginTop: '2rem' }}>
        <h2>System Status</h2>
        <ul>
          <li>API Server: {apiStatus === 'ok' ? '✅ Online' : '❌ Offline'}</li>
          <li>WebSocket: {connected ? '✅ Connected' : '❌ Disconnected'}</li>
          <li>Environment: {process.env.NODE_ENV}</li>
        </ul>
      </div>
      <div style={{ marginTop: '2rem' }}>
        <h3>Quick Links</h3>
        <ul>
          <li><a href="http://localhost:3001" target="_blank" rel="noopener noreferrer">API Server</a></li>
          <li><a href="http://localhost:3002" target="_blank" rel="noopener noreferrer">Admin Panel</a></li>
          <li><a href="http://localhost:3003" target="_blank" rel="noopener noreferrer">Queue Monitor</a></li>
        </ul>
      </div>
    </div>
  );
}