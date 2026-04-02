import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import styled, { ThemeProvider, createGlobalStyle } from 'styled-components';

import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Pools from './pages/Pools';
import Borrow from './pages/Borrow';
import Supply from './pages/Supply';
import Portfolio from './pages/Portfolio';
import Governance from './pages/Governance';

const queryClient = new QueryClient();

const theme = {
  colors: {
    primary: '#6366f1',
    secondary: '#8b5cf6',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    background: '#0f172a',
    surface: '#1e293b',
    text: '#f1f5f9',
    textSecondary: '#94a3b8',
  },
  breakpoints: {
    mobile: '480px',
    tablet: '768px',
    laptop: '1024px',
    desktop: '1200px',
  },
};

const GlobalStyle = createGlobalStyle`
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
      'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue',
      sans-serif;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    background-color: ${props => props.theme.colors.background};
    color: ${props => props.theme.colors.text};
  }

  code {
    font-family: source-code-pro, Menlo, Monaco, Consolas, 'Courier New',
      monospace;
  }
`;

const AppContainer = styled.div`
  min-height: 100vh;
  background-color: ${props => props.theme.colors.background};
`;

const Content = styled.main`
  padding-top: 80px; // Account for fixed navbar
`;

function App() {
  return (
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={queryClient}>
        <GlobalStyle />
        <AppContainer>
          <Router>
            <Navbar />
            <Content>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/pools" element={<Pools />} />
                <Route path="/borrow" element={<Borrow />} />
                <Route path="/supply" element={<Supply />} />
                <Route path="/portfolio" element={<Portfolio />} />
                <Route path="/governance" element={<Governance />} />
              </Routes>
            </Content>
          </Router>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: theme.colors.surface,
                color: theme.colors.text,
                border: `1px solid ${theme.colors.surface}`,
              },
            }}
          />
        </AppContainer>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
