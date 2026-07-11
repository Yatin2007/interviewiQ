import { Card } from '@/components/ui/Card';
import { useStore } from '@/store/useStore';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  Clock, 
  Flame, 
  Award, 
  CheckCircle, 
  ChevronRight, 
  Play,
  Calendar,
  Brain
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  BarChart, 
  Bar, 
  Cell 
} from 'recharts';
import { useNavigate } from 'react-router-dom';

export default function Analytics() {
  const navigate = useNavigate();
  const history = useStore((state) => state.history);

  // Calculate statistics
  const totalInterviews = history.length;
  const averageScore = totalInterviews > 0
    ? (history.reduce((sum, item) => sum + item.score, 0) / totalInterviews).toFixed(1)
    : '0.0';
  
  // Parse duration strings (e.g. "12 min 30 sec") into minutes
  const parseDurationToMinutes = (durationStr: string) => {
    if (!durationStr) return 0;
    const minMatch = durationStr.match(/(\d+)\s*min/);
    const secMatch = durationStr.match(/(\d+)\s*sec/);
    const m = minMatch ? parseInt(minMatch[1], 10) : 0;
    const s = secMatch ? parseInt(secMatch[1], 10) : 0;
    return m + s / 60;
  };

  // Calculate Total Practice Time
  const totalMinsRaw = history.reduce((acc, curr) => acc + parseDurationToMinutes(curr.duration), 0);
  const totalHours = Math.floor(totalMinsRaw / 60);
  const remainingMins = Math.floor(totalMinsRaw % 60);
  const formattedTotalTime = totalHours > 0 ? `${totalHours}h ${remainingMins}m` : `${remainingMins}m`;

  // Calculate last 7 days chart data
  const getStartOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const todayDate = getStartOfDay(new Date());

  const practiceTimeData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(todayDate);
    d.setDate(d.getDate() - (6 - i));
    return {
      day: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dateObj: d,
      minutes: 0,
    };
  });

  history.forEach(record => {
    if (!record.date) return;
    const recordDate = getStartOfDay(new Date(record.date));
    const dayMatch = practiceTimeData.find(d => d.dateObj.getTime() === recordDate.getTime());
    if (dayMatch) {
      dayMatch.minutes += Math.round(parseDurationToMinutes(record.duration));
    }
  });

  // Calculate Practice Streak
  const practiceDates = [...new Set(history.map(h => h.date ? getStartOfDay(new Date(h.date)).getTime() : 0))].filter(Boolean).sort((a, b) => b - a);
  let streak = 0;
  let checkDate = todayDate.getTime();
  const ONE_DAY = 86400000;

  if (practiceDates.includes(checkDate)) {
    streak++;
    checkDate -= ONE_DAY;
  } else if (practiceDates.includes(checkDate - ONE_DAY)) {
    checkDate -= ONE_DAY;
  }

  while (practiceDates.includes(checkDate)) {
    if (streak === 0 && practiceDates.includes(checkDate)) streak++; // Started from yesterday
    else streak++;
    checkDate -= ONE_DAY;
  }
  const formattedStreak = `${streak} Day${streak !== 1 ? 's' : ''}`;

  // Map history to trend data
  const scoreTrendData = [...history]
    .reverse()
    .map((item) => ({
      date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      score: item.score,
      role: item.role,
    }));

  const getCategoryAvg = (subject: string) => {
    if (history.length === 0) return 0;
    const scores = history.flatMap(h => h.skills || []).filter(s => s.subject === subject);
    if (scores.length === 0) return 0;
    return Math.round(scores.reduce((sum, s) => sum + s.score, 0) / scores.length);
  };

  const categoryScores = [
    { category: 'STAR Method', score: getCategoryAvg('STAR Method'), fill: '#6366F1' },
    { category: 'Technical Accuracy', score: getCategoryAvg('Technical'), fill: '#8B5CF6' },
    { category: 'Communication', score: getCategoryAvg('Communication'), fill: '#06B6D4' },
    { category: 'Confidence', score: getCategoryAvg('Confidence'), fill: '#22C55E' },
    { category: 'Problem Solving', score: getCategoryAvg('Problem Solving'), fill: '#F59E0B' },
  ];

  const customTooltipStyle = {
    background: 'rgba(24, 24, 27, 0.95)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    borderRadius: '12px',
    boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.5)',
    color: '#fff',
    fontFamily: 'Inter, sans-serif',
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold flex items-center gap-3">
            <TrendingUp className="text-accent" /> Analytics & Progress
          </h1>
          <p className="text-muted mt-2">Track your growth, target role alignment, and daily practice metrics.</p>
        </div>
        <div className="flex gap-3">
          <Card className="py-2 px-4 flex items-center gap-2 border border-border/40 text-sm font-medium">
            <Calendar size={16} className="text-accent" /> Last 30 Days
          </Card>
        </div>
      </div>

      {/* Grid KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Overall Score', value: `${averageScore}/100`, icon: <Award className="text-highlight" size={24} />, desc: 'Avg score across all sessions' },
          { label: 'Practice Time', value: formattedTotalTime, icon: <Clock className="text-success" size={24} />, desc: 'Total focused minutes active' },
          { label: 'Practice Streak', value: formattedStreak, icon: <Flame className="text-warning" size={24} />, desc: 'Current daily practice streak' },
          { label: 'Completed', value: `${totalInterviews} sessions`, icon: <CheckCircle className="text-accent" size={24} />, desc: 'Mock interviews processed' },
        ].map((kpi, i) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <Card className="relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-bl-[50px] -z-10 group-hover:bg-white/10 transition-colors" />
              <div className="flex justify-between items-start mb-4">
                <div className="p-2.5 bg-white/5 border border-white/5 rounded-xl">{kpi.icon}</div>
              </div>
              <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-1">{kpi.label}</p>
              <h3 className="text-3xl font-bold font-display tracking-tight text-white mb-2">{kpi.value}</h3>
              <p className="text-xs text-muted leading-relaxed">{kpi.desc}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Score Trend Chart */}
        <Card className="lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold">Interview Score Trend</h3>
              <p className="text-xs text-muted">Historical scores of mock interview sessions</p>
            </div>
            <TrendingUp size={20} className="text-accent" />
          </div>
          <div className="h-72 w-full">
            {scoreTrendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={scoreTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scoreColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366F1" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#6366F1" stopOpacity={0.01}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" stroke="#4b5563" fontSize={11} tickLine={false} />
                  <YAxis stroke="#4b5563" fontSize={11} tickLine={false} axisLine={false} domain={[0, 10]} />
                  <Tooltip contentStyle={customTooltipStyle} formatter={(value) => [`${value} / 10`, 'Score']} />
                  <Area type="monotone" dataKey="score" stroke="#6366F1" strokeWidth={3} fillOpacity={1} fill="url(#scoreColor)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center border border-dashed border-border/40 rounded-xl bg-white/[0.01]">
                <p className="text-muted text-sm">No session data available. Complete an interview to view trends.</p>
              </div>
            )}
          </div>
        </Card>

        {/* Practice Time Tracker */}
        <Card>
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold">Practice Hours</h3>
              <p className="text-xs text-muted">Focused prep minutes this week</p>
            </div>
            <Clock size={20} className="text-success" />
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={practiceTimeData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="timeColor" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22C55E" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#22C55E" stopOpacity={0.01}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="#4b5563" fontSize={11} tickLine={false} />
                <YAxis stroke="#4b5563" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={customTooltipStyle} formatter={(value) => [`${value} minutes`, 'Practice Time']} />
                <Area type="monotone" dataKey="minutes" stroke="#22C55E" strokeWidth={2.5} fillOpacity={1} fill="url(#timeColor)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Grid Bottom Layout: Core Competencies and Recent logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Core Competencies */}
        <Card className="lg:col-span-1">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold">Category Strengths</h3>
              <p className="text-xs text-muted">Evaluated scoring from mock logs</p>
            </div>
            <Brain size={20} className="text-highlight" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryScores} layout="vertical" margin={{ left: -10, right: 10, top: 0, bottom: 0 }}>
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis dataKey="category" type="category" stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} width={100} />
                <Tooltip contentStyle={customTooltipStyle} formatter={(value) => [`${value}%`, 'Score']} />
                <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={12}>
                  {categoryScores.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Detailed Logs */}
        <Card className="lg:col-span-2">
          <h3 className="text-lg font-bold mb-4">Practice Log</h3>
          <div className="space-y-4 max-h-[16.5rem] overflow-y-auto pr-1">
            {history.length > 0 ? (
              history.map((record) => (
                <div 
                  key={record.id}
                  onClick={() => navigate('/dashboard/history')}
                  className="flex items-center justify-between p-4 rounded-xl border border-border/40 bg-secondary/20 hover:border-accent/40 hover:bg-secondary/40 transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center font-bold text-accent font-display text-sm group-hover:scale-105 transition-transform">
                      {record.score}
                    </div>
                    <div>
                      <h4 className="font-semibold text-sm group-hover:text-accent transition-colors">{record.role}</h4>
                      <p className="text-xs text-muted">{record.company} • {record.type} • {record.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted font-mono">{record.duration}</span>
                    <ChevronRight size={16} className="text-muted group-hover:text-white transition-colors" />
                  </div>
                </div>
              ))
            ) : (
              <div className="h-44 flex items-center justify-center border border-dashed border-border/40 rounded-xl bg-white/[0.01]">
                <p className="text-muted text-xs font-semibold">No preparation sessions logged yet</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Quick Launch CTA */}
      <Card className="bg-gradient-to-r from-accent/20 to-highlight/20 border border-accent/20 p-8 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="space-y-2 text-center md:text-left">
          <h3 className="text-xl font-bold font-display">Ready to level up your scores?</h3>
          <p className="text-sm text-white/80 max-w-xl">Configure a session focusing specifically on database scale or System Design bottlenecks to practice your areas for improvement.</p>
        </div>
        <button 
          onClick={() => navigate('/dashboard/setup')} 
          className="px-6 py-3 rounded-xl bg-white text-black font-semibold hover:bg-white/90 shadow-xl transition-colors flex items-center gap-2"
        >
          <Play size={16} fill="currentColor" /> Start Mock Session
        </button>
      </Card>

    </div>
  );
}
