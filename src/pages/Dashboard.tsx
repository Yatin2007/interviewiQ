import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { motion } from 'framer-motion';
import { Play, AlertTriangle, Target, Clock, Video, Brain } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';

export default function Dashboard() {
  const navigate = useNavigate();
  const user = useStore((state) => state.user);
  const history = useStore((state) => state.history);

  const totalInterviews = history.length;
  const avgScore = totalInterviews > 0 
    ? (history.reduce((sum, h) => sum + h.score, 0) / totalInterviews).toFixed(1) + '/100'
    : 'N/A';
  const practiceTime = totalInterviews > 0
    ? `${Math.floor((totalInterviews * 25) / 60)}h ${(totalInterviews * 25) % 60}m`
    : '0m';
  const weakestArea = totalInterviews > 0 ? 'System Design' : 'N/A';

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold">Welcome back, {user?.name?.split(' ')[0] || 'Candidate'}.</h1>
          <p className="text-muted mt-1">{totalInterviews > 0 ? 'Keep up your practice momentum! 🔥' : 'Start your first AI mock session to calculate performance scorecards.'}</p>
        </div>
        <Button onClick={() => navigate('/dashboard/setup')} className="gap-2 shadow-accent/20">
          <Play size={18} fill="currentColor" /> Start New Interview
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Avg Score', value: avgScore, icon: <Target className="text-highlight" size={24}/>, trend: totalInterviews > 0 ? '+0.4 this week' : 'No data yet' },
          { label: 'Interviews Completed', value: totalInterviews.toString(), icon: <Video className="text-accent" size={24}/>, trend: totalInterviews > 0 ? 'Consistent practice' : 'Get started' },
          { label: 'Weakest Area', value: weakestArea, icon: <AlertTriangle className="text-warning" size={24}/>, trend: totalInterviews > 0 ? 'Needs attention' : 'Practice to analyze' },
          { label: 'Practice Time', value: practiceTime, icon: <Clock className="text-success" size={24}/>, trend: totalInterviews > 0 ? 'Consistent' : 'Boost readiness' }
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="p-5">
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-white/5 rounded-lg">{stat.icon}</div>
              </div>
              <p className="text-sm text-muted font-medium mb-1">{stat.label}</p>
              <h3 className="text-2xl font-bold">{stat.value}</h3>
              <p className="text-xs text-muted mt-2">{stat.trend}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Recent Progress */}
        <Card className="col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold">Performance Radar</h3>
            <Button onClick={() => navigate('/dashboard/analytics')} variant="ghost" size="sm">View Detailed Report</Button>
          </div>
          <div className="h-64 flex items-center justify-center border border-border/50 rounded-xl bg-secondary/50">
            {/* Radar chart mockup or summary redirect */}
            <div className="text-center space-y-2">
              <p className="text-muted text-sm font-semibold">Skill metrics compiled</p>
              <p className="text-xs text-muted max-w-sm px-4">STAR format, Technical, Communication, and Confidence are tracked. Check your full analytics page for breakdown charts.</p>
              <Button onClick={() => navigate('/dashboard/analytics')} size="sm" variant="outline" className="mt-2 text-xs">Open Analytics</Button>
            </div>
          </div>
        </Card>

        {/* AI Coach Recommendations */}
        <Card className="bg-gradient-to-b from-secondary to-background">
          <div className="flex items-center gap-2 mb-6">
            <Brain className="text-accent-secondary" />
            <h3 className="text-xl font-bold">Coach's Focus</h3>
          </div>
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-warning/10 border border-warning/20">
              <h4 className="font-bold text-warning text-sm mb-1">Critical Weakness</h4>
              <p className="text-sm text-white/80">Your answers lack quantifiable results (the 'R' in STAR). Try adding metrics.</p>
            </div>
            <div className="p-4 rounded-xl bg-success/10 border border-success/20">
              <h4 className="font-bold text-success text-sm mb-1">Strongest Area</h4>
              <p className="text-sm text-white/80">Excellent technical accuracy in React and Frontend architecture questions.</p>
            </div>
            <Button 
              onClick={() => {
                // Collect all weaknesses from history
                const allWeaknesses = history.flatMap(h => h.weaknesses || []);
                // Get unique weaknesses (up to 5)
                const uniqueWeaknesses = Array.from(new Set(allWeaknesses)).slice(0, 5).join(' | ');
                
                if (!uniqueWeaknesses) {
                  alert("You need to complete an interview first so we can find your weaknesses!");
                  return;
                }
                
                navigate('/dashboard/interview', { 
                  state: { 
                    ...useStore.getState().profile, 
                    isDrillMode: true, 
                    historicalWeaknesses: uniqueWeaknesses 
                  } 
                });
              }} 
              className="w-full mt-4" 
              variant="secondary"
            >
              Start Rapid Drill 🎯
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

// Mock functions removed to avoid conflicts with lucide-react imports.
