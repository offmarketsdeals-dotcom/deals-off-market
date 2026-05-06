import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AppContextWrapper from './context/AppContext.jsx'
import { Toaster } from 'react-hot-toast'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import SocketContextWrapper from './context/SocketContext.jsx';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
    },
  },
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Toaster
      position="top-center"
      reverseOrder={false}
    />
    <QueryClientProvider client={queryClient}>
      <AppContextWrapper>
        <SocketContextWrapper>
          <App />
        </SocketContextWrapper>
      </AppContextWrapper>
    </QueryClientProvider>
  </StrictMode>,
)
