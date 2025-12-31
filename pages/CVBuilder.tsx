
import React, { useState, useRef } from 'react';
import { CVData, CVTemplate } from '../types';
import { parseUnstructuredCV } from '../services/gemini';
import { 
  Plus, Trash2, Download, Eye, Edit3, Sparkles, Layout, 
  Check, Palette, BookOpen, FileUp, FileJson, Loader2, Wand2 
} from 'lucide-react';

const CVBuilder: React.FC = () => {
  const [data, setData] = useState<CVData>({
    fullName: '',
    email: '',
    phone: '',
    summary: '',
    experience: [{ company: '', role: '', period: '', desc: '' }],
    education: [{ school: '', degree: '', year: '' }],
    skills: []
  });
  const [newSkill, setNewSkill] = useState('');
  const [mode, setMode] = useState<'edit' | 'preview'>('edit');
  const [template, setTemplate] = useState<CVTemplate>('modern');
  const [importText, setImportText] = useState('');
  const [showImportModal, setShowImportModal] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const jsonInputRef = useRef<HTMLInputElement>(null);

  const addExp = () => setData({ ...data, experience: [...data.experience, { company: '', role: '', period: '', desc: '' }] });
  const addEdu = () => setData({ ...data, education: [...data.education, { school: '', degree: '', year: '' }] });
  
  const addSkill = () => {
    if (newSkill && !data.skills.includes(newSkill)) {
      setData({ ...data, skills: [...data.skills, newSkill] });
      setNewSkill('');
    }
  };

  const removeSkill = (s: string) => setData({ ...data, skills: data.skills.filter(sk => sk !== s) });

  const handleDownloadPDF = () => {
    window.print();
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CV_${data.fullName.replace(/\s+/g, '_') || 'Resume'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const imported = JSON.parse(ev.target?.result as string);
          setData(imported);
        } catch (err) {
          alert('Invalid JSON file format.');
        }
      };
      reader.readAsText(file);
    }
  };

  const handleMagicImport = async () => {
    if (!importText.trim()) return;
    setIsParsing(true);
    try {
      const structuredData = await parseUnstructuredCV(importText);
      setData(structuredData);
      setShowImportModal(false);
      setImportText('');
    } catch (err) {
      alert('AI failed to parse text. Please check your text and try again.');
    } finally {
      setIsParsing(false);
    }
  };

  const templates: { id: CVTemplate; label: string; icon: React.ReactNode }[] = [
    { id: 'modern', label: 'Modern', icon: <Layout size={16} /> },
    { id: 'executive', label: 'Executive', icon: <BookOpen size={16} /> },
    { id: 'minimal', label: 'Minimal', icon: <Layout size={16} /> },
    { id: 'technical', label: 'Technical', icon: <Layout size={16} /> },
    { id: 'creative', label: 'Creative', icon: <Palette size={16} /> },
    { id: 'academic', label: 'Academic', icon: <BookOpen size={16} /> },
  ];

  const renderTemplate = () => {
    const emailLink = data.email ? `mailto:${data.email}` : '#';
    const telLink = data.phone ? `tel:${data.phone}` : '#';
    const linkClasses = "transition-all hover:text-indigo-600 hover:underline underline-offset-4 decoration-indigo-300 hover:scale-[1.02] inline-block";

    switch (template) {
      case 'executive':
        return (
          <div className="w-full max-w-3xl bg-white aspect-[1/1.414] shadow-2xl p-10 md:p-16 border border-slate-200 font-serif text-slate-900 overflow-hidden text-sm md:text-base">
            <header className="text-center border-b-2 border-slate-900 pb-8 mb-8">
              <h1 className="text-3xl md:text-4xl font-bold tracking-widest uppercase mb-3">{data.fullName || 'FULL NAME'}</h1>
              <div className="text-sm italic text-slate-600 flex justify-center gap-4 md:gap-6 flex-wrap">
                <a href={emailLink} className={linkClasses}>{data.email || 'email@example.com'}</a>
                <span className="hidden md:inline text-slate-300">|</span>
                <a href={telLink} className={linkClasses}>{data.phone || 'Phone Number'}</a>
              </div>
            </header>
            <section className="mb-8">
              <h2 className="text-lg md:text-xl font-bold border-b border-slate-300 mb-4 uppercase tracking-wider pb-1">Professional Profile</h2>
              <p className="text-xs md:text-sm leading-relaxed text-justify">{data.summary || 'Strategic professional with extensive experience in...'}</p>
            </section>
            <section className="mb-8">
              <h2 className="text-lg md:text-xl font-bold border-b border-slate-300 mb-4 uppercase tracking-wider pb-1">Experience</h2>
              {data.experience.map((exp, i) => (
                <div key={i} className="mb-6">
                  <div className="flex justify-between font-bold text-sm md:text-base mb-1">
                    <span>{exp.company}</span>
                    <span className="text-slate-500 font-normal italic text-xs md:text-sm">{exp.period}</span>
                  </div>
                  <div className="italic text-xs md:text-sm font-semibold text-slate-700 mb-2">{exp.role}</div>
                  <p className="text-xs md:text-sm text-slate-800 leading-relaxed whitespace-pre-line">{exp.desc}</p>
                </div>
              ))}
            </section>
          </div>
        );
      case 'creative':
        return (
          <div className="w-full max-w-3xl bg-white aspect-[1/1.414] shadow-2xl flex flex-col md:flex-row overflow-hidden">
            <div className="w-full md:w-1/3 bg-slate-900 text-white p-8 md:p-10 flex flex-col">
              <div className="mb-10 text-center md:text-left">
                <div className="w-20 h-20 bg-indigo-500 rounded-full mb-6 mx-auto md:mx-0 flex items-center justify-center font-black text-3xl shadow-lg">
                  {data.fullName?.charAt(0) || '?'}
                </div>
                <h1 className="text-lg font-black uppercase tracking-tighter leading-none mb-2">{data.fullName || 'NAME'}</h1>
                <p className="text-[9px] text-indigo-400 font-bold uppercase tracking-widest">{data.skills[0] || 'CREATIVE'}</p>
              </div>
              <section className="mb-10">
                <h3 className="text-[9px] font-black uppercase tracking-[0.2em] mb-4 text-indigo-400">Contact</h3>
                <div className="space-y-3 text-[10px] text-slate-300">
                  <a href={emailLink} className={`block ${linkClasses}`}>{data.email || 'hello@world.art'}</a>
                  <a href={telLink} className={`block ${linkClasses}`}>{data.phone || 'Phone'}</a>
                </div>
              </section>
              <section className="hidden md:block">
                <h3 className="text-[9px] font-black uppercase tracking-[0.2em] mb-6 text-indigo-400">Skills</h3>
                <div className="space-y-4">
                  {data.skills.map(s => (
                    <div key={s}>
                      <p className="text-[9px] font-bold mb-1">{s}</p>
                      <div className="w-full h-1 bg-slate-800 rounded-full"><div className="w-4/5 h-full bg-indigo-500 rounded-full"></div></div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
            <div className="w-full md:w-2/3 p-8 md:p-12 bg-white flex flex-col">
              <section className="mb-10">
                <h2 className="text-2xl font-black text-slate-900 mb-6 italic tracking-tighter">"Professional Summary"</h2>
                <p className="text-xs md:text-sm text-slate-600 leading-relaxed font-medium">{data.summary}</p>
              </section>
              <section>
                <h3 className="text-xs font-black uppercase tracking-widest mb-6 border-b-2 border-slate-900 pb-2">The Journey</h3>
                {data.experience.map((exp, i) => (
                  <div key={i} className="mb-6 relative pl-6 border-l border-slate-200">
                    <div className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-slate-900"></div>
                    <div className="flex justify-between items-start mb-1">
                      <h4 className="text-sm font-black text-slate-900">{exp.role}</h4>
                      <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">{exp.period}</span>
                    </div>
                    <p className="text-[11px] font-bold text-slate-400 mb-2">{exp.company}</p>
                    <p className="text-[11px] leading-relaxed text-slate-600">{exp.desc}</p>
                  </div>
                ))}
              </section>
            </div>
          </div>
        );
      default: // Modern
        return (
          <div className="w-full max-w-3xl bg-white aspect-[1/1.414] shadow-2xl p-8 md:p-12 border border-slate-200 rounded-sm overflow-hidden text-sm md:text-base">
            <header className="border-b-4 border-indigo-600 pb-6 mb-8">
              <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 mb-2 uppercase tracking-tight">{data.fullName || 'YOUR NAME'}</h1>
              <div className="flex text-xs md:text-sm text-slate-600 gap-4 md:gap-6 font-medium flex-wrap">
                <a href={emailLink} className={linkClasses}>{data.email || 'hello@modern.me'}</a>
                <span className="hidden md:inline text-indigo-600 font-bold">•</span>
                <a href={telLink} className={linkClasses}>{data.phone || 'Phone'}</a>
              </div>
            </header>
            <section className="mb-8">
              <h2 className="text-sm md:text-lg font-black text-indigo-600 uppercase tracking-[0.2em] mb-3">Professional Summary</h2>
              <p className="text-slate-700 leading-relaxed italic text-xs md:text-sm">{data.summary}</p>
            </section>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-12">
              <div className="md:col-span-8">
                <section>
                  <h2 className="text-sm md:text-lg font-black text-indigo-600 uppercase tracking-[0.2em] mb-6 border-b border-slate-100 pb-1">Experience</h2>
                  {data.experience.map((exp, i) => (
                    <div key={i} className="mb-8">
                      <div className="flex justify-between items-baseline mb-1">
                        <h3 className="font-black text-slate-900 text-sm md:text-base">{exp.role}</h3>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{exp.period}</span>
                      </div>
                      <p className="text-xs font-bold text-indigo-500 mb-3">{exp.company}</p>
                      <p className="text-xs text-slate-600 leading-relaxed">{exp.desc}</p>
                    </div>
                  ))}
                </section>
              </div>
              <div className="md:col-span-4">
                <section className="mb-10">
                  <h2 className="text-sm md:text-lg font-black text-indigo-600 uppercase tracking-[0.2em] mb-6 border-b border-slate-100 pb-1">Skills</h2>
                  <div className="flex flex-wrap gap-2">
                    {data.skills.map(s => <span key={s} className="text-[10px] font-black bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg border border-indigo-100 uppercase tracking-tighter">{s}</span>)}
                  </div>
                </section>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 relative">
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 bg-white p-6 rounded-3xl shadow-sm border border-slate-100 gap-4">
        <div className="text-center md:text-left">
          <h1 className="text-3xl font-black text-slate-900 tracking-tighter">Resume <span className="text-indigo-600">Architect</span></h1>
          <p className="text-slate-500 text-sm font-medium mt-1">AI-Powered Professional Profiles</p>
        </div>
        
        <div className="flex flex-wrap gap-2 justify-center">
          <div className="flex gap-2 bg-slate-50 p-1.5 rounded-2xl mr-2">
            <button
              onClick={() => setMode('edit')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 hover:scale-[1.05] active:scale-[0.95] ${mode === 'edit' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <Edit3 size={16} /> Editor
            </button>
            <button
              onClick={() => setMode('preview')}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 hover:scale-[1.05] active:scale-[0.95] ${mode === 'preview' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
            >
              <Eye size={16} /> Preview
            </button>
          </div>

          <div className="flex gap-2">
            <button 
              onClick={() => setShowImportModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-xs font-black hover:bg-indigo-100 hover:scale-[1.05] active:scale-[0.95] transition-all border border-indigo-100"
            >
              <FileUp size={16} /> Import
            </button>
            <div className="relative group">
              <button className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-black hover:bg-slate-800 hover:scale-[1.05] active:scale-[0.95] transition-all shadow-lg">
                <Download size={16} /> Export
              </button>
              <div className="absolute right-0 top-full mt-2 w-40 bg-white border border-slate-100 rounded-2xl shadow-2xl p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                <button onClick={handleDownloadPDF} className="w-full text-left px-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50 rounded-xl transition-all">Format: PDF</button>
                <button onClick={handleExportJSON} className="w-full text-left px-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-600 hover:bg-slate-50 rounded-xl transition-all">Format: JSON</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={`grid grid-cols-1 ${mode === 'edit' ? 'lg:grid-cols-2' : ''} gap-10 items-start pb-20`}>
        {mode === 'edit' ? (
          <div className="space-y-10 bg-white p-6 md:p-10 rounded-[2.5rem] border border-slate-100 shadow-2xl animate-in fade-in slide-in-from-left duration-500">
            <section>
              <h3 className="text-xs font-black uppercase tracking-[0.25em] text-indigo-500 mb-8 flex items-center gap-3">
                <span className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">01</span>
                Identity
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <input
                  type="text"
                  placeholder="Full Name"
                  className="w-full px-5 py-3.5 border border-slate-200 bg-slate-50 rounded-xl outline-none focus:border-indigo-500 focus:bg-white transition-all font-bold text-slate-700"
                  value={data.fullName}
                  onChange={e => setData({ ...data, fullName: e.target.value })}
                />
                <input
                  type="email"
                  placeholder="Email"
                  className="w-full px-5 py-3.5 border border-slate-200 bg-slate-50 rounded-xl outline-none focus:border-indigo-500 focus:bg-white transition-all font-bold text-slate-700"
                  value={data.email}
                  onChange={e => setData({ ...data, email: e.target.value })}
                />
              </div>
            </section>

            <section>
              <h3 className="text-xs font-black uppercase tracking-[0.25em] text-indigo-500 mb-8 flex items-center gap-3">
                <span className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">02</span>
                Objective
              </h3>
              <textarea
                placeholder="Brief professional summary..."
                className="w-full h-32 px-5 py-4 border border-slate-200 bg-slate-50 rounded-2xl outline-none focus:border-indigo-500 focus:bg-white resize-none transition-all font-medium leading-relaxed text-slate-700"
                value={data.summary}
                onChange={e => setData({ ...data, summary: e.target.value })}
              />
            </section>

            <section>
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-xs font-black uppercase tracking-[0.25em] text-indigo-500 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">03</span>
                  Experience
                </h3>
                <button onClick={addExp} className="bg-slate-900 text-white p-2 rounded-lg hover:bg-indigo-600 hover:scale-110 active:scale-95 transition-all shadow-md">
                  <Plus size={18} />
                </button>
              </div>
              <div className="space-y-6">
                {data.experience.map((exp, i) => (
                  <div key={i} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 relative group transition-all hover:border-indigo-100">
                    <input
                      placeholder="Company"
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-indigo-500 font-bold text-slate-700 mb-3"
                      value={exp.company}
                      onChange={e => {
                        const ex = [...data.experience];
                        ex[i].company = e.target.value;
                        setData({ ...data, experience: ex });
                      }}
                    />
                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <input
                        placeholder="Role"
                        className="px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-700"
                        value={exp.role}
                        onChange={e => {
                          const ex = [...data.experience];
                          ex[i].role = e.target.value;
                          setData({ ...data, experience: ex });
                        }}
                      />
                      <input
                        placeholder="Timeline"
                        className="px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-500"
                        value={exp.period}
                        onChange={e => {
                          const ex = [...data.experience];
                          ex[i].period = e.target.value;
                          setData({ ...data, experience: ex });
                        }}
                      />
                    </div>
                    <textarea
                      placeholder="Details..."
                      className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg resize-none h-24 text-sm font-medium text-slate-600"
                      value={exp.desc}
                      onChange={e => {
                        const ex = [...data.experience];
                        ex[i].desc = e.target.value;
                        setData({ ...data, experience: ex });
                      }}
                    />
                    <button 
                      onClick={() => setData({ ...data, experience: data.experience.filter((_, idx) => idx !== i) })}
                      className="absolute -top-2 -right-2 p-1.5 bg-white text-red-500 rounded-full border border-red-50 shadow-sm opacity-0 group-hover:opacity-100 transition-all hover:bg-red-50"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <div className="flex justify-center bg-slate-800 p-6 md:p-16 lg:p-20 rounded-[3rem] shadow-inner animate-in zoom-in-95 duration-700 overflow-x-auto">
            <div className="min-w-[320px] transform transition-transform duration-500 hover:scale-[1.01]">
              {renderTemplate()}
            </div>
          </div>
        )}

        {mode === 'edit' && (
          <div className="sticky top-24 space-y-10">
            <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -mr-10 -mt-10 blur-2xl group-hover:scale-150 transition-transform duration-1000"></div>
              <h3 className="text-2xl font-black mb-6 flex items-center gap-3">
                <Sparkles size={24} className="text-indigo-400" />
                AI Strategy
              </h3>
              <ul className="space-y-6">
                <li className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0 font-black text-indigo-400 border border-white/5">1</div>
                  <p className="text-slate-300 text-xs leading-relaxed">Focus on <span className="text-white font-bold">Action Verbs</span>: replacement of "I did" with "Orchestrated" or "Conceptualized".</p>
                </li>
                <li className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0 font-black text-indigo-400 border border-white/5">2</div>
                  <p className="text-slate-300 text-xs leading-relaxed">Ensure <span className="text-white font-bold">Keyword Density</span> matches your target industry found in Job Finder.</p>
                </li>
              </ul>
            </div>
            
            <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-xl">
              <h3 className="text-xs font-black uppercase tracking-[0.25em] text-indigo-500 mb-8 flex items-center gap-2">
                <Layout size={16} /> Technical Skills
              </h3>
              <div className="flex gap-2 mb-6">
                <input
                  placeholder="e.g. React.js"
                  className="flex-1 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-indigo-400 transition-all font-bold text-sm text-slate-700"
                  value={newSkill}
                  onChange={e => setNewSkill(e.target.value)}
                  onKeyPress={e => e.key === 'Enter' && addSkill()}
                />
                <button onClick={addSkill} className="p-3 bg-slate-900 text-white rounded-xl hover:bg-indigo-600 hover:scale-105 active:scale-95 transition-all shadow-md">
                  <Plus size={20} />
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {data.skills.map(s => (
                  <span 
                    key={s} 
                    className="px-4 py-2 bg-slate-50 text-slate-700 text-[10px] font-black uppercase tracking-widest rounded-lg flex items-center gap-2 group hover:bg-red-50 hover:text-red-600 transition-all cursor-pointer border border-slate-200" 
                    onClick={() => removeSkill(s)}
                  >
                    {s} <Trash2 size={10} className="opacity-40 group-hover:opacity-100" />
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {showImportModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4 animate-in fade-in">
          <div className="bg-white rounded-[2rem] shadow-3xl w-full max-w-xl overflow-hidden border border-slate-100">
            <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
                <Wand2 className="text-indigo-600" size={20} /> 
                Magic Import
              </h2>
              <button onClick={() => setShowImportModal(false)} className="text-slate-400 hover:text-red-500 transition-colors p-1.5 hover:bg-red-50 rounded-full">
                <Plus size={20} className="rotate-45" />
              </button>
            </div>
            <div className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <button 
                  onClick={() => jsonInputRef.current?.click()}
                  className="p-6 rounded-2xl border-2 border-dashed border-indigo-100 hover:border-indigo-400 bg-indigo-50/10 transition-all group flex flex-col items-center gap-2"
                >
                  <FileJson className="text-indigo-600" size={24} />
                  <span className="font-bold text-slate-800 text-xs">JSON Import</span>
                  <input type="file" ref={jsonInputRef} onChange={handleImportJSON} className="hidden" accept=".json" />
                </button>
                <div className="p-6 rounded-2xl bg-slate-50 flex items-center justify-center">
                  <p className="text-[10px] text-slate-400 font-bold text-center">AI extracts data from raw text below.</p>
                </div>
              </div>
              <textarea 
                className="w-full h-40 bg-slate-50 border border-slate-200 rounded-xl p-4 outline-none focus:border-indigo-500 focus:bg-white transition-all text-xs font-medium leading-relaxed resize-none shadow-inner"
                placeholder="Paste existing resume text..."
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
              />
              <button 
                onClick={handleMagicImport}
                disabled={!importText.trim() || isParsing}
                className="w-full py-4 bg-indigo-600 text-white rounded-xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all disabled:opacity-50"
              >
                {isParsing ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
                {isParsing ? 'Parsing...' : 'Apply Magic'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CVBuilder;
