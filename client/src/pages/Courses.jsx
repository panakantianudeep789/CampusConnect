import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import DataTable from '../components/DataTable';
import CourseForm from '../components/CourseForm';

function Courses() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const fetchCourses = async () => {
    try {
      const res = await api.get(`/courses?search=${encodeURIComponent(search)}`);
      setCourses(res.data.data || []);
    } catch {
      setError('Failed to load courses.');
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleSave = async (formData) => {
    setError('');
    try {
      if (editing) {
        await api.put(`/courses/${editing._id}`, formData);
        setEditing(null);
      } else {
        await api.post('/courses', formData);
        setShowForm(false);
      }
      fetchCourses();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save course.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this course?')) return;
    try {
      await api.delete(`/courses/${id}`);
      fetchCourses();
    } catch {
      setError('Failed to delete course.');
    }
  };

  const columns = [
    { key: 'courseCode', label: 'Code' },
    { key: 'courseName', label: 'Course Name' },
    { key: 'department', label: 'Department' },
    { key: 'credits', label: 'Credits' },
    ...(user?.role === 'admin'
      ? [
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
        ]
      : []),
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h2 style={{ color: '#1e3a8a' }}>Courses</h2>
        {user?.role === 'admin' && (
          <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setEditing(null); }}>
            {showForm ? 'Close Form' : '+ Add Course'}
          </button>
        )}
      </div>

      {error && <div className="alert-error">{error}</div>}

      {(showForm || editing) && (
        <div className="card">
          <h3 style={{ marginBottom: '0.75rem' }}>{editing ? 'Edit Course' : 'Add New Course'}</h3>
          <CourseForm
            initialData={editing}
            onSubmit={handleSave}
            onCancel={() => { setShowForm(false); setEditing(null); }}
          />
        </div>
      )}

      <div className="card">
        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1rem' }}>
          <input
            className="form-control"
            placeholder="Search courses by name or code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn btn-primary" onClick={fetchCourses}>Search</button>
        </div>

        <DataTable columns={columns} data={courses} emptyMessage="No courses available." />
      </div>
    </div>
  );
}

export default Courses;
