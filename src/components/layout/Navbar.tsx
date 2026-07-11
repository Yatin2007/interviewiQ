import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Bot, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';
import { useStore } from '@/store/useStore';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const user = useStore((state) => state.user);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isDashboard = location.pathname.startsWith('/dashboard');
  const isLogin = location.pathname === '/login';

  if (isDashboard || isLogin) return null;



  return (
    <nav className={cn(
      "fixed top-0 w-full z-50 transition-all duration-300",
      scrolled ? "bg-background/80 backdrop-blur-md border-b border-border py-3" : "bg-transparent py-5"
    )}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-accent to-highlight flex items-center justify-center text-white shadow-lg shadow-accent/20 group-hover:shadow-accent/40 transition-shadow">
            <Bot size={24} />
          </div>
          <span className="text-xl font-display font-bold tracking-tight">Interview<span className="text-accent">IQ</span></span>
        </Link>

        {isDashboard ? (
          <div className="flex items-center gap-4">
            <Link to="/dashboard/profile" className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl hover:bg-white/5 transition-all">
              {user?.photoURL ? (
                <img src={user.photoURL} alt={user.name} className="w-7 h-7 rounded-lg bg-secondary shrink-0 border border-white/10" />
              ) : (
                <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center text-white shrink-0 font-bold text-xs">
                  {user?.name?.charAt(0) || 'P'}
                </div>
              )}
              <span className="hidden sm:inline-block text-sm font-semibold text-white/95">{user?.name || 'Profile'}</span>
            </Link>
            <Button onClick={() => navigate('/dashboard/setup')} size="sm">New Interview</Button>
          </div>
        ) : (
          <>
            <div className="hidden md:flex items-center gap-8 text-sm font-medium text-muted">
              <a href="#features" className="hover:text-white transition-colors">Features</a>
              <a href="#how-it-works" className="hover:text-white transition-colors">How it Works</a>
              <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            </div>
            <div className="hidden md:flex items-center gap-4">
              {user ? (
                <Button onClick={() => navigate('/dashboard')} size="sm">Go to Dashboard</Button>
              ) : (
                <>
                  <Button onClick={() => navigate('/login')} variant="ghost" size="sm">Log in</Button>
                  <Button onClick={() => navigate('/login')} size="sm">Get Started</Button>
                </>
              )}
            </div>
            <button className="md:hidden text-white">
              <Menu size={24} />
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
