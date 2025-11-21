
import React, { useState, useEffect } from 'react';
import { User, UserRole } from '../../types';
import { mockBackend } from '../../services/mockBackend';
import { Search, Shield, Edit2, Save, X, UserPlus, Plus, Upload } from 'lucide-react';

export const UserManagement = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    
    // Search State
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');

    // Track which user is being edited { uid: string, role: UserRole }
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editRole, setEditRole] = useState<UserRole | null>(null);

    // Add User Modal State
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newUser, setNewUser] = useState({ name: '', email: '', role: UserRole.Student });
    const [isCreating, setIsCreating] = useState(false);

    // Batch Add Modal State
    const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
    const [batchText, setBatchText] = useState('');
    const [batchResult, setBatchResult] = useState<{success: number, failed: number, errors: string[]} | null>(null);

    useEffect(() => {
        loadUsers();
    }, []);

    // Debounce logic: Update filtered term 300ms after user stops typing
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearch(search);
        }, 300);

        return () => {
            clearTimeout(handler);
        };
    }, [search]);

    const loadUsers = async () => {
        setLoading(true);
        const data = await mockBackend.getAllUsers();
        setUsers(data);
        setLoading(false);
    };

    const handleSaveRole = async (uid: string) => {
        if (!editRole) return;
        try {
            await mockBackend.updateUserRole(uid, editRole);
            setUsers(users.map(u => u.uid === uid ? { ...u, role: editRole } : u));
            setEditingId(null);
            setEditRole(null);
        } catch (e) {
            alert('Failed to update role');
        }
    };

    const handleAddUser = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newUser.name || !newUser.email) return;
        setIsCreating(true);
        try {
            await mockBackend.createUser(newUser);
            await loadUsers(); // Refresh list
            setIsAddModalOpen(false);
            setNewUser({ name: '', email: '', role: UserRole.Student });
            alert('User created successfully');
        } catch (e: any) {
            alert(e.message);
        } finally {
            setIsCreating(false);
        }
    };

    const handleBatchSubmit = async () => {
        if (!batchText.trim()) return;
        setIsCreating(true);
        
        try {
            const lines = batchText.split('\n').filter(l => l.trim());
            const parsedUsers: any[] = [];
            
            for (const line of lines) {
                const parts = line.split(',').map(s => s.trim());
                if (parts.length >= 3) {
                    const [emailRaw, name, roleRaw] = parts;
                    
                    // Normalize role input (e.g. "student" -> "Student") to match UserRole enum
                    const normalizedRole = roleRaw.charAt(0).toUpperCase() + roleRaw.slice(1).toLowerCase();

                    if (Object.values(UserRole).includes(normalizedRole as UserRole)) {
                        parsedUsers.push({ email: emailRaw, name, role: normalizedRole as UserRole });
                    }
                }
            }
            
            if (parsedUsers.length === 0) {
                alert("No valid lines found. Format: Email, Name, Role (e.g., 'jane@uni.edu, Jane Doe, Student')");
                setIsCreating(false);
                return;
            }

            const result = await mockBackend.createUsersBatch(parsedUsers);
            setBatchResult(result);
            await loadUsers();
            setBatchText('');
        } catch (e: any) {
            alert("Batch operation failed: " + e.message);
        } finally {
            setIsCreating(false);
        }
    };

    const startEdit = (user: User) => {
        setEditingId(user.uid);
        setEditRole(user.role);
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditRole(null);
    };

    const filteredUsers = users.filter(u => 
        u.name.toLowerCase().includes(debouncedSearch.toLowerCase()) || 
        u.email.toLowerCase().includes(debouncedSearch.toLowerCase())
    );

    if (loading) return <div>Loading users...</div>;

    return (
        <div className="space-y-6 relative">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-slate-800">User Management</h1>
                <div className="flex items-center gap-4">
                    <div className="relative hidden sm:block">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                            type="text" 
                            placeholder="Search users..." 
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="pl-10 pr-10 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none w-64 transition-all"
                        />
                        {search && (
                            <button 
                                onClick={() => setSearch('')}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>
                    <button 
                        onClick={() => { setBatchResult(null); setIsBatchModalOpen(true); }}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 font-medium shadow-sm transition-colors"
                    >
                        <Upload size={18} /> <span className="hidden sm:inline">Batch Add</span>
                    </button>
                    <button 
                        onClick={() => setIsAddModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm transition-colors"
                    >
                        <UserPlus size={18} /> Add User
                    </button>
                </div>
            </div>

            {/* User List Table */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-medium">
                        <tr>
                            <th className="px-6 py-4">Name</th>
                            <th className="px-6 py-4">Email</th>
                            <th className="px-6 py-4">Role</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredUsers.map(user => (
                            <tr key={user.uid} className="hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4 font-medium text-slate-800">{user.name}</td>
                                <td className="px-6 py-4 text-slate-500">{user.email}</td>
                                <td className="px-6 py-4">
                                    {editingId === user.uid ? (
                                        <select 
                                            value={editRole || user.role} 
                                            onChange={(e) => setEditRole(e.target.value as UserRole)}
                                            className="px-2 py-1 border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                        >
                                            {Object.values(UserRole).map(role => (
                                                <option key={role} value={role}>{role}</option>
                                            ))}
                                        </select>
                                    ) : (
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium
                                            ${user.role === 'Admin' ? 'bg-purple-100 text-purple-700' : 
                                              user.role === 'Student' ? 'bg-green-100 text-green-700' : 
                                              'bg-blue-100 text-blue-700'}`}>
                                            <Shield size={12} /> {user.role}
                                        </span>
                                    )}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    {editingId === user.uid ? (
                                        <div className="flex justify-end gap-2">
                                            <button onClick={() => handleSaveRole(user.uid)} className="p-1 text-green-600 hover:bg-green-50 rounded"><Save size={18} /></button>
                                            <button onClick={cancelEdit} className="p-1 text-slate-400 hover:bg-slate-100 rounded"><X size={18} /></button>
                                        </div>
                                    ) : (
                                        <button onClick={() => startEdit(user)} className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors">
                                            <Edit2 size={18} />
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {filteredUsers.length === 0 && (
                            <tr>
                                <td colSpan={4} className="px-6 py-12 text-center text-slate-400">
                                    {search ? 'No users found matching your search.' : 'No users found.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Add User Modal Overlay */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                        <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="font-bold text-slate-800">Add New User</h3>
                            <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={20} />
                            </button>
                        </div>
                        
                        <form onSubmit={handleAddUser} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                                <input 
                                    type="text" 
                                    required
                                    value={newUser.name}
                                    onChange={e => setNewUser({...newUser, name: e.target.value})}
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    placeholder="e.g. John Doe"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                                <input 
                                    type="email" 
                                    required
                                    value={newUser.email}
                                    onChange={e => setNewUser({...newUser, email: e.target.value})}
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    placeholder="john@uni.edu"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                                <select 
                                    value={newUser.role}
                                    onChange={e => setNewUser({...newUser, role: e.target.value as UserRole})}
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                                >
                                    {Object.values(UserRole).map(role => (
                                        <option key={role} value={role}>{role}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button 
                                    type="button" 
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 font-medium"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit"
                                    disabled={isCreating}
                                    className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-medium shadow-lg shadow-blue-200 disabled:opacity-70"
                                >
                                    {isCreating ? 'Creating...' : 'Create User'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Batch Add Modal */}
            {isBatchModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
                        <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="font-bold text-slate-800">Batch Add Users</h3>
                            <button onClick={() => setIsBatchModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <X size={20} />
                            </button>
                        </div>
                        
                        <div className="p-6 flex-1 overflow-y-auto">
                            {!batchResult ? (
                                <div className="space-y-4">
                                    <p className="text-sm text-slate-500">
                                        Paste user data below. Each line should contain: 
                                        <code className="bg-slate-100 px-1 py-0.5 rounded text-slate-700 ml-1">email, name, role</code>
                                    </p>
                                    <div className="p-3 bg-blue-50 text-blue-700 text-xs rounded border border-blue-100 font-mono">
                                        student2@uni.local, Jane Doe, Student<br/>
                                        prof2@uni.local, Dr. Smith, Faculty
                                    </div>
                                    <textarea 
                                        className="w-full h-48 p-3 border border-slate-200 rounded-lg font-mono text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                                        placeholder="Paste CSV data here..."
                                        value={batchText}
                                        onChange={e => setBatchText(e.target.value)}
                                    />
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    <div className="flex gap-4">
                                        <div className="flex-1 p-4 bg-green-50 border border-green-100 rounded-lg text-center">
                                            <div className="text-2xl font-bold text-green-600">{batchResult.success}</div>
                                            <div className="text-xs font-bold text-green-800 uppercase">Added</div>
                                        </div>
                                        <div className="flex-1 p-4 bg-red-50 border border-red-100 rounded-lg text-center">
                                            <div className="text-2xl font-bold text-red-600">{batchResult.failed}</div>
                                            <div className="text-xs font-bold text-red-800 uppercase">Failed</div>
                                        </div>
                                    </div>
                                    
                                    {batchResult.errors.length > 0 && (
                                        <div className="mt-4">
                                            <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Error Log</h4>
                                            <div className="bg-slate-100 p-3 rounded-lg text-xs font-mono text-red-600 max-h-32 overflow-y-auto">
                                                {batchResult.errors.map((err, i) => (
                                                    <div key={i}>{err}</div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex gap-3">
                            {!batchResult ? (
                                <>
                                    <button 
                                        onClick={() => setIsBatchModalOpen(false)}
                                        className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-100 font-medium"
                                    >
                                        Cancel
                                    </button>
                                    <button 
                                        onClick={handleBatchSubmit}
                                        disabled={isCreating || !batchText.trim()}
                                        className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-medium shadow-lg shadow-blue-200 disabled:opacity-70 disabled:shadow-none"
                                    >
                                        {isCreating ? 'Processing...' : 'Process Batch'}
                                    </button>
                                </>
                            ) : (
                                <button 
                                    onClick={() => { setIsBatchModalOpen(false); setBatchResult(null); setBatchText(''); }}
                                    className="w-full px-4 py-2.5 bg-slate-900 text-white rounded-xl hover:bg-slate-800 font-medium"
                                >
                                    Close
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
