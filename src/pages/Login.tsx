import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Bot } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';

export default function Login() {
  const navigate = useNavigate();
  const login = useStore((state) => state.login);
  const loginGoogle = useStore((state) => state.loginGoogle);
  const user = useStore((state) => state.user);

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Navigate to dashboard AFTER user state is actually set (fixes the login loop)
  useEffect(() => {
    if (user) navigate('/dashboard', { replace: true });
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Please fill in all fields.');
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      // Await the async login (it fetches Firestore history)
      await login(email);
      // useEffect above handles navigation once user state is set
    } catch {
      setError('Login failed. Please try again.');
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError('');
    try {
      await loginGoogle();
      // useEffect above handles navigation once user state is set
    } catch {
      setError('Google login failed. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Side - Branding & Graphics */}
      <div className="hidden lg:flex flex-1 relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 bg-secondary" />
        <div className="aurora-bg absolute inset-0 opacity-40" />
        <div className="absolute inset-0 bg-background/50 backdrop-blur-[50px]" />
        
        <div className="relative z-10 max-w-lg">
          <Link to="/" className="inline-flex items-center gap-2 group mb-12">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-accent to-highlight flex items-center justify-center text-white shadow-lg">
              <Bot size={24} />
            </div>
            <span className="text-xl font-display font-bold tracking-tight text-white">Interview<span className="text-accent">IQ</span></span>
          </Link>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-display font-bold text-white mb-6 leading-tight"
          >
            Nail your next interview with AI-powered coaching.
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-white/70"
          >
            Join thousands of professionals who have landed offers at top tech companies using our adaptive interview simulation.
          </motion.p>
          
          {/* Abstract floating elements */}
          <motion.div 
            animate={{ y: [0, -20, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -right-12 top-1/4 w-32 h-32 bg-accent/20 rounded-full blur-2xl"
          />
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 relative">
        <div className="absolute inset-0 aurora-bg opacity-20 lg:hidden" />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md relative z-10"
        >
          {/* Mobile Logo */}
          <div className="flex lg:hidden justify-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-accent to-highlight flex items-center justify-center text-white">
                <Bot size={24} />
              </div>
              <span className="text-2xl font-display font-bold tracking-tight text-white">Interview<span className="text-accent">IQ</span></span>
            </Link>
          </div>

          <Card className="p-8 border-border/50 shadow-2xl">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold mb-2 font-display">{isSignUp ? 'Create your account' : 'Welcome back'}</h2>
              <p className="text-muted text-sm">{isSignUp ? 'Sign up to configure your personalized coach' : 'Enter your details to access your dashboard.'}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3.5 rounded-xl bg-danger/10 border border-danger/20 text-xs text-danger text-center font-medium">
                  {error}
                </div>
              )}

              {isSignUp && (
                <div>
                  <label className="block text-xs font-semibold text-white/80 uppercase tracking-wider mb-1.5">Full Name</label>
                  <input 
                    type="text" 
                    placeholder="Alex Mercer"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 text-sm text-white placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-accent focus:border-transparent transition-all"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-white/80 uppercase tracking-wider mb-1.5">Email address</label>
                <input 
                  type="email" 
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 text-sm text-white placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-accent focus:border-transparent transition-all"
                />
              </div>
              
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-semibold text-white/80 uppercase tracking-wider">Password</label>
                  {!isSignUp && (
                    <a href="#" className="text-xs text-accent hover:text-highlight transition-colors font-medium">Forgot password?</a>
                  )}
                </div>
                <input 
                  type="password" 
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 text-sm text-white placeholder:text-muted focus:outline-none focus:ring-1 focus:ring-accent focus:border-transparent transition-all"
                />
              </div>

              <Button type="submit" className="w-full mt-2" size="lg" disabled={isLoading}>
                {isLoading ? 'Signing in…' : isSignUp ? 'Sign up' : 'Sign in'}
              </Button>
            </form>

            <div className="my-6 flex items-center gap-4">
              <div className="h-px bg-border flex-1" />
              <span className="text-[10px] text-muted uppercase font-bold tracking-wider">Or continue with</span>
              <div className="h-px bg-border flex-1" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Button onClick={handleGoogleLogin} variant="outline" className="gap-2 text-sm h-11">
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                Google
              </Button>
              <Button onClick={handleGoogleLogin} variant="outline" className="gap-2 text-sm h-11">
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
                </svg>
                GitHub
              </Button>
            </div>
            
            <p className="text-center text-sm text-muted mt-8">
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button 
                onClick={() => { setIsSignUp(!isSignUp); setError(''); }}
                className="text-white hover:text-accent font-medium transition-colors cursor-pointer"
              >
                {isSignUp ? 'Sign in' : 'Sign up'}
              </button>
            </p>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

