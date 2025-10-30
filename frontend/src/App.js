import React from 'react';
import AttendanceForm from './components/AttendanceForm';
import AttendanceDashboard from './components/AttendanceDashboard';

function App() {
  return (
    <div className="app">
      <header>
        <h1>Employee Attendance Dashboard</h1>
      </header>

      <main>
        <AttendanceForm />
        <AttendanceDashboard />
      </main>

      <footer style={{ 
        marginTop: '40px', 
        padding: '15px', 
        textAlign: 'center', 
        backgroundColor: '#f5f5f5', 
        borderTop: '1px solid #ddd', 
        color: '#555'
      }}>
        © {new Date().getFullYear()} Employee Attendance System | All Rights Reserved
      </footer>
    </div>
  );
}

export default App;
