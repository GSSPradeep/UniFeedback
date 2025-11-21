
import React, { useState } from 'react';
import { mockBackend } from '../services/mockBackend';
import { User } from '../types';
import { Building, ArrowRight, GraduationCap, ShieldCheck, Lock } from 'lucide-react';
import { SEED_USERS } from '../constants';

export const Login = ({ setUser }: { setUser: (u: User) => void }) => {
  const [email, setEmail] = useState('student1@uni.local');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Note: password is unused in mockBackend but required for firebaseBackend
      const u = await mockBackend.login(email, password);
      setUser(u);
    } catch (err) {
      alert("Login failed: " + (err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-6 relative overflow-hidden">
        {/* Background Decorative Elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
            <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-5xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col md:flex-row z-10 relative">
            
            {/* Left Side: Brand */}
            <div className="md:w-5/12 bg-slate-50 p-12 flex flex-col justify-between border-r border-slate-100">
                <div>
                    <div className="flex items-center gap-3 text-blue-700 mb-8">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <Building size={28} />
                        </div>
                        <span className="text-2xl font-bold tracking-tight">UniFeedback</span>
                    </div>
                    <h2 className="text-3xl font-extrabold text-slate-900 mb-4 leading-tight">
                        Speak up. We Listen. Together we Improve
                    </h2>
                    <p className="text-slate-500 leading-relaxed">
                        A secure, anonymous, and efficient platform for students and faculty to share insights and improve the academic experience.
                    </p>
                </div>
                
                <div className="space-y-4 mt-8">
                    <div className="flex items-center gap-3 text-slate-600">
                        <div className="w-8 h-8 rounded-full bg-green-100 text-green-600 flex items-center justify-center"><ShieldCheck size={16} /></div>
                        <span className="text-sm font-medium">100% Anonymous Submissions</span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-600">
                        <div className="w-8 h-8 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center"><GraduationCap size={16} /></div>
                        <span className="text-sm font-medium">Faculty & Course Analytics</span>
                    </div>
                </div>
            </div>

            {/* Right Side: Form */}
            <div className="md:w-7/12 p-12 bg-white">
                <div className="max-w-sm mx-auto">
                    <h3 className="text-2xl font-bold text-slate-800 mb-1">Welcome Back</h3>
                    <p className="text-slate-500 mb-8">Please sign in to access your dashboard.</p>

                    <form onSubmit={handleLogin} className="space-y-5">
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Email Address</label>
                            <div className="relative">
                                <input 
                                    type="email" 
                                    value={email} 
                                    onChange={e => setEmail(e.target.value)}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all text-slate-800 font-medium"
                                    placeholder="you@university.edu"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Password</label>
                            <div className="relative">
                                <input 
                                    type="password" 
                                    value={password} 
                                    onChange={e => setPassword(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all text-slate-800 font-medium"
                                    placeholder="••••••••"
                                />
                                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            </div>
                            <p className="text-xs text-slate-400 mt-1.5">Use any password for demo mode.</p>
                        </div>

                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full py-3.5 bg-blue-600 text-white rounded-xl font-bold shadow-lg shadow-blue-200 hover:bg-blue-700 hover:shadow-blue-300 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-[0.98]"
                        >
                            {loading ? 'Signing In...' : <><span className="text-base">Sign In</span> <ArrowRight size={18} /></>}
                        </button>
                    </form>

                    <div className="mt-10 pt-6 border-t border-slate-100">
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-4">Quick Demo Access</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {SEED_USERS.map(u => (
                                <button 
                                    key={u.uid} 
                                    onClick={() => { setEmail(u.email); setPassword('password123'); }}
                                    className="text-left px-3 py-2 text-sm rounded-lg border border-slate-100 hover:border-blue-200 hover:bg-blue-50 transition-colors flex flex-col group"
                                >
                                    <span className="font-semibold text-slate-700 group-hover:text-blue-700">{u.name}</span>
                                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wide">{u.role}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
};
