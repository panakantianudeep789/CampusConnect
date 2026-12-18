import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import StudentForm from '../components/StudentForm';

function Profile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadProfile = async () => {
    try {
      const res = await api.get('/students');
      if (res.data.data && res.data.data.length > 0) {
        setProfile(res.data.data[0]);
      }
    } catch (err) {
      setError('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSave = async (formData) => {
    setMessage('');
    setError('');
    try {
      if (profile) {
        await api.put(`/students/${profile._id}`, formData);
        setMessage('Profile updated successfully.');
      } else {
        await api.post('/students', formData);
        setMessage('Profile created successfully.');
      }
      loadProfile();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile.');
    }
  };

  if (loading) return <p>Loading profile...</p>;

  return (
    <div>
      <h2 style={{ marginBottom: '1rem', color: '#1e3a8a' }}>My Profile</h2>
      <div className="card">
        <p><strong>Name:</strong> {user?.name}</p>
        <p><strong>Email:</strong> {user?.email}</p>
        <p><strong>Role:</strong> {user?.role}</p>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '1rem' }}>
          {profile ? 'Update Academic Profile' : 'Complete Academic Profile'}
        </h3>
        {message && <div className="alert-success">{message}</div>}
        {error && <div className="alert-error">{error}</div>}
        <StudentForm initialData={profile} onSubmit={handleSave} />
      </div>
    </div>
  );
}

export default Profile;
