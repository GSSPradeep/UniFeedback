import React from 'react';
import { User, UserRole } from '../types';
import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

interface RoleGuardProps {
  user: User | null;
  allowedRoles: UserRole[];
  children: React.ReactNode;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ user, allowedRoles, children }) => {
  if (!user) {
    return null; // Or redirect to login handled by parent
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center p-8">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4 text-red-600">
          <ShieldAlert size={32} />
        </div>
        <h2 className="text-2xl font-bold text-slate-800 mb-2">Access Denied</h2>
        <p className="text-slate-500 max-w-md mb-6">
          You do not have permission to view this page. This incident has been logged in the audit system.
        </p>
        <Link to="/dashboard" className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">
          Return to Dashboard
        </Link>
      </div>
    );
  }

  return <>{children}</>;
};