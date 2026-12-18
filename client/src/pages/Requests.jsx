import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import DataTable from '../components/DataTable';
import RequestForm from '../components/RequestForm';

function Requests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');

  const fetchRequests = async () => {
    try {
      const res = await api.get('/requests');
      setRequests(res.data.data || []);
    } catch {
      setError('Failed to load service requests.');
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleCreate = async (formData) => {
    setError('');
    try {
      await api.post('/requests', formData);
      fetchRequests();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit request.');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.put(`/requests/${id}`, { status });
      fetchRequests();
    } catch {
      setError('Failed to update status.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this request?')) return;
    try {
      await api.delete(`/requests/${id}`);
      fetchRequests();
    } catch {
      setError('Failed to delete request.');
    }
  };

  const columns = [
    { key: 'title', label: 'Title' },
    { key: 'description', label: 'Description' },
    ...(user?.role === 'admin'
      ? [{ key: 'student', label: 'Student', render: (row) => row.studentId?.name || 'N/A' }]
      : []),
    {
      key: 'status',
      label: 'Status',
      render: (row) => <span className={`badge badge-${row.status}`}>{row.status}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          {user?.role === 'admin' && (
            <select
              className="form-control"
              style={{ width: 'auto', padding: '0.25rem 0.5rem' }}
              value={row.status}
              onChange={(e) => handleStatusChange(row._id, e.target.value)}
            >
              <option value="pending">pending</option>
              <option value="in-progress">in-progress</option>
              <option value="approved">approved</option>
              <option value="rejected">rejected</option>
            </select>
          )}
          <button className="btn btn-danger" onClick={() => handleDelete(row._id)}>Delete</button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: '1rem', color: '#1e3a8a' }}>Campus Service Requests</h2>
      {error && <div className="alert-error">{error}</div>}

      <div className="card">
        <h3 style={{ marginBottom: '0.75rem' }}>Submit New Request</h3>
        <RequestForm onSubmit={handleCreate} />
      </div>

      <div className="card">
        <DataTable columns={columns} data={requests} emptyMessage="No service requests found." />
      </div>
    </div>
  );
}

export default Requests;
