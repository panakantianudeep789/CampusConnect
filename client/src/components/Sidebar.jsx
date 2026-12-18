import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Sidebar() {
  const { user } = useAuth();

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">CampusConnect</div>
      <NavLink to="/dashboard" className="sidebar-link">Dashboard</NavLink>
      {user?.role === 'admin' && (
        <NavLink to="/students" className="sidebar-link">Students</NavLink>
      )}
      <NavLink to="/courses" className="sidebar-link">Courses</NavLink>
      <NavLink to="/requests" className="sidebar-link">Service Requests</NavLink>
      <NavLink to="/documents" className="sidebar-link">Documents</NavLink>
      <NavLink to="/profile" className="sidebar-link">My Profile</NavLink>
    </aside>
  );
}

export default Sidebar;
