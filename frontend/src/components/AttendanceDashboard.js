
import React, { useEffect, useState } from 'react';
import axios from 'axios';

const AttendanceDashboard = () => {
  const [records, setRecords] = useState([]);
  const [q, setQ] = useState('');
  const [filterDate, setFilterDate] = useState('');

  const fetchRecords = async () => {
    try {
      const params = {};
      if (q) params.q = q;
      if (filterDate) params.date = filterDate;
      const res = await axios.get('http://localhost:5000/api/attendance', { params });
      setRecords(res.data);
    } catch (err) {
      console.error(err);
      alert('Failed to fetch records');
    }
  };

  useEffect(() => {
    fetchRecords();
    const handler = () => fetchRecords();
    window.addEventListener('attendance:added', handler);
    return () => window.removeEventListener('attendance:added', handler);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchRecords();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/attendance/${id}`);
      fetchRecords();
    } catch (err) {
      console.error(err);
      alert('Delete failed');
    }
  };

  return (
    <div className="dashboard">
      <h3>Attendance Records</h3>
      <form onSubmit={handleSearch} className="controls">
        <input placeholder="Search by name or ID" value={q} onChange={(e) => setQ(e.target.value)} />
        <input type="date" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} />
        <button type="submit">Search / Filter</button>
        <button type="button" onClick={() => { setQ(''); setFilterDate(''); fetchRecords(); }}>Reset</button>
      </form>

      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Name</th>
            <th>ID</th>
            <th>Date</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {records.length === 0 && (
            <tr><td colSpan="6">No records found.</td></tr>
          )}
          {records.map((r, idx) => (
            <tr key={r.id}>
              <td>{idx + 1}</td>
              <td>{r.employeeName}</td>
              <td>{r.employeeID}</td>
              <td>{r.date ? new Date(r.date).toISOString().split('T')[0] : ''}</td>
              <td>{r.status}</td>
              <td>
                <button onClick={() => handleDelete(r.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AttendanceDashboard;
