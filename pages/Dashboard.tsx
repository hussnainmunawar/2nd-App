
import React from 'react';
import { Link } from 'react-router-dom';
import { User } from '../types';
import { CheckCircle2, FileText, Search, Compass, Sparkles, ArrowRight } from 'lucide-react';

const Dashboard: React.FC<{ user: User }> = ({ user }) => {
  // Fix: Defined icons with specific sizes directly in the configuration array to prevent TypeScript errors
  // that occur when using React.cloneElement with generic ReactNode types.
  const actions = [
    {
      title: 'Resume Builder',
      desc: 'Create a professional CV using AI templates.',
      icon: <FileText size={28} className="text-blue-500" />,
      link: '/cv-builder',
      color: 'bg-blue-50/50',
      hoverBorder: 'hover:border-blue-200'
    },
    {
      title: 'Job Matcher',
      desc: 'Find live openings matched to your skills.',
      icon: <Search size={28} className="text-emerald-500" />,
      link: '/job-finder',
      color: 'bg-emerald-50/50',
      hoverBorder: 'hover:border-emerald-200'
    },
    {
      title: 'AI Career Guide',
      desc: 'Explore paths through interactive Q&A.',
      icon: <Compass size={28} className="text-indigo-500" />,
      link: '/career-guide',
      color: 'bg-indigo-50/50',
      hoverBorder: 'hover:border-indigo-200'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-in fade-in duration-700">
      <div className="mb-12">
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Hello, {user.name}! 👋</h1>
        <p className="text-slate-500 mt-2 text-lg font-medium italic">Your personalized career roadmap is ready for exploration.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        {actions.map((action, i) => (
          <Link
            key={i}
            to={action.link}
            className={`${action.color} p-8 rounded-[32px] border-2 border-transparent ${action.hoverBorder} transition-all duration-300 group hover:-translate-y-2 hover:shadow-2xl hover:shadow-slate-200 hover:bg-white`}
          >
            <div className="w-14 h-14 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500">
              {/* Fix: Render the icon directly as it now contains the correct size prop */}
              {action.icon}
            </div>
            <h3 className="text-xl font-black text-slate-800 mb-2">{action.title}</h3>
            <p className="text-sm text-slate-500 mb-6 font-medium leading-relaxed">{action.desc}</p>
            <div className="flex items-center text-indigo-600 text-sm font-black uppercase tracking-widest gap-2">
              Get Started <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </div>
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-[40px] shadow-xl shadow-slate-100 border border-slate-100 p-10 group overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full -mr-32 -mt-32 blur-3xl opacity-50 group-hover:scale-150 transition-transform duration-1000"></div>
        
        <h2 className="text-2xl font-black text-slate-900 mb-10 flex items-center gap-3">
          Your Progress <Sparkles className="text-indigo-600" size={24} />
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
          <div className="flex items-start gap-5 p-6 rounded-3xl bg-emerald-50/50 border border-emerald-100 transition-all hover:scale-105">
            <div className="bg-emerald-500 p-2 rounded-xl text-white shadow-lg shadow-emerald-100">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <p className="text-sm font-black text-slate-800">Profile Initialized</p>
              <p className="text-xs text-slate-500 font-medium mt-1">Base security & ID verified.</p>
            </div>
          </div>
          <div className="flex items-start gap-5 p-6 rounded-3xl bg-slate-50 border border-slate-100 transition-all hover:bg-indigo-50/30 hover:border-indigo-100 group/item">
            <div className="bg-slate-200 p-2 rounded-xl text-slate-400 group-hover/item:bg-indigo-500 group-hover/item:text-white transition-all shadow-sm">
              <FileText size={20} />
            </div>
            <div>
              <p className="text-sm font-black text-slate-800">Build Your Resume</p>
              <p className="text-xs text-slate-500 font-medium mt-1">Unlock job matching capabilities.</p>
            </div>
          </div>
          <div className="flex items-start gap-5 p-6 rounded-3xl bg-slate-50 border border-slate-100 transition-all hover:bg-indigo-50/30 hover:border-indigo-100 group/item">
            <div className="bg-slate-200 p-2 rounded-xl text-slate-400 group-hover/item:bg-indigo-500 group-hover/item:text-white transition-all shadow-sm">
              <Compass size={20} />
            </div>
            <div>
              <p className="text-sm font-black text-slate-800">Career Goal Defined</p>
              <p className="text-xs text-slate-500 font-medium mt-1">Start assessment for deep insights.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
