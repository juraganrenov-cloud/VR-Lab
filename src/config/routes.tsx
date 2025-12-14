import type { RouteObject } from 'react-router-dom';
import { Home } from '../modules/home';
import { About } from '../modules/about';

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Home />,
  },
  {
    path: '/about',
    element: <About />,
  },
];
