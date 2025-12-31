
import React, { useState, useRef } from 'react';
import { User } from '../types';
import { 
  User as UserIcon, 
  Mail, 
  Calendar, 
  Settings, 
  Edit3, 
  Save, 
  CheckCircle2, 
  ShieldCheck, 
  Camera, 
  Globe, 
  Plus, 
  Trash2, 
  Link as LinkIcon 
} from 'lucide-react';

interface ProfileProps {
  user: User;
  onUpdate: (updatedUser: User) => void;
}

const Profile: React.FC<ProfileProps> = ({ user, onUpdate }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState<User>({
    ...user,
    links: user.links || []
  });
  const [message, setMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [newLink, setNewLink] = useState('');

  const handleSave = () => {
    onUpdate(editedUser);
    setIsEditing(false);
    setMessage('Profile updated successfully!');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditedUser({ ...editedUser, avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const addLink = () => {
    if (newLink && !editedUser.links?.includes(newLink)) {
      setEditedUser({
        ...editedUser,
        links: [...(editedUser.links || []), newLink]
      });
      setNewLink('');
    }
  };

  const removeLink = (url: string) => {
    setEditedUser({
      ...editedUser,
      links: (editedUser.links || []).filter(l => l !== url)
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 animate-in fade-in duration-700">
      <div className="bg-white rounded-[48px] shadow-2xl border border-slate-100 overflow-hidden">
        <div className="h-48 bg-slate-900 relative">
          <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
          <div className="absolute -bottom-16 left-12">
            <div className="w-32 h-32 bg-white rounded-[32px] p-2 shadow-2xl relative group">
              <div className="w-full h-full bg-slate-100 rounded-[24px] flex items-center justify-center text-indigo-600 overflow-hidden">
                {editedUser.avatar ? (
                  <img src={editedUser.avatar} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <UserIcon size={64} />
                )}
              </div>
              {isEditing && (
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 bg-black/40 rounded-[32px] flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Camera size={24} />
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleImageUpload} 
                  />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="pt-20 px-8 md:px-12 pb-12">
          <div className="flex flex-col md:flex-row justify-between items-start mb-10 gap-6">
            <div className="w-full md:w-auto">
              <h1 className="text-4xl font-black text-slate-900 tracking-tighter">
                {isEditing ? (
                  <input
                    type="text"
                    className="w-full bg-slate-50 border-2 border-indigo-100 rounded-xl px-4 py-1 outline-none focus:border-indigo-600 font-black"
                    value={editedUser.name}
                    onChange={(e) => setEditedUser({ ...editedUser, name: e.target.value })}
                  />
                ) : (
                  user.name
                )}
              </h1>
              <div className="flex flex-wrap items-center gap-4 mt-3 text-slate-500 font-medium">
                <div className="flex items-center gap-1.5 text-sm"><Mail size={16} className="text-indigo-500" /> {user.email}</div>
                <div className="hidden sm:block w-1 h-1 bg-slate-300 rounded-full"></div>
                <div className="flex items-center gap-1.5 text-sm"><Calendar size={16} className="text-indigo-500" /> Joined {user.joinedDate}</div>
              </div>
            </div>
            <button
              onClick={() => isEditing ? handleSave() : setIsEditing(true)}
              className={`w-full md:w-auto flex items-center justify-center gap-2 px-8 py-3 rounded-2xl font-black text-sm transition-all active:scale-95 shadow-xl ${
                isEditing 
                  ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-100' 
                  : 'bg-slate-900 text-white hover:bg-indigo-600 shadow-indigo-100'
              }`}
            >
              {isEditing ? <><Save size={18} /> Save Changes</> : <><Edit3 size={18} /> Edit Profile</>}
            </button>
          </div>

          {message && (
            <div className="mb-8 p-4 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
              <CheckCircle2 size={20} />
              <span className="font-bold text-sm uppercase tracking-widest">{message}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-10">
              <section>
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-indigo-500 mb-4 flex items-center gap-2">
                  <Edit3 size={14} /> Professional Bio
                </h3>
                {isEditing ? (
                  <textarea
                    className="w-full h-32 bg-slate-50 border-2 border-slate-100 rounded-3xl p-6 outline-none focus:border-indigo-500 focus:bg-white transition-all font-medium text-slate-600 resize-none shadow-inner"
                    value={editedUser.bio}
                    onChange={(e) => setEditedUser({ ...editedUser, bio: e.target.value })}
                    placeholder="Briefly describe your career goals and expertise..."
                  />
                ) : (
                  <p className="text-slate-600 leading-relaxed font-medium bg-slate-50 p-6 rounded-[32px] border border-slate-100 italic">
                    "{user.bio || 'Add a bio to showcase your personality to potential employers.'}"
                  </p>
                )}
              </section>

              <section>
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-indigo-500 mb-4 flex items-center gap-2">
                  <Globe size={14} /> Portfolio & Presence
                </h3>
                <div className="space-y-3">
                  {isEditing && (
                    <div className="flex gap-2 mb-4">
                      <input 
                        type="text" 
                        placeholder="e.g. portfolio.com"
                        className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 font-medium text-sm"
                        value={newLink}
                        onChange={(e) => setNewLink(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && addLink()}
                      />
                      <button 
                        onClick={addLink}
                        className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 active:scale-95 transition-all shadow-lg"
                      >
                        <Plus size={20} />
                      </button>
                    </div>
                  )}
                  
                  {(editedUser.links || []).length > 0 ? (
                    <div className="flex flex-col gap-2">
                      {(editedUser.links || []).map((link, i) => (
                        <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 group">
                          <div className="flex items-center gap-3 overflow-hidden">
                            <LinkIcon size={16} className="text-slate-400 shrink-0" />
                            <a 
                              href={link.startsWith('http') ? link : `https://${link}`} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-sm font-bold text-indigo-600 hover:underline truncate"
                            >
                              {link}
                            </a>
                          </div>
                          {isEditing && (
                            <button 
                              onClick={() => removeLink(link)}
                              className="text-slate-300 hover:text-red-500 transition-colors p-1"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : !isEditing && (
                    <p className="text-slate-400 text-sm italic ml-1">No links added yet.</p>
                  )}
                </div>
              </section>
            </div>

            <div className="space-y-10">
              <section className="bg-slate-50 rounded-[40px] p-8 border border-slate-100 shadow-sm">
                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-indigo-500 mb-6 flex items-center gap-2">
                   <Settings size={14} /> Account Settings
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-5 bg-white rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-500">
                        <ShieldCheck size={20} />
                      </div>
                      <span className="text-sm font-bold text-slate-700">Account Verified</span>
                    </div>
                    <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full">Active</span>
                  </div>
                  <div className="flex items-center justify-between p-5 bg-white rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-500">
                        <Settings size={20} />
                      </div>
                      <span className="text-sm font-bold text-slate-700">Login Security</span>
                    </div>
                    <button className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline">Manage</button>
                  </div>
                </div>
              </section>

              <div className="bg-slate-900 rounded-[40px] p-8 text-white relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 rounded-full -mr-16 -mt-16 blur-2xl group-hover:scale-150 transition-transform duration-1000"></div>
                <h3 className="text-lg font-black mb-2 flex items-center gap-2 relative z-10">
                  <CheckCircle2 size={18} className="text-indigo-400" /> Profiler Summary
                </h3>
                <p className="text-sm text-slate-300 font-medium leading-relaxed relative z-10">
                  Your profile completion is at <b className="text-white">85%</b>. Add more portfolio links to increase visibility by up to <b className="text-indigo-400">40%</b>.
                </p>
                <div className="mt-6 w-full h-1.5 bg-slate-800 rounded-full relative z-10">
                  <div className="h-full bg-indigo-500 rounded-full shadow-[0_0_8px_rgba(99,102,241,0.5)]" style={{ width: '85%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
