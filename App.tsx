
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import CVBuilder from './pages/CVBuilder';
import JobFinder from './pages/JobFinder';
import CareerGuide from './pages/CareerGuide';
import Profile from './pages/Profile';
import { User } from './types';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('careerflow_user');
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const handleAuth = (u: User) => {
    setUser(u);
    localStorage.setItem('careerflow_user', JSON.stringify(u));
  };

  const handleProfileUpdate = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('careerflow_user', JSON.stringify(updatedUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('careerflow_user');
  };

  return (
    <Router>
      <div className="min-h-screen bg-slate-50">
        {user && <Navbar user={user} onLogout={logout} />}
        <main className={user ? "pt-16" : ""}>
          <Routes>
            <Route path="/" element={user ? <Navigate to="/dashboard" /> : <Auth onAuth={handleAuth} />} />
            <Route path="/dashboard" element={user ? <Dashboard user={user} /> : <Navigate to="/" />} />
            <Route path="/cv-builder" element={user ? <CVBuilder /> : <Navigate to="/" />} />
            <Route path="/job-finder" element={user ? <JobFinder /> : <Navigate to="/" />} />
            <Route path="/career-guide" element={user ? <CareerGuide /> : <Navigate to="/" />} />
            <Route path="/profile" element={user ? <Profile user={user} onUpdate={handleProfileUpdate} /> : <Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;
