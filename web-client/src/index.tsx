import { StrictMode } from 'react';
import ReactDOM from 'react-dom';
import './styles/global.css';
import App from './App';
import { ThemeProvider } from './contexts/ThemeContext';

ReactDOM.render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
  document.getElementById('root')
);