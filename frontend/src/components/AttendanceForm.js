
import React, { useState } from 'react';
import axios from 'axios';

const AttendanceForm = () => {
  const [employeeName, setEmployeeName] = useState('');
  const [employeeID, setEmployeeID] = useState('');
  const [status, setStatus] = useState('Present');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const date = new Date().toISOString().split('T')[0];
    if (!employeeName.trim() || !employeeID.trim()) {
      alert('Please fill name and ID.');
      return;
    }
    try {
      await axios.post('http://localhost:5000/api/attendance', {
        employeeName, employeeID, date, status
      });
      alert('Attendance recorded!');
      setEmployeeName('');
      setEmployeeID('');
      setStatus('Present');
      // dispatch an event so dashboard can refresh (simple approach)
      window.dispatchEvent(new Event('attendance:added'));
    } catch (err) {
      console.error(err);
      alert('Error recording attendance');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h3>Mark Attendance</h3>
      <div className="controls">
        <input
          type="text"
          placeholder="Employee Name"
          value={employeeName}
          onChange={(e) => setEmployeeName(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Employee ID"
          value={employeeID}
          onChange={(e) => setEmployeeID(e.target.value)}
          required
        />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="Present">Present</option>
          <option value="Absent">Absent</option>
        </select>
        <button type="submit">Submit</button>
      </div>
    </form>
  );
};

export default AttendanceForm;
