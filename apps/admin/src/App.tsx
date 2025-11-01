import { useEffect, useState } from 'react';
import io from 'socket.io-client';

function App() {
  const [connected, setConnected] = useState(false);
  const [apiStatus, setApiStatus] = useState<string>('checking...');

  useEffect(() => {
    // Check API health
    fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/health`)
      .then(res => res.json())
      .then(data => setApiStatus(data.status))
      .catch(() => setApiStatus('offline'));

    // Connect to Socket.io
    const socket = io(import.meta.env.VITE_SOCKET_URL || 'ws://localhost:3001');

    socket.on('connect', () => {
      setConnected(true);
      console.log('Admin panel connected to Socket.io');
    });

    socket.on('disconnect', () => {
      setConnected(false);
      console.log('Admin panel disconnected from Socket.io');
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui' }}>
      <h1>Admin Panel</h1>
      <div style={{ marginTop: '2rem' }}>
        <h2>System Status</h2>
        <ul>
          <li>API Server: {apiStatus === 'ok' ? '✅ Online' : '❌ Offline'}</li>
          <li>WebSocket: {connected ? '✅ Connected' : '❌ Disconnected'}</li>
          <li>Environment: {import.meta.env.MODE}</li>
        </ul>
      </div>
      <div style={{ marginTop: '2rem' }}>
        <h3>Admin Features</h3>
        <ul>
          <li>User Management</li>
          <li>Content Management</li>
          <li>Analytics Dashboard</li>
          <li>System Configuration</li>
        </ul>
      </div>
    </div>
  );
}

export default App;