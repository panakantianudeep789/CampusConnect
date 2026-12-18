import React from 'react';
import { useAuth } from '../context/AuthContext';

function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div>
        <strong>University Portal</strong>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        {user && (
          <>
            <span style={{ fontSize: '0.9rem', color: '#475569' }}>
              {user.name} (<strong style={{ textTransform: 'uppercase' }}>{user.role}</strong>)
            </span>
            <button className="btn btn-secondary" onClick={logout}>
              Logout
            </button>
          </>
        )}
      </div>
    </header>
  );
}

export default Navbar;
