import { useEffect } from 'react';
import { RouterProvider } from 'react-router';
import { router } from './routes';
import { initializeData } from './utils/storage';

export default function App() {
  useEffect(() => {
    // Initialize mock data on first load
    // initializeData(); 
  }, []);

  return <RouterProvider router={router} />;
}
