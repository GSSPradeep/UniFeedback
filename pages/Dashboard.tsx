import React, { useEffect, useState } from 'react';
import { User, UserRole, FeedbackForm } from '../types';
import { mockBackend } from '../services/mockBackend';
import { Link } from 'react-router-dom';
import { FileText, Clock, Activity, Users, CheckCircle, PieChart as PieIcon, TrendingUp, BarChart2, ArrowRight, Calendar } from 'lucide-react';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
    AreaChart, Area, PieChart, Pie, Cell, Legend 
} from 'recharts';

const StudentDashboard = ({ user }: { user: User }) => {
    const [forms, setForms] = useState<FeedbackForm[]>([]);
    const [history, setHistory] = useState<any[]>([]);

    useEffect(() => {
        mockBackend.getForms({ status: 'open' }).then(setForms);
        const localHistory = JSON.parse(localStorage.getItem('my_submissions') || '[]');
        setHistory(localHistory);
    }, []);

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Welcome, {user.name.split(' ')[0]} 👋</h1>
                    <p className="text-slate-500">Here are the active feedback forms assigned to you.</p>
                </div>
            </div>
            
            {/* Active Forms Grid */}
            <div>
                <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Active Forms</h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {forms.length === 0 && (
                        <div className="col-span-full p-8 bg-white rounded-xl border border-dashed border-slate-300 text-center text-slate-500">
                            No active feedback forms available at the moment.
                        </div>
                    )}
                    {forms.map(form => (
                        <div key={form.id} className="group bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-200 flex flex-col overflow-hidden">
                            <div className={`h-2 w-full ${form.formType === 'course' ? 'bg-blue-500' : 'bg-purple-500'}`} />
                            <div className="p-6 flex-1 flex flex-col">
                                <div className="flex items-start justify-between mb-4">
                                    <div className={`p-2.5 rounded-xl ${form.formType === 'course' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`}>
                                        <FileText size={20} />
                                    </div>
                                    {form.anonymousEnabled && (
                                        <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-wide bg-green-100 text-green-700 rounded-full">
                                            Anonymous
                                        </span>
                                    )}
                                </div>
                                <h3 className="font-bold text-lg text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">{form.title}</h3>
                                <p className="text-sm text-slate-500 mb-6 line-clamp-2 flex-1">{form.description}</p>
                                
                                <div className="flex items-center text-xs font-medium text-slate-400 mb-5 bg-slate-50 p-2 rounded-lg">
                                    <Clock size={14} className="mr-1.5" />
                                    <span>Closes: {new Date(form.closeDate).toLocaleDateString()}</span>
                                </div>
                                
                                <Link to={`/feedback/${form.id}`} className="flex items-center justify-center w-full py-2.5 bg-slate-900 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors text-sm group-active:scale-[0.98]">
                                    Start Feedback <ArrowRight size={16} className="ml-2" />
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* History */}
            <div className="pt-4">
                 <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Recent Submissions</h2>
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-100">
                                <tr>
                                    <th className="px-6 py-4">Form Title</th>
                                    <th className="px-6 py-4">Date Submitted</th>
                                    <th className="px-6 py-4">Tracking ID</th>
                                    <th className="px-6 py-4 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {history.length === 0 ? (
                                    <tr><td colSpan={4} className="p-8 text-center text-slate-400">No submissions found on this device.</td></tr>
                                ) : (
                                    history.map((sub, i) => (
                                        <tr key={i} className="hover:bg-slate-50 transition-colors">
                                            <td className="px-6 py-4 font-medium text-slate-800">{sub.title}</td>
                                            <td className="px-6 py-4 text-slate-500 flex items-center gap-2">
                                                <Calendar size={14} />
                                                {new Date(sub.date).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4 text-slate-500 font-mono text-xs">{sub.submissionId.substring(0,8)}...</td>
                                            <td className="px-6 py-4 text-right">
                                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">
                                                    <CheckCircle size={12} /> Submitted
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

const ManagementDashboard = ({ role }: { role: UserRole }) => {
    const [stats, setStats] = useState<any>(null);

    useEffect(() => {
        mockBackend.getStats().then(setStats);
    }, []);

    if (!stats) return <div className="p-8 flex items-center justify-center text-slate-400">Loading analytics...</div>;

    const COLORS = ['#3b82f6', '#8b5cf6', '#f59e0b', '#10b981', '#ef4444'];

    const StatCard = ({ icon: Icon, label, value, color, sublabel }: any) => (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-start justify-between hover:shadow-md transition-shadow">
            <div>
                <p className="text-sm font-medium text-slate-500 mb-1">{label}</p>
                <h3 className="text-3xl font-bold text-slate-800 tracking-tight">{value}</h3>
                {sublabel && <p className="text-xs text-slate-400 mt-2">{sublabel}</p>}
            </div>
            <div className={`p-3 rounded-xl ${color}`}>
                <Icon size={24} />
            </div>
        </div>
    );

    return (
        <div className="space-y-8">
             <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">{role} Overview</h1>
                    <p className="text-slate-500">Analytics and performance metrics for your institution.</p>
                </div>
                <Link to="/forms" className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-blue-600 shadow-lg shadow-slate-200 transition-all">
                    <FileText size={18} /> Manage Forms
                </Link>
             </div>
             
             {/* Stats Grid */}
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    icon={FileText} 
                    label="Total Forms" 
                    value={stats.totalForms} 
                    color="bg-blue-50 text-blue-600" 
                    sublabel="+2 new this week"
                />
                <StatCard 
                    icon={Activity} 
                    label="Total Responses" 
                    value={stats.totalResponses} 
                    color="bg-green-50 text-green-600" 
                    sublabel="12% increase vs last month"
                />
                <StatCard 
                    icon={Users} 
                    label="Active Users" 
                    value={stats.activeUsers} 
                    color="bg-purple-50 text-purple-600" 
                    sublabel="Across all departments"
                />
                <StatCard 
                    icon={PieIcon} 
                    label="Avg Completion" 
                    value="87%" 
                    color="bg-orange-50 text-orange-600" 
                    sublabel="Completion rate is healthy"
                />
             </div>

             {/* Charts Row 1 */}
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Trend Chart */}
                <div className="lg:col-span-2 bg-white p-6 rounded-xl border border-slate-200 shadow-sm min-h-[400px] flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                Response Trends
                            </h3>
                            <p className="text-sm text-slate-500">Daily submission volume over the last 14 days.</p>
                        </div>
                        <div className="p-2 bg-slate-50 rounded-lg">
                            <TrendingUp size={20} className="text-blue-500" />
                        </div>
                    </div>
                    <div className="flex-1">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={stats.responseTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorResp" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                                <Tooltip 
                                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px'}}
                                />
                                <Area type="monotone" dataKey="responses" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorResp)" activeDot={{r: 6, fill: '#2563eb', strokeWidth: 0}} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Pie Chart: Form Types */}
                <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm min-h-[400px] flex flex-col">
                    <h3 className="font-bold text-slate-800 mb-1">Feedback Types</h3>
                    <p className="text-sm text-slate-500 mb-6">Distribution of form categories.</p>
                    <div className="flex-1">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={stats.formsByType}
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {stats.formsByType.map((entry: any, index: number) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                                <Legend verticalAlign="bottom" height={36} iconType="circle" />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
             </div>

             {/* Charts Row 2 */}
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 {/* Bar Chart: User Role Distribution */}
                 <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm min-h-[350px] flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                             <h3 className="font-bold text-slate-800">User Demographics</h3>
                             <p className="text-sm text-slate-500">Active users by role.</p>
                        </div>
                         <Users size={20} className="text-purple-500" />
                    </div>
                    <div className="flex-1">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stats.usersByRole} layout="vertical" margin={{left: 0, right: 20, bottom: 0, top: 0}}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} width={100} tick={{fontSize: 12, fill: '#64748b'}} />
                                <Tooltip 
                                    cursor={{fill: '#f8fafc'}}
                                    contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                                />
                                <Bar dataKey="value" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={20}>
                                    {stats.usersByRole.map((entry: any, index: number) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                 </div>
                 
                 {/* Bar Chart: Status */}
                 <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm min-h-[350px] flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="font-bold text-slate-800">Form Status</h3>
                            <p className="text-sm text-slate-500">Lifecycle of current forms.</p>
                        </div>
                        <BarChart2 size={20} className="text-green-500" />
                    </div>
                    <div className="flex-1">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stats.formsByStatus}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} tickFormatter={(value) => value.charAt(0).toUpperCase() + value.slice(1)} />
                                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                                <Bar dataKey="value" fill="#10b981" radius={[6, 6, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                 </div>
             </div>
        </div>
    );
};

export const Dashboard = ({ user }: { user: User }) => {
    if (user.role === UserRole.Student) return <StudentDashboard user={user} />;
    return <ManagementDashboard role={user.role} />;
};