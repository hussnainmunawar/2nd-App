
import React, { useState } from 'react';
import { User } from '../types';
import { ArrowRight, UserPlus, LogIn, Compass, Sparkles, Lock, Mail, HelpCircle } from 'lucide-react';

interface AuthProps {
  onAuth: (user: User) => void;
}

const Auth: React.FC<AuthProps> = ({ onAuth }) => {
  const [view, setView] = useState<'login' | 'signup' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (view === 'forgot') {
      if (!email) {
        setError('Please enter your email to receive a reset link.');
        return;
      }
      setSuccess('A password recovery link has been sent to your inbox.');
      setTimeout(() => setView('login'), 3000);
      return;
    }

    // Fix: Removed 'view !== forgot' check because 'view' is already narrowed to 'login' | 'signup' 
    // after the early return for 'forgot' view above.
    if (!email || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    if (view === 'signup' && !name) {
      setError('Please provide your full name for registration.');
      return;
    }

    onAuth({
      id: Math.random().toString(36).substr(2, 9),
      name: name || email.split('@')[0],
      email: email,
      password: password,
      joinedDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      bio: 'A passionate explorer of career possibilities.',
      preferences: []
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-100/30 rounded-full blur-[120px] -mr-80 -mt-80 animate-pulse"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-indigo-50/20 rounded-full blur-[100px] -ml-64 -mb-64"></div>

      <div className="w-full max-w-md bg-white rounded-[2rem] shadow-2xl p-8 md:p-10 border border-slate-100 relative z-10 animate-in zoom-in-95 duration-500">
        <div className="flex flex-col items-center mb-10">
          <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center text-white mb-6 shadow-xl transition-all hover:scale-110 cursor-pointer">
            <Compass size={32} />
          </div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter text-center">CareerFlow <span className="text-indigo-600">AI</span></h1>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] mt-3 text-center">Professional Career Intelligence</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 text-xs font-bold rounded-xl animate-in fade-in">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-6 p-4 bg-emerald-50 border border-emerald-100 text-emerald-600 text-xs font-bold rounded-xl animate-in fade-in">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {view === 'signup' && (
            <div className="animate-in slide-in-from-top-2 duration-300">
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Full Identity</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-5 py-3.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white outline-none transition-all font-semibold text-slate-700 placeholder:text-slate-300"
                placeholder="Jordan Sterling"
              />
            </div>
          )}
          
          <div>
            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5 ml-1">Work Email</label>
            <div className="relative">
              <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-5 py-3.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white outline-none transition-all font-semibold text-slate-700 placeholder:text-slate-300"
                placeholder="name@company.com"
              />
            </div>
          </div>

          {view !== 'forgot' && (
            <div>
              <div className="flex justify-between items-center mb-1.5 ml-1">
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Secure Password</label>
                {view === 'login' && (
                  <button 
                    type="button" 
                    onClick={() => setView('forgot')}
                    className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 transition-colors hover:underline"
                  >
                    Forgot?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-5 py-3.5 rounded-xl bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white outline-none transition-all font-semibold text-slate-700 placeholder:text-slate-300"
                  placeholder="••••••••"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="group w-full bg-slate-900 text-white py-4 rounded-xl font-bold text-sm uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-indigo-600 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg hover:shadow-indigo-100"
          >
            {view === 'login' ? 'Sign In' : view === 'signup' ? 'Create Account' : 'Send Reset Link'}
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-slate-50 text-center">
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">
            {view === 'login' ? "New here?" : "Already have an account?"}
            <button
              onClick={() => {
                setView(view === 'login' ? 'signup' : 'login');
                setError('');
                setSuccess('');
              }}
              className="ml-3 text-indigo-600 hover:text-indigo-800 transition-colors font-black hover:underline underline-offset-4"
            >
              {view === 'login' ? "Join CareerFlow" : "Sign In Instead"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Auth;
