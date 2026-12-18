import React, { useState, useEffect } from 'react';

function CourseForm({ initialData, onSubmit, onCancel }) {
  const [form, setForm] = useState({
    courseName: '',
    courseCode: '',
    department: '',
    credits: 3,
    description: '',
  });

  useEffect(() => {
    if (initialData) {
      setForm({
        courseName: initialData.courseName || '',
        courseCode: initialData.courseCode || '',
        department: initialData.department || '',
        credits: initialData.credits || 3,
        description: initialData.description || '',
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
        <label>Course Name</label>
        <input
          className="form-control"
          name="courseName"
          value={form.courseName}
          onChange={handleChange}
          required
        />
      </div>
      <div className="form-group">
        <label>Course Code</label>
        <input
          className="form-control"
          name="courseCode"
          value={form.courseCode}
          onChange={handleChange}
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
          required
        />
      </div>
      <div className="form-group">
        <label>Credits</label>
        <input
          type="number"
          min="1"
          max="10"
          className="form-control"
          name="credits"
          value={form.credits}
          onChange={handleChange}
          required
        />
      </div>
      <div className="form-group">
        <label>Description</label>
        <textarea
          className="form-control"
          name="description"
          value={form.description}
          onChange={handleChange}
          rows="2"
        />
      </div>
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <button type="submit" className="btn btn-primary">
          {initialData ? 'Update Course' : 'Add Course'}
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

export default CourseForm;
