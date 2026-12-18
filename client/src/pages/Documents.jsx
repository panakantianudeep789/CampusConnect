import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import DataTable from '../components/DataTable';

function Documents() {
  const { user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const fetchDocuments = async () => {
    try {
      const res = await api.get('/documents');
      setDocuments(res.data.data || []);
    } catch {
      setError('Failed to load documents.');
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      await api.post('/documents/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFile(null);
      e.target.reset();
      fetchDocuments();
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleDownload = async (doc) => {
    try {
      const res = await api.get(`/documents/${doc._id}/download`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', doc.originalName);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch {
      setError('Download failed.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this document?')) return;
    try {
      await api.delete(`/documents/${id}`);
      fetchDocuments();
    } catch {
      setError('Delete failed.');
    }
  };

  const columns = [
    { key: 'originalName', label: 'File Name' },
    ...(user?.role === 'admin'
      ? [{ key: 'student', label: 'Uploaded By', render: (row) => row.studentId?.name || 'Student' }]
      : []),
    { key: 'fileSize', label: 'Size (bytes)' },
    { key: 'uploadedAt', label: 'Uploaded', render: (row) => new Date(row.uploadedAt).toLocaleDateString() },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-primary" onClick={() => handleDownload(row)}>Download</button>
          <button className="btn btn-danger" onClick={() => handleDelete(row._id)}>Delete</button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: '1rem', color: '#1e3a8a' }}>Documents</h2>
      {error && <div className="alert-error">{error}</div>}

      <div className="card">
        <h3 style={{ marginBottom: '0.75rem' }}>Upload Document</h3>
        <form onSubmit={handleUpload} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <input
            type="file"
            onChange={(e) => setFile(e.target.files[0])}
            required
          />
          <button type="submit" className="btn btn-primary" disabled={uploading}>
            {uploading ? 'Uploading...' : 'Upload'}
          </button>
        </form>
      </div>

      <div className="card">
        <DataTable columns={columns} data={documents} emptyMessage="No documents uploaded yet." />
      </div>
    </div>
  );
}

export default Documents;
