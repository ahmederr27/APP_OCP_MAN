// Point d'entrée principal de l'application React
import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';
import './index.css';

// Applique le thème sauvegardé immédiatement (évite le flash blanc en dark mode)
const savedTheme = localStorage.getItem('app-ocp-theme');
if (savedTheme) {
  try {
    const parsed = JSON.parse(savedTheme);
    if (parsed.state?.theme === 'dark') {
      document.documentElement.classList.add('dark');
    }
  } catch {
    // Ignore les erreurs de parsing
  }
}

// Configuration du client TanStack Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Données considérées fraîches pendant 30 secondes
      staleTime: 30_000,
      // Retry sur erreur réseau uniquement (pas sur 4xx)
      retry: (failureCount, error) => {
        const axiosError = error as { response?: { status?: number } };
        if (axiosError.response?.status && axiosError.response.status < 500) {
          return false;
        }
        return failureCount < 2;
      },
      // Refetch au focus de la fenêtre
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: false,
    },
  },
});

// Montage de l'application React
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </React.StrictMode>,
);
