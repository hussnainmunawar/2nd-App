
import React, { useState, useRef, useEffect } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { getCareerAdvice, analyzeCareerData, generateCareerRoadmap } from '../services/gemini';
import { Send, Loader2, Sparkles, ChevronRight, Compass, ArrowLeft, ArrowRight, ClipboardCheck, Zap, Target, Map, Heart } from 'lucide-react';

interface Question {
  id: number;
  text: string;
  type: 'choice' | 'text';
  options?: string[];
  category: 'background' | 'personality' | 'learning' | 'aspiration';
}

const assessmentQuestions: Question[] = [
  { id: 1, category: 'background', text: "Current level of education?", type: 'choice', options: ['High School', 'Undergraduate', 'Postgraduate', 'Self-taught'] },
  { id: 2, category: 'background', text: "Preferred academic area?", type: 'choice', options: ['STEM', 'Arts & Humanities', 'Business', 'Social Sciences'] },
  { id: 3, category: 'personality', text: "Social energy type?", type: 'choice', options: ['Extrovert', 'Introvert', 'Ambivert'] },
  { id: 4, category: 'learning', text: "Preferred learning style?", type: 'choice', options: ['Visualizing', 'Listening', 'Doing', 'Reading'] },
  { id: 5, category: 'personality', text: "Role in a team?", type: 'choice', options: ['The Visionary', 'The Manager', 'The Executor', 'The Mediator'] },
  { id: 6, category: 'personality', text: "Approach to complex problems?", type: 'choice', options: ['Logic & Data', 'Creative Intuition', 'Expert Advice', 'Rapid Prototyping'] },
  { id: 7, category: 'aspiration', text: "Long-term career motivation?", type: 'choice', options: ['Financial Freedom', 'Global Impact', 'Innovation', 'Work-Life Balance'] },
  { id: 8, category: 'aspiration', text: "Handling high-pressure?", type: 'choice', options: ['Laser Focus', 'Collaboration', 'Structure', 'Adapting'] },
  { id: 9, category: 'aspiration', text: "Goal for the next decade?", type: 'choice', options: ['Leading', 'Expertise', 'Founding', 'Mentoring'] },
  { id: 10, category: 'aspiration', text: "Describe a project you spent hours on without getting bored.", type: 'text' },
];

