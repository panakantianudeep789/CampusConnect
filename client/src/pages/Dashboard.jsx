import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function Dashboard() {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [requests, setRequests] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [studRes, courseRes, reqRes, docRes] = await Promise.all([
          api.get('/students?limit=5'),
          api.get('/courses?limit=5'),
          api.get('/requests?limit=5'),
          api.get('/documents'),
        ]);
        setStudents(studRes.data.data || []);
        setCourses(courseRes.data.data || []);
        setRequests(reqRes.data.data || []);
        setDocuments(docRes.data.data || []);
      } catch (err) {
        console.error('Dashboard load error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <p>Loading dashboard...</p>;

  const pendingCount = requests.filter((r) => r.status === 'pending').length;

  return (
    <div>
      <h2 style={{ marginBottom: '1rem', color: '#1e3a8a' }}>
        {user?.role === 'admin' ? 'Admin Dashboard' : 'Student Dashboard'}
      </h2>

      <div className="stats-grid">
        {user?.role === 'admin' && (
          <div className="stat-card">
            <div className="stat-label">Total Students</div>
            <div className="stat-value">{students.length}</div>
          </div>
        )}
        <div className="stat-card">
          <div className="stat-label">Available Courses</div>
          <div className="stat-value">{courses.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending Service Requests</div>
          <div className="stat-value">{pendingCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Uploaded Documents</div>
          <div className="stat-value">{documents.length}</div>
        </div>
      </div>

      {user?.role === 'admin' ? (
        <div className="card">
          <h3 style={{ marginBottom: '0.75rem' }}>Recent Student Registrations</h3>
          {students.length === 0 ? (
            <p style={{ color: '#64748b' }}>No student profiles yet.</p>
          ) : (
            <ul>
              {students.map((s) => (
                <li key={s._id} style={{ padding: '0.4rem 0', borderBottom: '1px solid #f1f5f9' }}>
                  <strong>{s.userId?.name}</strong> ({s.studentId}) — {s.department}, Year {s.year}
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div className="card">
          <h3 style={{ marginBottom: '0.75rem' }}>Welcome, {user?.name}</h3>
          <p style={{ color: '#475569' }}>
            Use the sidebar to manage your student profile, browse courses, submit campus service requests, and upload documents.
          </p>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
