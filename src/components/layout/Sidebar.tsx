import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Video, 
  History, 
  BarChart2, 
  Brain, 
  FileText, 
  Briefcase, 
  LogOut,
  Settings,
  Bot
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useStore } from '@/store/useStore';

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useStore((state) => state.user);
  const logout = useStore((state) => state.logout);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const links = [
    { name: 'Overview', path: '/dashboard', icon: <LayoutDashboard size={18} /> },
    { name: 'Mock Interviews', path: '/dashboard/setup', icon: <Video size={18} /> },
    { name: 'History & Reports', path: '/dashboard/history', icon: <History size={18} /> },
    { name: 'Analytics', path: '/dashboard/analytics', icon: <BarChart2 size={18} /> },
    { name: 'AI Coach', path: '/dashboard/coach', icon: <Brain size={18} /> },
    { name: 'Resume Analyzer', path: '/dashboard/resume', icon: <FileText size={18} /> },
    { name: 'Internships', path: '/dashboard/internships', icon: <Briefcase size={18} /> },
  ];

  return (
    <aside className="w-64 fixed left-0 top-0 h-screen border-r border-border bg-background/50 backdrop-blur-xl z-40 pt-6 pb-6 flex flex-col justify-between">
      <div>
        {/* Sidebar Logo */}
        <div className="px-6 pb-5 flex items-center gap-2.5 border-b border-border/40 mb-6">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-accent to-highlight flex items-center justify-center text-white shadow-lg shadow-accent/15">
            <Bot size={20} />
          </div>
          <span className="text-lg font-display font-bold tracking-tight text-white">Interview<span className="text-accent">IQ</span></span>
        </div>

        <div className="px-4 space-y-1">
          {links.map((link) => {
            // Highlight active if pathname matches exactly or is a subpath (excluding index /dashboard)
            const isActive = link.path === '/dashboard' 
              ? location.pathname === '/dashboard'
              : location.pathname.startsWith(link.path);

            return (
              <Link
                key={link.name}
                to={link.path}
                className="relative block"
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active"
                    className="absolute inset-0 bg-accent/10 border border-accent/20 rounded-xl"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                <div className={cn(
                  "relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all font-medium text-sm z-10",
                  isActive ? "text-accent font-bold" : "text-muted hover:text-white hover:bg-white/5"
                )}>
                  {link.icon}
                  {link.name}
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="px-4 mt-auto space-y-4">
        {/* User profile card in sidebar */}
        {user && (
          <div 
            onClick={() => navigate('/dashboard/profile')}
            className="flex items-center gap-3 p-2 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:bg-white/5 hover:border-white/10 transition-all cursor-pointer group"
          >
            {user.photoURL ? (
              <img src={user.photoURL} alt={user.name} className="w-9 h-9 rounded-lg bg-secondary shrink-0 border border-white/5" />
            ) : (
              <div className="w-9 h-9 rounded-lg bg-accent flex items-center justify-center text-white shrink-0 font-bold text-sm">
                {user.name.charAt(0)}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white/90 truncate group-hover:text-accent transition-colors">{user.name}</p>
              <p className="text-[10px] text-muted truncate">{user.email}</p>
            </div>
          </div>
        )}

        <div className="space-y-1">
          <Link 
            to="/dashboard/settings" 
            className={cn(
              "flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-sm transition-all",
              location.pathname === '/dashboard/settings'
                ? "text-accent font-bold bg-accent/10 border border-accent/20"
                : "text-muted hover:text-white hover:bg-white/5"
            )}
          >
            <Settings size={18} /> Settings
          </Link>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-danger hover:bg-danger/10 transition-colors font-medium text-sm"
          >
            <LogOut size={18} /> Log out
          </button>
        </div>
      </div>
    </aside>
  );
}
