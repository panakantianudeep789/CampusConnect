import React, { useState, useEffect } from 'react';

function StudentForm({ initialData, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    studentId: '',
    department: '',
    year: 1,
    phone: '',
    address: '',
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        studentId: initialData.studentId || '',
        department: initialData.department || '',
        year: initialData.year || 1,
        phone: initialData.phone || '',
        address: initialData.address || '',
      });
    }
  }, [initialData]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Student ID</label>
        <input
          className="form-control"
          name="studentId"
          value={form.studentId}
          onChange={handleChange}
          placeholder="e.g. CSE2026001"
          required
        />
      </div>
      <div className="form-group">
        <label>Department</label>
        <input
          className="form-control"
          name="department"
          value={form.department}
          onChange={handleChange}
          placeholder="e.g. CSE"
          required
        />
      </div>
      <div className="form-group">
        <label>Year (1–4)</label>
        <input
          type="number"
          min="1"
          max="4"
          className="form-control"
          name="year"
          value={form.year}
          onChange={handleChange}
          required
        />
      </div>
      <div className="form-group">
        <label>Phone</label>
        <input
          className="form-control"
          name="phone"
          value={form.phone}
          onChange={handleChange}
        />
      </div>
      <div className="form-group">
        <label>Address</label>
        <input
          className="form-control"
          name="address"
          value={form.address}
          onChange={handleChange}
        />
      </div>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button type="submit" className="btn btn-primary">
          {initialData ? 'Update Student' : 'Save Student'}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

export default StudentForm;
