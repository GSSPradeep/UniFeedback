
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Bell, LayoutDashboard, Users, FileText, Settings, LogOut, Menu, Building, BarChart3, User as UserIcon, ChevronRight, Database } from 'lucide-react';
import { mockBackend } from '../services/mockBackend';
import { User, UserRole, Notification } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  setUser: (u: User | null) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, user, setUser }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifPanel, setShowNotifPanel] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (user) {
      mockBackend.getNotifications().then(setNotifications);
    }
  }, [user, location.pathname]); 

  const handleLogout = async () => {
    await mockBackend.logout();
    setUser(null);
    navigate('/');
  };

  const markRead = (id: string) => {
      mockBackend.markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const NavItem = ({ to, icon: Icon, label }: { to: string, icon: any, label: string }) => {
      const isActive = location.pathname === to || location.pathname.startsWith(to + '/');
      return (
        <Link to={to} className={`group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}>
            <Icon size={20} className={isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'} />
            <span className="font-medium text-sm">{label}</span>
            {isActive && <ChevronRight size={16} className="ml-auto opacity-50" />}
        </Link>
      );
  };

  if (!user) return <>{children}</>;

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 w-72 bg-white border-r border-slate-200 z-50 transform transition-transform lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col`}>
        <div className="h-20 flex items-center px-8 border-b border-slate-100">
            <div className="flex items-center gap-3 text-blue-700">
                <div className="p-1.5 bg-blue-600 rounded-lg text-white shadow-sm">
                    <Building className="h-5 w-5" />
                </div>
                <span className="text-xl font-bold tracking-tight text-slate-900">UniFeedback</span>
            </div>
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1.5 scrollbar-thin">
            <p className="px-4 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Main Menu</p>
            <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" />
            
            {user.role === UserRole.Student && (
                <NavItem to="/my-feedback" icon={FileText} label="My Feedback" />
            )}

            {/* Forms Management */}
            {[UserRole.Admin, UserRole.HOD, UserRole.Principal, UserRole.Faculty].includes(user.role) && (
                 <>
                    <div className="mt-6 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Management</div>
                    <NavItem to="/forms" icon={FileText} label="Manage Forms" />
                 </>
            )}

            {/* Reports */}
            {(user.role === UserRole.Admin || user.role === UserRole.HOD) && (
                <NavItem to="/reports" icon={BarChart3} label="Analytics & Reports" />
            )}

            {user.role === UserRole.Admin && (
                <>
                    <div className="mt-6 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Administration</div>
                    <NavItem to="/admin/users" icon={Users} label="Users & Roles" />
                    <NavItem to="/admin/config" icon={Settings} label="System Config" />
                    <NavItem to="/admin/backup" icon={Database} label="Backups & Data" />
                </>
            )}
            
            <div className="mt-6 px-4 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Account</div>
            <NavItem to="/profile" icon={UserIcon} label="My Profile" />
        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50/50">
            <div className="flex items-center gap-3 mb-4 p-2 rounded-lg bg-white border border-slate-100 shadow-sm">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-sm">
                    {user.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-slate-800 truncate">{user.name}</p>
                    <p className="text-xs text-slate-500 truncate capitalize font-medium">{user.role}</p>
                </div>
            </div>
            <button onClick={handleLogout} className="flex items-center justify-center gap-2 text-slate-600 hover:text-red-600 w-full px-4 py-2.5 rounded-xl hover:bg-red-50 transition-colors text-sm font-semibold border border-transparent hover:border-red-100">
                <LogOut size={16} />
                Sign Out
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-slate-50/80">
        {/* Header */}
        <header className="h-20 bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30 flex items-center justify-between px-4 lg:px-8">
            <div className="flex items-center gap-4">
                <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg">
                    <Menu size={24} />
                </button>
                <div className="hidden md:block">
                    <h2 className="text-lg font-bold text-slate-800">{user.role === 'Student' ? 'Student Portal' : `${user.role} Dashboard`}</h2>
                </div>
            </div>
            
            <div className="flex items-center gap-4">
                <div className="relative">
                    <button onClick={() => setShowNotifPanel(!showNotifPanel)} className="p-2.5 text-slate-500 hover:bg-slate-100 rounded-full relative transition-colors">
                        <Bell size={20} />
                        {unreadCount > 0 && (
                            <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-white ring-1 ring-white" />
                        )}
                    </button>

                    {/* Notification Dropdown */}
                    {showNotifPanel && (
                        <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-100 z-50 overflow-hidden ring-1 ring-black/5">
                            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center backdrop-blur-sm">
                                <h3 className="text-sm font-bold text-slate-800">Notifications</h3>
                                {unreadCount > 0 && <span className="text-xs font-medium bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{unreadCount} New</span>}
                            </div>
                            <div className="max-h-[400px] overflow-y-auto scrollbar-thin">
                                {notifications.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                                        <Bell size={32} className="mb-2 opacity-20" />
                                        <p className="text-sm">All caught up!</p>
                                    </div>
                                ) : (
                                    notifications.map(n => (
                                        <div key={n.id} onClick={() => markRead(n.id)} className={`p-4 border-b border-slate-50 cursor-pointer hover:bg-slate-50 transition-colors ${!n.isRead ? 'bg-blue-50/30 border-l-4 border-l-blue-500' : 'border-l-4 border-l-transparent'}`}>
                                            <div className="flex justify-between items-start mb-1">
                                                <p className={`text-sm ${!n.isRead ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>{n.title}</p>
                                                <span className="text-[10px] text-slate-400 whitespace-nowrap ml-2">{new Date(n.createdAt).toLocaleDateString()}</span>
                                            </div>
                                            <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{n.message}</p>
                                        </div>
                                    ))
                                )}
                            </div>
                            <div className="p-2 border-t border-slate-100 bg-slate-50 text-center">
                                <button className="text-xs font-medium text-blue-600 hover:text-blue-700">View All Notifications</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto p-4 lg:p-8 scrollbar-thin">
            <div className="max-w-7xl mx-auto">
                {children}
            </div>
        </div>
      </main>
    </div>
  );
};
