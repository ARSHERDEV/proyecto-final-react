import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: '2rem', background: '#181412', color: '#fafaf9', minHeight: '100vh', fontFamily: 'sans-serif' }}>
          <h2 style={{ color: '#fb923c', marginBottom: '0.75rem' }}>Error en la interfaz de EnvíoEasy</h2>
          <pre style={{ background: '#0d0b0a', padding: '1rem', borderRadius: '10px', overflowX: 'auto', color: '#fca5a5' }}>
            {String(this.state.error?.stack || this.state.error)}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
