
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, FileText, Search, Compass, LogOut, User as UserIcon } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  user: User;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ user, onLogout }) => {
  const location = useLocation();

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: <LayoutDashboard size={18} /> },
    { label: 'CV Builder', path: '/cv-builder', icon: <FileText size={18} /> },
    { label: 'Job Finder', path: '/job-finder', icon: <Search size={18} /> },
    { label: 'Career Guide', path: '/career-guide', icon: <Compass size={18} /> },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 glass border-b border-slate-200 z-50 px-4 md:px-8 flex items-center justify-between transition-all">
      <Link to="/dashboard" className="flex items-center gap-2 group hover:opacity-80 transition-all active:scale-95">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold group-hover:rotate-6 transition-transform">C</div>
        <span className="text-xl font-bold tracking-tight text-slate-800 hidden sm:inline">CareerFlow <span className="text-indigo-600">AI</span></span>
      </Link>

      <div className="hidden md:flex items-center gap-2">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl transition-all ${
              location.pathname === item.path 
                ? 'text-indigo-600 bg-indigo-50/50' 
                : 'text-slate-600 hover:text-indigo-600 hover:bg-slate-50'
            }`}
          >
            {item.icon}
            {item.label}
          </Link>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <Link to="/profile" className="flex items-center gap-3 group">
          <div className="flex flex-col items-end mr-2 hidden sm:flex">
            <span className="text-xs font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{user.name}</span>
            <span className="text-[10px] text-slate-500 font-medium">{user.email}</span>
          </div>
          <div className="w-9 h-9 bg-slate-100 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all">
            <UserIcon size={20} />
          </div>
        </Link>
        <button
          onClick={onLogout}
          className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all active:scale-90"
          title="Logout"
        >
          <LogOut size={20} />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
