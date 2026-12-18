import React, { useEffect, useState } from 'react';
import api from '../services/api';
import DataTable from '../components/DataTable';
import StudentForm from '../components/StudentForm';

function Students() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const fetchStudents = async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (department) params.append('department', department);
      const res = await api.get(`/students?${params.toString()}`);
      setStudents(res.data.data || []);
    } catch (err) {
      setError('Failed to fetch students.');
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleUpdate = async (formData) => {
    try {
      await api.put(`/students/${editing._id}`, formData);
      setEditing(null);
      fetchStudents();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update student.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this student record?')) return;
    try {
      await api.delete(`/students/${id}`);
      fetchStudents();
    } catch (err) {
      setError('Failed to delete student.');
    }
  };

  const handleDownloadCSV = async () => {
    try {
      const res = await api.get('/reports/students', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'students_report.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      setError('Failed to download CSV report.');
    }
  };

  const columns = [
    { key: 'studentId', label: 'Student ID' },
    { key: 'name', label: 'Name', render: (row) => row.userId?.name || 'N/A' },
    { key: 'email', label: 'Email', render: (row) => row.userId?.email || 'N/A' },
    { key: 'department', label: 'Department' },
    { key: 'year', label: 'Year' },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-secondary" onClick={() => setEditing(row)}>Edit</button>
          <button className="btn btn-danger" onClick={() => handleDelete(row._id)}>Delete</button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ color: '#1e3a8a' }}>Student Management</h2>
        <button className="btn btn-primary" onClick={handleDownloadCSV}>
          Download CSV Report
        </button>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {editing && (
        <div className="card">
          <h3 style={{ marginBottom: '0.75rem' }}>Edit Student</h3>
          <StudentForm initialData={editing} onSubmit={handleUpdate} onCancel={() => setEditing(null)} />
        </div>
      )}

      <div className="card">
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
          <input
            className="form-control"
            placeholder="Search by name or Student ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <input
            className="form-control"
            placeholder="Filter by department (e.g. CSE)"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          />
          <button className="btn btn-primary" onClick={fetchStudents}>Search</button>
        </div>

        <DataTable columns={columns} data={students} emptyMessage="No students found." />
      </div>
    </div>
  );
}

export default Students;
