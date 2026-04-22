import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { LogOut, BookOpen, Key, User } from 'lucide-react';

const Dashboard = () => {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [courseForm, setCourseForm] = useState('');
  const [passForm, setPassForm] = useState({ oldPassword: '', newPassword: '' });
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}/api/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStudent(res.data);
        setCourseForm(res.data.course);
      } catch (err) {
        localStorage.removeItem('token');
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  const handleUpdateCourse = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const token = localStorage.getItem('token');
      const res = await axios.put(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}/api/update-course`, { course: courseForm }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudent({ ...student, course: res.data.course });
      setMessage('Course updated successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update course');
    }
  };

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000'}/api/update-password`, passForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage('Password updated successfully!');
      setPassForm({ oldPassword: '', newPassword: '' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update password');
    }
  };

  if (loading) {
    return <div className="container"><p>Loading dashboard...</p></div>;
  }

  return (
    <div className="dashboard-layout">
      <nav className="navbar">
        <div className="navbar-brand">
          <BookOpen /> StudentHub
        </div>
        <button onClick={handleLogout} className="btn btn-secondary" style={{ width: 'auto', padding: '0.5rem 1rem' }}>
          <LogOut size={18} /> Logout
        </button>
      </nav>

      <main className="dashboard-content">
        {message && <div className="success-message">{message}</div>}
        {error && <div className="error-message">{error}</div>}
        
        <div className="grid">
          <div className="card">
            <h3 className="card-title"><User size={20} /> Personal Profile</h3>
            <div className="profile-info">
              <div className="profile-item">
                <span className="profile-label">Full Name</span>
                <span className="profile-value">{student?.name}</span>
              </div>
              <div className="profile-item">
                <span className="profile-label">Email Address</span>
                <span className="profile-value">{student?.email}</span>
              </div>
              <div className="profile-item">
                <span className="profile-label">Current Course</span>
                <span className="profile-value">{student?.course}</span>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="card-title"><BookOpen size={20} /> Update Course</h3>
            <form onSubmit={handleUpdateCourse}>
              <div className="form-group">
                <label>New Course</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={courseForm} 
                  onChange={(e) => setCourseForm(e.target.value)} 
                  required 
                />
              </div>
              <button type="submit" className="btn">Save Course</button>
            </form>
          </div>

          <div className="card">
            <h3 className="card-title"><Key size={20} /> Update Password</h3>
            <form onSubmit={handleUpdatePassword}>
              <div className="form-group">
                <label>Current Password</label>
                <input 
                  type="password" 
                  className="form-input" 
                  value={passForm.oldPassword} 
                  onChange={(e) => setPassForm({ ...passForm, oldPassword: e.target.value })} 
                  required 
                />
              </div>
              <div className="form-group">
                <label>New Password</label>
                <input 
                  type="password" 
                  className="form-input" 
                  value={passForm.newPassword} 
                  onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })} 
                  required 
                />
              </div>
              <button type="submit" className="btn">Change Password</button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
