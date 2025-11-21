
import React, { useState } from 'react';
import { User } from '../types';
import { mockBackend } from '../services/mockBackend';
import { User as UserIcon, Lock, Save, ShieldCheck, Mail, Fingerprint } from 'lucide-react';

interface UserProfileProps {
  user: User;
  setUser: (u: User) => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({ user, setUser }) => {
  const [name, setName] = useState(user.name);
  const [loadingProfile, setLoadingProfile] = useState(false);
  
  // Password State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);
  const [msg, setMsg] = useState<{type: 'success'|'error', text: string} | null>(null);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingProfile(true);
    try {
      const updatedUser = await mockBackend.updateUserProfile(user.uid, { name });
      setUser(updatedUser);
      setMsg({ type: 'success', text: 'Profile updated successfully' });
    } catch (err: any) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
        setMsg({ type: 'error', text: 'New passwords do not match' });
        return;
    }
    setPwdLoading(true);
    try {
        await mockBackend.changePassword(user.uid, currentPassword, newPassword);
        setMsg({ type: 'success', text: 'Password changed successfully' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
    } catch (err: any) {
        setMsg({ type: 'error', text: err.message });
    } finally {
        setPwdLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="flex items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
        <div className="h-16 w-16 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-2xl font-bold">
            {user.name.charAt(0)}
        </div>
        <div>
            <h1 className="text-2xl font-bold text-slate-800">{user.name}</h1>
            <div className="flex items-center gap-2 text-slate-500 text-sm">
                <ShieldCheck size={14} className="text-blue-500" />
                <span>{user.role}</span>
                <span className="text-slate-300">•</span>
                <span>{user.email}</span>
            </div>
        </div>
      </div>

      {msg && (
        <div className={`p-4 rounded-lg border flex items-center gap-2 ${msg.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
            {msg.text}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* General Info */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center gap-2">
                <UserIcon size={20} className="text-slate-500" />
                <h2 className="font-semibold text-slate-700">General Information</h2>
            </div>
            <form onSubmit={handleUpdateProfile} className="p-6 space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                        <Mail size={14} /> Email Address
                    </label>
                    <input type="email" value={user.email} disabled className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-500 cursor-not-allowed" />
                    <p className="text-xs text-slate-400 mt-1">Email address is managed by the institution.</p>
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1 flex items-center gap-2">
                        <Fingerprint size={14} /> User ID
                    </label>
                    <input type="text" value={user.uid} disabled className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-500 font-mono text-xs" />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Display Name</label>
                    <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                </div>
                
                <div className="pt-2">
                    <button type="submit" disabled={loadingProfile} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium transition-colors">
                        {loadingProfile ? 'Saving...' : <><Save size={16} /> Save Changes</>}
                    </button>
                </div>
            </form>
        </div>

        {/* Security */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center gap-2">
                <Lock size={20} className="text-slate-500" />
                <h2 className="font-semibold text-slate-700">Security</h2>
            </div>
            <form onSubmit={handleChangePassword} className="p-6 space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Current Password</label>
                    <input type="password" required value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="••••••" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">New Password</label>
                    <input type="password" required minLength={6} value={newPassword} onChange={e => setNewPassword(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="••••••" />
                    <p className="text-xs text-slate-400 mt-1">Must be at least 6 characters long.</p>
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Confirm New Password</label>
                    <input type="password" required value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" placeholder="••••••" />
                </div>
                <div className="pt-2">
                    <button type="submit" disabled={pwdLoading} className="flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 disabled:opacity-50 font-medium transition-colors">
                        {pwdLoading ? 'Updating...' : 'Update Password'}
                    </button>
                </div>
            </form>
        </div>
      </div>
    </div>
  );
};
