import { Link } from 'react-router-dom';
import { useOnlineStatus } from '../../store';
import './Home.css';

export function Home() {
  const isOnline = useOnlineStatus();

  return (
    <div className="home">
      <h1>Welcome to PWA App</h1>
      <div className="status">
        {isOnline ? (
          <span className="online">🟢 Online</span>
        ) : (
          <span className="offline">🔴 Offline</span>
        )}
      </div>
      <p>
        This is a Progressive Web App built with Vite, React, and TypeScript.
      </p>
      <div className="actions">
        <Link to="/about" className="button">
          About
        </Link>
      </div>
    </div>
  );
}
