import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { mockBackend } from '../services/mockBackend';
import { FeedbackForm } from '../types';
import { ChevronLeft, ChevronRight, CheckCircle, Lock, AlertCircle } from 'lucide-react';

export const FeedbackFormViewer = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<FeedbackForm | null>(null);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const QUESTIONS_PER_PAGE = 3;

  useEffect(() => {
    const load = async () => {
        const allForms = await mockBackend.getForms();
        const found = allForms.find(f => f.id === id);
        setForm(found || null);
        const saved = localStorage.getItem(`draft_${id}`);
        if (saved) setAnswers(JSON.parse(saved));
        setLoading(false);
    };
    load();
  }, [id]);

  const handleAnswer = (qid: string, val: any) => {
      const newAnswers = { ...answers, [qid]: val };
      setAnswers(newAnswers);
      localStorage.setItem(`draft_${id}`, JSON.stringify(newAnswers));
  };

  const handleSubmit = async () => {
      if (!form) return;
      setSubmitting(true);
      const submissionId = crypto.randomUUID();
      await mockBackend.submitResponse({
          formId: form.id,
          answers,
          isAnonymous: form.anonymousEnabled,
          submissionId
      });
      localStorage.removeItem(`draft_${id}`);
      const history = JSON.parse(localStorage.getItem('my_submissions') || '[]');
      history.push({
          formId: form.id,
          title: form.title,
          date: new Date().toISOString(),
          submissionId,
          isAnonymous: form.anonymousEnabled
      });
      localStorage.setItem('my_submissions', JSON.stringify(history));
      setSubmitting(false);
      alert('Feedback submitted successfully!');
      navigate('/dashboard');
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-slate-400">Loading form...</div>;
  if (!form) return <div className="min-h-screen flex flex-col items-center justify-center text-slate-500"><AlertCircle size={48} className="mb-4 text-red-400"/>Form not found or closed.</div>;

  const totalPages = Math.ceil(form.questions.length / QUESTIONS_PER_PAGE);
  const currentQuestions = form.questions.slice(page * QUESTIONS_PER_PAGE, (page + 1) * QUESTIONS_PER_PAGE);

  return (
    <div className="max-w-3xl mx-auto my-8">
        {/* Card Container */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
            
            {/* Header */}
            <div className="bg-slate-900 p-8 text-white relative overflow-hidden">
                 <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                <div className="relative z-10">
                    <div className="flex items-start justify-between mb-4">
                        <h1 className="text-3xl font-bold tracking-tight">{form.title}</h1>
                        {form.anonymousEnabled && (
                            <div className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-full text-xs font-medium backdrop-blur-md border border-white/10 text-green-300">
                                <Lock size={12} /> Anonymous
                            </div>
                        )}
                    </div>
                    <p className="text-slate-300 text-lg leading-relaxed max-w-2xl">{form.description}</p>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="h-1.5 bg-slate-100 w-full">
                <div className="h-full bg-blue-600 transition-all duration-500 ease-out" style={{ width: `${((page + 1) / totalPages) * 100}%` }} />
            </div>

            {/* Questions Area */}
            <div className="p-8 md:p-10 min-h-[400px] space-y-10">
                {currentQuestions.map((q, idx) => (
                    <div key={q.id} className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500 fill-mode-backwards" style={{animationDelay: `${idx * 100}ms`}}>
                        <label className="block text-xl font-medium text-slate-800">
                            <span className="text-slate-400 mr-2 font-normal text-lg">{page * QUESTIONS_PER_PAGE + idx + 1}.</span>
                            {q.text}
                        </label>
                        
                        {q.type === 'text' && (
                            <textarea 
                                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all min-h-[120px] text-slate-700 text-lg placeholder:text-slate-400"
                                value={answers[q.id] || ''}
                                onChange={e => handleAnswer(q.id, e.target.value)}
                                placeholder="Type your answer here..."
                            />
                        )}

                        {q.type === 'rating' && (
                            <div className="flex flex-wrap gap-3">
                                {[1, 2, 3, 4, 5].map(num => (
                                    <button
                                        key={num}
                                        onClick={() => handleAnswer(q.id, num)}
                                        className={`w-14 h-14 rounded-xl flex items-center justify-center text-xl font-bold transition-all duration-200 border-2 
                                            ${answers[q.id] === num 
                                                ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200 scale-110' 
                                                : 'bg-white border-slate-200 text-slate-500 hover:border-blue-300 hover:bg-blue-50'
                                            }`}
                                    >
                                        {num}
                                    </button>
                                ))}
                                <div className="w-full mt-2 flex items-center text-sm font-medium text-slate-400">
                                    <span>1 = Poor</span>
                                    <div className="flex-1 mx-4 h-px bg-slate-200"></div>
                                    <span>5 = Excellent</span>
                                </div>
                            </div>
                        )}

                        {q.type === 'mcq' && (
                            <div className="space-y-3 max-w-md">
                                {q.options?.map(opt => (
                                    <label key={opt} className={`group flex items-center gap-4 p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${answers[q.id] === opt ? 'border-blue-500 bg-blue-50/50' : 'border-slate-200 hover:border-blue-200 hover:bg-slate-50'}`}>
                                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${answers[q.id] === opt ? 'border-blue-600' : 'border-slate-300 group-hover:border-blue-400'}`}>
                                            {answers[q.id] === opt && <div className="w-3 h-3 rounded-full bg-blue-600" />}
                                        </div>
                                        <input 
                                            type="radio" 
                                            name={q.id} 
                                            value={opt}
                                            checked={answers[q.id] === opt}
                                            onChange={() => handleAnswer(q.id, opt)}
                                            className="hidden"
                                        />
                                        <span className={`text-lg ${answers[q.id] === opt ? 'text-blue-900 font-medium' : 'text-slate-600'}`}>{opt}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Footer */}
            <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
                <button 
                    onClick={() => setPage(p => Math.max(0, p - 1))} 
                    disabled={page === 0}
                    className="flex items-center gap-2 px-5 py-2.5 text-slate-600 font-medium disabled:opacity-30 hover:bg-white hover:shadow-sm rounded-xl transition-all"
                >
                    <ChevronLeft size={20} /> Previous
                </button>

                <span className="text-sm font-semibold text-slate-400">Step {page + 1} of {totalPages}</span>

                {page === totalPages - 1 ? (
                    <button 
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="flex items-center gap-2 px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-blue-600 hover:shadow-lg hover:shadow-blue-200 shadow-slate-200 transition-all transform active:scale-95 disabled:opacity-70 disabled:transform-none"
                    >
                    {submitting ? 'Sending...' : <><CheckCircle size={20}/> Submit Feedback</>}
                    </button>
                ) : (
                    <button 
                        onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                        className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all"
                    >
                        Next <ChevronRight size={20} />
                    </button>
                )}
            </div>
        </div>
    </div>
  );
};