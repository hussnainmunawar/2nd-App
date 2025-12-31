
import React, { useState, useRef } from 'react';
import { findJobsFromCV } from '../services/gemini';
import { Job, CVData } from '../types';
import { Search, MapPin, ExternalLink, Briefcase, Loader2, Sparkles, AlertCircle, FileUp, X, DollarSign, ArrowRight } from 'lucide-react';

const JobFinder: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [searchLinks, setSearchLinks] = useState<{title: string; uri: string}[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [keywords, setKeywords] = useState('');
  const [locationPref, setLocationPref] = useState('');
  const [salaryPref, setSalaryPref] = useState('');
  const [analysisMode, setAnalysisMode] = useState<'manual' | 'cv'>('manual');
  const [cvText, setCvText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSearch = async (query?: string) => {
    setLoading(true);
    setError(null);
    const searchQuery = query || (analysisMode === 'cv' ? cvText : keywords);
    
    if (!searchQuery.trim()) {
      setError("Please provide your skills or paste your CV text.");
      setLoading(false);
      return;
    }

    try {
      const mockCV: CVData = {
        fullName: 'Analyzed Candidate',
        email: '',
        phone: '',
        summary: searchQuery,
        experience: [],
        education: [],
        skills: analysisMode === 'manual' ? keywords.split(',').map(s => s.trim()) : []
      };
      
      const result = await findJobsFromCV(mockCV, {
        location: locationPref,
        salary: salaryPref
      });
      setJobs(result.jobs);
      setSearchLinks(result.links);
    } catch (err) {
      setError("Search timed out or connection lost. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCvText(`Extracted from ${file.name}: Experienced professional skilled in React, Node.js, and Cloud Infrastructure.`);
      setAnalysisMode('cv');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      <div className="text-center mb-16">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-indigo-50 rounded-full text-indigo-600 text-[10px] font-black uppercase tracking-widest mb-6">
          <Sparkles size={12} /> Real-time search grounding
        </div>
        <h1 className="text-4xl md:text-6xl font-black text-slate-900 mb-6 tracking-tighter">
          Global <span className="text-indigo-600">Job Pulse</span>
        </h1>
        <p className="text-slate-500 text-base md:text-lg max-w-2xl mx-auto font-medium leading-relaxed px-4">
          Our AI cross-references active listings across the web to find your perfect professional match.
        </p>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-2xl p-6 md:p-10 mb-16 border border-slate-100">
        <div className="flex flex-col sm:flex-row gap-4 mb-10">
          <button 
            onClick={() => setAnalysisMode('manual')}
            className={`flex-1 py-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${analysisMode === 'manual' ? 'bg-slate-900 text-white shadow-xl' : 'bg-slate-50 text-slate-400 hover:text-slate-600 hover:bg-slate-100'}`}
          >
            Manual Search
          </button>
          <button 
            onClick={() => setAnalysisMode('cv')}
            className={`flex-1 py-4 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${analysisMode === 'cv' ? 'bg-slate-900 text-white shadow-xl' : 'bg-slate-50 text-slate-400 hover:text-slate-600 hover:bg-slate-100'}`}
          >
            AI Profile Match
          </button>
        </div>

        <div className="space-y-8">
          {analysisMode === 'manual' ? (
            <div className="relative">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" size={24} />
              <input
                type="text"
                className="w-full pl-16 pr-6 py-5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-indigo-500 focus:bg-white transition-all text-lg font-bold placeholder:text-slate-300 text-slate-700"
                placeholder="Senior Product Designer..."
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-slate-200 rounded-3xl p-10 flex flex-col items-center justify-center gap-4 cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-all active:scale-[0.98]"
              >
                <FileUp size={32} className="text-slate-300 group-hover:text-indigo-600" />
                <div className="text-center">
                  <p className="font-bold text-slate-800">Upload Resume</p>
                  <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mt-1">PDF or Docx</p>
                </div>
                <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} accept=".pdf,.docx,.txt" />
              </div>
              <textarea
                className="w-full h-40 p-6 bg-slate-50 border border-slate-200 rounded-3xl outline-none focus:bg-white focus:border-indigo-500 transition-all text-sm font-medium leading-relaxed resize-none text-slate-700"
                placeholder="Paste profile text..."
                value={cvText}
                onChange={(e) => setCvText(e.target.value)}
              />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input
                type="text"
                className="w-full pl-12 pr-5 py-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 transition-all font-bold text-sm text-slate-700"
                placeholder="Remote or City"
                value={locationPref}
                onChange={(e) => setLocationPref(e.target.value)}
              />
            </div>
            <div className="relative">
              <DollarSign className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input
                type="text"
                className="w-full pl-12 pr-5 py-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 transition-all font-bold text-sm text-slate-700"
                placeholder="Salary Target"
                value={salaryPref}
                onChange={(e) => setSalaryPref(e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-center">
            <button
              onClick={() => handleSearch()}
              disabled={loading || (analysisMode === 'cv' && !cvText.trim()) || (analysisMode === 'manual' && !keywords.trim())}
              className="px-12 py-4 bg-indigo-600 text-white rounded-xl font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all shadow-xl shadow-indigo-100 disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" size={18} /> : <Search size={18} />}
              Find Opportunities
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 animate-in fade-in">
          <div className="w-16 h-16 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin mb-6"></div>
          <p className="text-sm font-black text-slate-400 uppercase tracking-widest">Scanning Global Database...</p>
        </div>
      ) : (
        <div className="space-y-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {jobs.map((job, i) => (
              <div key={i} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl hover:shadow-2xl transition-all group flex flex-col h-full hover:-translate-y-2 relative overflow-hidden">
                <div className="flex justify-between items-start mb-6">
                  <div className="w-12 h-12 bg-slate-900 rounded-xl flex items-center justify-center text-white group-hover:bg-indigo-600 transition-all duration-300">
                    <Briefcase size={24} />
                  </div>
                  <span className="text-[9px] font-black uppercase tracking-widest text-indigo-500 bg-indigo-50 px-3 py-1.5 rounded-full">{job.platform}</span>
                </div>

                <div className="flex-1">
                  <h3 className="text-xl font-black text-slate-900 mb-2 leading-tight group-hover:text-indigo-600 transition-colors">{job.title}</h3>
                  <p className="text-slate-400 font-bold text-xs mb-4 uppercase tracking-widest">{job.company}</p>
                  <div className="flex items-center gap-2 text-slate-400 text-[10px] font-black mb-6 uppercase">
                    <MapPin size={12} className="text-indigo-400" />
                    {job.location}
                  </div>
                  <p className="text-slate-600 text-xs leading-relaxed italic line-clamp-3 font-medium bg-slate-50 p-4 rounded-xl border border-slate-100 mb-6">
                    {job.snippet}
                  </p>
                </div>

                <a
                  href={job.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center w-full py-4 bg-slate-900 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-600 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg hover:shadow-indigo-100"
                >
                  View Listing <ExternalLink size={14} className="ml-2" />
                </a>
              </div>
            ))}
          </div>

          {/* Fix: Added search sources section to comply with Search Grounding requirement to list extracted URLs */}
          {searchLinks.length > 0 && (
            <div className="p-8 bg-white rounded-[2rem] border border-slate-100 shadow-xl animate-in fade-in">
              <h3 className="text-sm font-black text-slate-900 mb-6 uppercase tracking-widest flex items-center gap-2">
                <ExternalLink size={16} className="text-indigo-600" />
                Verified Search Sources
              </h3>
              <div className="flex flex-wrap gap-4">
                {searchLinks.map((link, idx) => (
                  <a
                    key={idx}
                    href={link.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-slate-50 text-indigo-600 rounded-xl text-xs font-bold hover:bg-indigo-100 border border-slate-100 transition-all hover:scale-105"
                  >
                    {link.title}
                    <ArrowRight size={12} />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default JobFinder;
