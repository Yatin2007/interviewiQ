import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useStore } from '@/store/useStore';
import { motion } from 'framer-motion';
import { 
  Mail, 
  Briefcase, 
  Shield, 
  Flame, 
  Award,
  Video,
  Clock,
  Sparkles,
  Link2,
  CheckCircle2,
  Settings
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const navigate = useNavigate();
  const user = useStore((state) => state.user);
  const profile = useStore((state) => state.profile);
  const history = useStore((state) => state.history);

  if (!user) return null;

  // Calculate quick stats
  const totalSessions = history.length;
  const averageScore = totalSessions > 0
    ? (history.reduce((sum, item) => sum + item.score, 0) / totalSessions).toFixed(1)
    : '0.0';

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      
      {/* Profile Header banner */}
      <Card className="p-0 overflow-hidden relative border border-border/50">
        {/* Banner BG */}
        <div className="h-32 bg-gradient-to-r from-accent/20 to-highlight/20 relative">
          <div className="absolute inset-0 bg-background/30 backdrop-blur-[2px]" />
          <button 
            onClick={() => navigate('/dashboard/settings')}
            className="absolute top-4 right-4 p-2 rounded-lg bg-black/40 hover:bg-black/60 transition-colors border border-white/5"
          >
            <Settings size={18} />
          </button>
        </div>

        {/* User identity section */}
        <div className="px-6 pb-6 pt-0 relative flex flex-col sm:flex-row items-center sm:items-end gap-6 sm:-translate-y-8">
          <img 
            src={user.photoURL} 
            alt={user.name} 
            className="w-24 h-24 rounded-2xl bg-secondary border-4 border-card shadow-2xl relative z-10 shrink-0" 
          />
          <div className="text-center sm:text-left flex-1 space-y-1 pb-1">
            <h2 className="text-2xl font-bold font-display tracking-tight flex items-center justify-center sm:justify-start gap-2">
              {user.name} 
              {user.googleLinked && <span className="text-[10px] bg-accent/20 border border-accent/30 text-accent font-semibold px-2 py-0.5 rounded-full">Pro Member</span>}
            </h2>
            <p className="text-sm text-muted font-medium flex items-center justify-center sm:justify-start gap-1.5">
              <Mail size={14} className="text-muted" /> {user.email}
            </p>
            <p className="text-xs text-muted font-semibold flex items-center justify-center sm:justify-start gap-1.5">
              <Briefcase size={14} className="text-accent" /> {profile.targetRole} @ {profile.targetCompany}
            </p>
          </div>
          <Button onClick={() => navigate('/dashboard/settings')} size="sm" variant="outline" className="shrink-0">
            Edit Profile
          </Button>
        </div>
      </Card>

      {/* Grid statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Avg Interview Score', value: `${averageScore}/10`, icon: <Award className="text-highlight" /> },
          { label: 'Practice Streak', value: '3 Days', icon: <Flame className="text-warning" /> },
          { label: 'Total Prep Hours', value: '5.6h', icon: <Clock className="text-success" /> },
          { label: 'Completed Audits', value: `${totalSessions}`, icon: <Video className="text-accent" /> },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className="p-4 flex items-center gap-4">
              <div className="p-3 bg-white/5 border border-white/5 rounded-xl shrink-0">{stat.icon}</div>
              <div>
                <p className="text-xs text-muted font-bold uppercase tracking-wider">{stat.label}</p>
                <p className="text-xl font-bold font-display text-white mt-1">{stat.value}</p>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Linked Accounts */}
        <Card className="space-y-6 lg:col-span-1">
          <h3 className="font-bold font-display text-base pb-3 border-b border-border/50">Linked Accounts</h3>
          
          <div className="space-y-4">
            {/* Google Link */}
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-secondary/10">
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                <div>
                  <h4 className="font-semibold text-sm">Google Account</h4>
                  <p className="text-xs text-muted mt-0.5">{user.googleLinked ? 'Connected' : 'Not linked'}</p>
                </div>
              </div>
              {user.googleLinked ? (
                <span className="text-xs text-success font-semibold flex items-center gap-1.5"><CheckCircle2 size={14} /> Linked</span>
              ) : (
                <button className="text-xs text-accent hover:text-highlight transition-colors flex items-center gap-1 font-semibold">
                  Link <Link2 size={12} />
                </button>
              )}
            </div>

            {/* GitHub Link */}
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-secondary/10">
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
                </svg>
                <div>
                  <h4 className="font-semibold text-sm">GitHub Account</h4>
                  <p className="text-xs text-muted mt-0.5">Not linked</p>
                </div>
              </div>
              <button className="text-xs text-accent hover:text-highlight transition-colors flex items-center gap-1 font-semibold">
                Link <Link2 size={12} />
              </button>
            </div>
          </div>
        </Card>

        {/* Security & Credentials summary */}
        <Card className="lg:col-span-2 space-y-5">
          <h3 className="font-bold font-display text-base pb-3 border-b border-border/50">Security & AI Setup</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-border bg-secondary/15 flex gap-3">
              <Shield size={18} className="text-accent shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-xs text-white/80 uppercase tracking-wider mb-1">Database Mode</h4>
                <p className="text-sm font-bold text-white">{user.googleLinked ? 'Live Firebase' : 'Mock Local Store'}</p>
                <p className="text-[10px] text-muted leading-relaxed mt-1">Interviews are saved {user.googleLinked ? 'remotely' : 'locally in browser RAM cache'}.</p>
              </div>
            </div>
            
            <div className="p-4 rounded-xl border border-border bg-secondary/15 flex gap-3">
              <Sparkles size={18} className="text-success shrink-0 mt-0.5" />
              <div>
                <h4 className="font-semibold text-xs text-white/80 uppercase tracking-wider mb-1">Active Heuristics</h4>
                <p className="text-sm font-bold text-white">{profile.difficulty} Level</p>
                <p className="text-[10px] text-muted leading-relaxed mt-1">AI Coach evaluations are calibrated for a {profile.difficulty.toLowerCase()} profile tier.</p>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl border border-border bg-secondary/20 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="space-y-1">
              <h4 className="text-sm font-bold">Target Role Alignment</h4>
              <p className="text-xs text-muted">You are currently preparing for {profile.targetRole} interviews.</p>
            </div>
            <Button onClick={() => navigate('/dashboard/setup')} size="sm">Modify Practice Setup</Button>
          </div>
        </Card>

      </div>

    </div>
  );
}