const CareerRoadmapVisual: React.FC<{ data: any }> = ({ data }) => {
  if (!data?.steps) return null;
  return (
    <div className="py-4 space-y-6 w-full">
      <h4 className="text-center font-black text-indigo-600 uppercase tracking-widest text-[10px] mb-4">{data.title}</h4>
      {data.steps.map((step: any, i: number) => (
        <div key={i} className="relative pl-12 animate-in fade-in slide-in-from-left duration-500" style={{ animationDelay: `${i * 100}ms` }}>
          {i !== data.steps.length - 1 && <div className="absolute left-[19px] top-10 bottom-[-24px] w-0.5 bg-indigo-100"></div>}
          <div className="absolute left-0 top-0 w-10 h-10 bg-white border border-indigo-100 rounded-xl flex items-center justify-center text-indigo-600 shadow-sm">
            {i === 0 ? <Zap size={16} /> : i === 1 ? <Target size={16} /> : i === 2 ? <Map size={16} /> : <Sparkles size={16} />}
          </div>
          <div>
            <span className="text-[9px] font-black uppercase text-slate-400 tracking-widest block mb-0.5">{step.phase}</span>
            <h5 className="font-bold text-slate-800 text-xs md:text-sm mb-2">{step.milestone}</h5>
            <div className="flex flex-wrap gap-1">
              {step.skills.map((skill: string, j: number) => (
                <span key={j} className="text-[8px] font-black bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded uppercase border border-indigo-100/50">{skill}</span>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

const CareerGuide: React.FC = () => {
  const [mode, setMode] = useState<'chat' | 'assessment'>('chat');
  const [messages, setMessages] = useState<{ role: 'model' | 'user'; content: string }[]>([
    { role: 'model', content: "Ready for strategic growth? Start the 10-step Deep Assessment or chat with me about your goals." }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [chartData, setChartData] = useState<any[]>([]);
  const [roadmap, setRoadmap] = useState<any>(null);
  const [view, setView] = useState<'radar' | 'roadmap'>('radar');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, currentQuestion]);

  const handleSend = async (overrideInput?: string) => {
    const text = overrideInput || input;
    if (!text.trim() || loading) return;
    const newMsgs = [...messages, { role: 'user' as const, content: text }];
    setMessages(newMsgs);
    setInput('');
    setLoading(true);
    try {
      const response = await getCareerAdvice(newMsgs);
      setMessages([...newMsgs, { role: 'model', content: response }]);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const nextQuestion = () => {
    if (currentQuestion < assessmentQuestions.length - 1) setCurrentQuestion(currentQuestion + 1);
    else finishAssessment();
  };

  const finishAssessment = async () => {
    setLoading(true);
    const summary = Object.entries(answers).map(([id, ans]) => `Q: ${assessmentQuestions.find(q => q.id === Number(id))?.text}\nA: ${ans}`).join('\n');
    try {
      const [adviceRes, analysisRes, roadmapRes] = await Promise.all([
        getCareerAdvice([{ role: 'user', content: `Assessment Results:\n${summary}\nProvide a roadmap.` }]),
        analyzeCareerData(Object.values(answers)),
        generateCareerRoadmap(Object.values(answers))
      ]);
      setMessages([{ role: 'model', content: adviceRes }]);
      if (analysisRes) setChartData(analysisRes);
      if (roadmapRes) { setRoadmap(roadmapRes); setView('roadmap'); }
      setMode('chat');
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-100px)] lg:h-[calc(100vh-120px)]">
      <div className="lg:col-span-8 flex flex-col bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden h-full">
        <div className="p-6 border-b border-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white"><Sparkles size={20} /></div>
            <div>
              <h2 className="text-lg font-black text-slate-800 tracking-tight">AI Counselor</h2>
              <span className="text-[9px] text-indigo-500 font-black uppercase tracking-widest">{mode === 'chat' ? 'Strategic Insight' : 'Deep Mapping'}</span>
            </div>
          </div>
          <button onClick={() => mode === 'chat' ? setMode('assessment') : setMode('chat')} className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg hover:scale-105 active:scale-95">
            {mode === 'chat' ? 'Start Assessment' : 'Exit'}
          </button>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          {mode === 'chat' ? (
            messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-5 rounded-2xl text-xs md:text-sm ${m.role === 'user' ? 'bg-indigo-600 text-white shadow-xl' : 'bg-slate-50 text-slate-700 border border-slate-100'}`}>
                  <div className="whitespace-pre-wrap leading-relaxed">{m.content}</div>
                </div>
              </div>
            ))
          ) : (
            <div className="h-full flex flex-col justify-center max-w-lg mx-auto py-4">
              <div className="mb-10">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest bg-indigo-50 px-3 py-1 rounded-full">{assessmentQuestions[currentQuestion].category}</span>
                  <span className="text-[10px] font-bold text-slate-400">Step {currentQuestion + 1} / 10</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-600 transition-all duration-700" style={{ width: `${((currentQuestion + 1) / 10) * 100}%` }}></div>
                </div>
              </div>
              <h2 className="text-xl md:text-2xl font-black text-slate-900 mb-10 text-center tracking-tight">{assessmentQuestions[currentQuestion].text}</h2>
              {assessmentQuestions[currentQuestion].type === 'choice' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {assessmentQuestions[currentQuestion].options?.map((opt) => (
                    <button key={opt} onClick={() => { setAnswers({ ...answers, [assessmentQuestions[currentQuestion].id]: opt }); setTimeout(nextQuestion, 300); }} className="p-4 rounded-xl border-2 border-slate-100 hover:border-indigo-600 hover:bg-indigo-50 transition-all text-left font-bold text-sm text-slate-700 active:scale-95">
                      {opt}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="space-y-6">
                  <textarea className="w-full h-32 p-5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:border-indigo-500 transition-all text-sm font-medium resize-none" placeholder="Elaborate..." value={answers[assessmentQuestions[currentQuestion].id] || ''} onChange={(e) => setAnswers({ ...answers, [assessmentQuestions[currentQuestion].id]: e.target.value })} />
                  <div className="flex justify-between gap-4">
                    <button onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))} className="p-4 text-slate-400 hover:text-slate-600"><ArrowLeft size={20} /></button>
                    <button onClick={nextQuestion} disabled={!answers[assessmentQuestions[currentQuestion].id]} className="flex-1 py-4 bg-indigo-600 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all disabled:opacity-30">Next Step</button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {mode === 'chat' && (
          <div className="p-6 bg-white border-t border-slate-50">
            <div className="relative flex items-center max-w-4xl mx-auto">
              <input type="text" className="w-full pl-6 pr-20 py-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-400 transition-all font-bold text-xs shadow-inner text-slate-700" placeholder="Discuss your future path..." value={input} onChange={(e) => setInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleSend()} />
              <button onClick={() => handleSend()} className="absolute right-1.5 p-3 bg-slate-900 text-white rounded-lg hover:bg-indigo-600 transition-all active:scale-90"><Send size={18} /></button>
            </div>
          </div>
        )}
      </div>

      <div className="lg:col-span-4 flex flex-col gap-6">
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-xl flex-1 flex flex-col min-h-[350px]">
          <div className="flex gap-2 p-1 bg-slate-50 rounded-xl mb-6">
            <button onClick={() => setView('radar')} className={`flex-1 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all ${view === 'radar' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`}>Aptitude</button>
            <button onClick={() => setView('roadmap')} className={`flex-1 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all ${view === 'roadmap' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400'}`} disabled={!roadmap}>Roadmap</button>
          </div>
          <div className="flex-1 flex items-center justify-center">
            {view === 'radar' ? (
              chartData.length > 0 ? (
                <div className="w-full h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                      <PolarGrid stroke="#e2e8f0" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 9, fontWeight: 900 }} />
                      <Radar name="Aptitude" dataKey="A" stroke="#4f46e5" strokeWidth={3} fill="#4f46e5" fillOpacity={0.15} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              ) : <div className="text-center p-6"><Compass className="mx-auto mb-4 text-slate-200" size={40} /><p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Assessment data required.</p></div>
            ) : <CareerRoadmapVisual data={roadmap} />}
          </div>
        </div>

        <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group">
          <div className="absolute -right-8 -top-8 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl group-hover:scale-150 transition-all duration-1000"></div>
          <h3 className="text-xl font-black mb-6 tracking-tight flex items-center gap-2">Synthesis <Sparkles className="text-indigo-400" size={18} /></h3>
          <ul className="space-y-3 relative z-10">
            {[ { label: 'Strategic Mindset', icon: <Target size={14} /> }, { label: 'Innovation Core', icon: <Zap size={14} /> }, { label: 'Social Value', icon: <Heart size={14} /> } ].map((item, i) => (
              <li key={i} className="flex items-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 hover:scale-[1.02] transition-all cursor-pointer group/item">
                <div className="w-8 h-8 bg-indigo-500/20 rounded-lg flex items-center justify-center text-indigo-400">{item.icon}</div>
                <span className="text-xs font-black tracking-tight">{item.label}</span>
                <ChevronRight size={14} className="ml-auto opacity-20 group-hover/item:opacity-100" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CareerGuide;
