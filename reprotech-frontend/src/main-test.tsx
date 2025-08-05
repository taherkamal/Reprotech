import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'

// Simple test component to verify React is working
function TestApp() {
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Reprotech Frontend Test</h1>
      <p>If you can see this, React is working!</p>
      <p>Current time: {new Date().toLocaleString()}</p>
      <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#f0f8ff', border: '1px solid #0066cc' }}>
        <h3>System Status:</h3>
        <ul>
          <li>✅ Vite development server</li>
          <li>✅ React 18 rendering</li>
          <li>✅ TypeScript compilation</li>
          <li>✅ CSS loading</li>
        </ul>
      </div>
    </div>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <TestApp />
    </BrowserRouter>
  </React.StrictMode>,
)
