import { useRoutes } from 'react-router-dom';
import { AppProvider } from './store';
import { routes } from './config';
import './App.css';

function App() {
  const routeElements = useRoutes(routes);

  return (
    <AppProvider>
      <div className="app">{routeElements}</div>
    </AppProvider>
  );
}

export default App;
