import React, { useState, useEffect } from 'react';
import { FeedbackForm, Question, QuestionType, Department, Course } from '../types';
import { Plus, Trash2, Save, List, AlignLeft, Star, ArrowLeft, Calendar, Building, BookOpen, Settings, Check, GripVertical } from 'lucide-react';
import { mockBackend } from '../services/mockBackend';

interface FormBuilderProps {
    onCancel: () => void;
    initialData?: FeedbackForm;
}

const FORM_TYPES = [
    { id: 'course', label: 'Course Eval', color: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100' },
    { id: 'faculty', label: 'Faculty Review', color: 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100' },
    { id: 'infrastructure', label: 'Infrastructure', color: 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100' },
    { id: 'general', label: 'General Survey', color: 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100' }
];

export const FormBuilder: React.FC<FormBuilderProps> = ({ onCancel, initialData }) => {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [type, setType] = useState<FeedbackForm['formType']>('course');
  const [isAnon, setIsAnon] = useState(true);
  const [questions, setQuestions] = useState<Question[]>([]);
  
  const [status, setStatus] = useState<FeedbackForm['status']>('draft');
  const [openDate, setOpenDate] = useState('');
  const [closeDate, setCloseDate] = useState('');
  const [assignedDept, setAssignedDept] = useState('');
  const [assignedCourse, setAssignedCourse] = useState('');

  const [departments, setDepartments] = useState<Department[]>([]);
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
      const loadRefData = async () => {
          const [d, c] = await Promise.all([
              mockBackend.getAllDepartments(),
              mockBackend.getAllCourses()
          ]);
          setDepartments(d);
          setAllCourses(c);
      };
      loadRefData();
  }, []);

  useEffect(() => {
      if (initialData) {
          setTitle(initialData.title);
          setDesc(initialData.description);
          setType(initialData.formType);
          setIsAnon(initialData.anonymousEnabled);
          setQuestions(initialData.questions);
          setStatus(initialData.status);
          
          const fmtDate = (iso?: string) => iso ? new Date(iso).toISOString().slice(0, 16) : '';
          setOpenDate(fmtDate(initialData.openDate));
          setCloseDate(fmtDate(initialData.closeDate));
          
          setAssignedDept(initialData.assignedDepartmentId || '');
          setAssignedCourse(initialData.assignedCourseId || '');
      } else {
          setStatus('draft');
          const now = new Date();
          const localNow = new Date(now.getTime() - (now.getTimezoneOffset() * 60000));
          setOpenDate(localNow.toISOString().slice(0, 16));
          const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
          const localNext = new Date(nextMonth.getTime() - (nextMonth.getTimezoneOffset() * 60000));
          setCloseDate(localNext.toISOString().slice(0, 16));
      }
  }, [initialData]);

  const addQuestion = (qType: QuestionType) => {
    setQuestions([
      ...questions,
      {
        id: `q-${Date.now()}`,
        type: qType,
        text: '',
        options: qType === 'mcq' ? ['Option 1', 'Option 2'] : undefined
      }
    ]);
  };

  const updateQuestion = (id: string, field: keyof Question, value: any) => {
    setQuestions(questions.map(q => q.id === id ? { ...q, [field]: value } : q));
  };

  const removeQuestion = (id: string) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  const handleSubmit = async () => {
    if (!title.trim()) return alert("Please enter a form title.");
    if (questions.length === 0) return alert("Please add at least one question.");
    if (!openDate || !closeDate) return alert("Please set both open and close dates.");
    
    setLoading(true);
    try {
        const payload = {
            title,
            description: desc,
            formType: type,
            questions,
            anonymousEnabled: isAnon,
            openDate: new Date(openDate).toISOString(),
            closeDate: new Date(closeDate).toISOString(),
            status,
            assignedDepartmentId: assignedDept || undefined,
            assignedCourseId: assignedCourse || undefined
        };

        if (initialData) {
            await mockBackend.updateForm(initialData.id, payload);
            alert("Form updated successfully.");
        } else {
            await mockBackend.createForm(payload);
        }
        onCancel();
    } catch (e: any) {
        alert(e.message);
    } finally {
        setLoading(false);
    }
  };

  const filteredCourses = assignedDept 
    ? allCourses.filter(c => c.departmentId === assignedDept)
    : allCourses;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden max-w-5xl mx-auto">
      {/* Header */}
      <div className="p-6 border-b border-slate-100 bg-white flex justify-between items-center sticky top-0 z-20">
        <div className="flex items-center gap-4">
            <button onClick={onCancel} className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors">
                <ArrowLeft size={20} />
            </button>
            <div>
                <h2 className="text-xl font-bold text-slate-900">
                    {initialData ? `Edit Form (v${initialData.version})` : 'Create New Form'}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">Configure form details, logic, and schedule.</p>
            </div>
        </div>
        <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 bg-slate-50 p-1 rounded-lg border border-slate-200">
                 <span className="text-xs font-semibold text-slate-500 px-2">Status:</span>
                 <select 
                    value={status} 
                    onChange={e => setStatus(e.target.value as any)}
                    className={`py-1 px-2 rounded text-sm font-bold outline-none ${
                        status === 'open' ? 'text-green-600 bg-green-50' :
                        status === 'draft' ? 'text-yellow-600 bg-yellow-50' :
                        'text-slate-600 bg-slate-100'
                    }`}
                 >
                     <option value="draft">Draft</option>
                     <option value="open">Open</option>
                     <option value="closed">Closed</option>
                     <option value="archived">Archived</option>
                 </select>
             </div>
            <button 
                onClick={handleSubmit} 
                disabled={loading}
                className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl font-bold hover:bg-blue-600 shadow-lg shadow-slate-200 hover:shadow-blue-200 disabled:opacity-50 transition-all active:scale-95"
            >
                <Save size={18} />
                {loading ? 'Saving...' : 'Save Form'}
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 h-[calc(100vh-140px)]">
        
        {/* Left Sidebar: Settings */}
        <div className="lg:col-span-4 border-r border-slate-100 bg-slate-50/50 overflow-y-auto p-6 space-y-8 scrollbar-thin">
            
            {/* Basic Info */}
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-1.5">Form Title</label>
                    <input 
                        type="text" 
                        value={title} 
                        onChange={e => setTitle(e.target.value)} 
                        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-slate-800 font-medium transition-all" 
                        placeholder="e.g., Fall 2024 Course Evaluation" 
                    />
                </div>
                
                <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Category</label>
                    <div className="grid grid-cols-2 gap-2">
                        {FORM_TYPES.map(ft => (
                            <button
                                key={ft.id}
                                onClick={() => setType(ft.id as any)}
                                className={`px-3 py-2 rounded-lg border text-xs font-bold flex items-center justify-center gap-2 transition-all
                                    ${type === ft.id ? `ring-2 ring-offset-1 ring-blue-500 ${ft.color}` : 'bg-white border-slate-200 text-slate-500 hover:bg-white hover:border-blue-300'}
                                `}
                            >
                               {ft.label} {type === ft.id && <Check size={12} />}
                            </button>
                        ))}
                    </div>
                </div>

                <div>
                     <label className="block text-sm font-bold text-slate-700 mb-1.5">Instructions</label>
                     <textarea value={desc} onChange={e => setDesc(e.target.value)} className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl h-24 resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm" placeholder="Provide guidelines for the respondents..." />
                </div>
            </div>

            <hr className="border-slate-200" />

            {/* Logic & Schedule */}
            <div className="space-y-4">
                <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
                    <Settings size={16} className="text-slate-400"/> Configuration
                </div>
                
                <label className="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-xl cursor-pointer hover:border-blue-300 transition-colors">
                    <input type="checkbox" checked={isAnon} onChange={e => setIsAnon(e.target.checked)} className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 border-slate-300" />
                    <div>
                        <span className="block text-sm font-bold text-slate-700">Anonymous Submission</span>
                        <span className="block text-xs text-slate-400">Hide user identity in reports</span>
                    </div>
                </label>

                <div className="space-y-3">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wide">Start Date</label>
                        <div className="relative">
                            <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
                            <input 
                                type="datetime-local" 
                                value={openDate}
                                onChange={e => setOpenDate(e.target.value)}
                                className="w-full pl-10 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1 uppercase tracking-wide">End Date</label>
                        <div className="relative">
                            <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
                            <input 
                                type="datetime-local" 
                                value={closeDate}
                                onChange={e => setCloseDate(e.target.value)}
                                className="w-full pl-10 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                            />
                        </div>
                    </div>
                </div>
            </div>

            <hr className="border-slate-200" />

            {/* Assignments */}
            <div className="space-y-4">
                 <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
                    <Building size={16} className="text-slate-400"/> Target Audience
                </div>
                <div className="space-y-3">
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1">Department</label>
                        <select 
                            value={assignedDept} 
                            onChange={e => { setAssignedDept(e.target.value); setAssignedCourse(''); }}
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                        >
                            <option value="">-- All Departments --</option>
                            {departments.map(d => (
                                <option key={d.id} value={d.id}>{d.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-slate-500 mb-1">Course (Optional)</label>
                        <div className="relative">
                            <BookOpen size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
                            <select 
                                value={assignedCourse} 
                                onChange={e => setAssignedCourse(e.target.value)}
                                disabled={!assignedDept && allCourses.length > 20}
                                className="w-full pl-10 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white disabled:bg-slate-50 disabled:text-slate-400"
                            >
                                <option value="">-- All Courses --</option>
                                {filteredCourses.map(c => (
                                    <option key={c.id} value={c.id}>{c.code} - {c.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* Right Content: Question Editor */}
        <div className="lg:col-span-8 bg-slate-100/50 p-8 overflow-y-auto scrollbar-thin">
            <div className="max-w-3xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-slate-800 text-lg">Questions</h3>
                    <div className="flex bg-white p-1 rounded-lg border border-slate-200 shadow-sm">
                        <button onClick={() => addQuestion('rating')} className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-50 rounded-md text-xs font-bold text-slate-600 transition-colors"><Star size={14} className="text-yellow-500"/> Rating</button>
                        <div className="w-px bg-slate-200 my-1 mx-1"></div>
                        <button onClick={() => addQuestion('text')} className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-50 rounded-md text-xs font-bold text-slate-600 transition-colors"><AlignLeft size={14} className="text-blue-500"/> Text</button>
                        <div className="w-px bg-slate-200 my-1 mx-1"></div>
                        <button onClick={() => addQuestion('mcq')} className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-50 rounded-md text-xs font-bold text-slate-600 transition-colors"><List size={14} className="text-green-500"/> MCQ</button>
                    </div>
                </div>

                <div className="space-y-4 pb-20">
                    {questions.map((q, idx) => (
                        <div key={q.id} className="p-5 bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all group relative">
                            <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-transparent group-hover:bg-blue-500 rounded-l-xl transition-colors"></div>
                            
                            <div className="flex gap-4">
                                <div className="pt-2 cursor-move text-slate-300 hover:text-slate-500">
                                    <GripVertical size={20} />
                                </div>
                                
                                <div className="flex-1 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Question {idx + 1} • {q.type}</span>
                                        <button onClick={() => removeQuestion(q.id)} className="text-slate-400 hover:text-red-500 p-1.5 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={16} /></button>
                                    </div>
                                    
                                    <input 
                                        type="text" 
                                        value={q.text} 
                                        onChange={e => updateQuestion(q.id, 'text', e.target.value)}
                                        className="w-full bg-transparent text-lg font-medium border-b-2 border-transparent hover:border-slate-100 focus:border-blue-500 outline-none py-1 placeholder-slate-300 transition-colors"
                                        placeholder="Enter your question here..."
                                        autoFocus={!q.text}
                                    />
                                    
                                    {q.type === 'mcq' && (
                                        <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                                            <label className="block text-xs font-bold text-slate-500 mb-2">Options (Comma separated)</label>
                                            <input 
                                                type="text"
                                                value={q.options?.join(', ')}
                                                onChange={e => updateQuestion(q.id, 'options', e.target.value.split(',').map(s => s.trim()))}
                                                className="w-full text-sm px-3 py-2 bg-white border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                                placeholder="Good, Average, Bad"
                                            />
                                        </div>
                                    )}
                                    
                                    {q.type === 'rating' && (
                                        <div className="flex gap-2 opacity-50 pointer-events-none">
                                            {[1,2,3,4,5].map(n => <div key={n} className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-400">{n}</div>)}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                    
                    {questions.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-16 border-2 border-dashed border-slate-200 rounded-xl bg-white">
                            <div className="p-4 bg-blue-50 rounded-full text-blue-500 mb-3"><Plus size={24} /></div>
                            <p className="text-slate-500 font-medium">Start building your form</p>
                            <p className="text-slate-400 text-sm mt-1">Select a question type from the toolbar above</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};