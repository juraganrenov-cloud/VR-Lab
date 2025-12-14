import { Link } from 'react-router-dom';
import './About.css';

export function About() {
  return (
    <div className="about">
      <h1>About</h1>
      <p>This Progressive Web App demonstrates:</p>
      <ul>
        <li>Offline-first architecture with service workers</li>
        <li>React Router for navigation</li>
        <li>TypeScript for type safety</li>
        <li>Modular folder structure</li>
        <li>State management with React Context</li>
      </ul>
      <div className="actions">
        <Link to="/" className="button">
          Back to Home
        </Link>
      </div>
    </div>
  );
}
