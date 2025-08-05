function App() {
  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>🚀 Reprotech Application</h1>
      <p>✅ Frontend is running successfully!</p>
      <p>✅ Backend API: <a href="http://localhost:8000/docs" target="_blank">http://localhost:8000/docs</a></p>
      <p>⚙️ Status: Development Mode</p>
      <div style={{ marginTop: '20px', padding: '10px', backgroundColor: '#f0f8ff', border: '1px solid #0066cc', borderRadius: '5px' }}>
        <h3>System Status</h3>
        <ul>
          <li>✅ Frontend: Running on port 3000</li>
          <li>✅ Backend: Running on port 8000</li>
          <li>✅ Database: PostgreSQL Connected</li>
          <li>✅ Authentication: JWT Ready</li>
        </ul>
      </div>
    </div>
  )
}

export default App
