import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ArrowRight, Bot, BrainCircuit, Target, Briefcase, ChevronRight, Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';


export default function Landing() {
  const [isYearly, setIsYearly] = useState(false);

  return (
    <div className="relative min-h-screen pt-24 overflow-hidden">
      {/* Aurora Background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-background/80 backdrop-blur-[100px] z-10" />
        <div className="aurora-bg absolute inset-0 opacity-50" />
      </div>

      <div className="max-w-7xl mx-auto px-6 pt-20 pb-32">
        {/* Hero Section */}
        <div className="text-center max-w-4xl mx-auto space-y-8">

          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl md:text-7xl font-display font-bold tracking-tight text-white leading-tight"
          >
            Practice Interviews That <br className="hidden md:block" />
            <span className="text-gradient">Feel Real.</span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xl text-muted max-w-2xl mx-auto leading-relaxed"
          >
            Stop practicing with static question banks. Meet your personal AI interview panel that adapts, remembers, evaluates, and coaches you to perfection.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            <Link to="/login">
              <Button size="lg" className="w-full sm:w-auto gap-2 text-lg">
                Start Free Interview <ArrowRight size={20} />
              </Button>
            </Link>
            <a href="#demo-sandbox">
              <Button size="lg" variant="outline" className="w-full sm:w-auto gap-2 text-lg">
                Try Live Demo <Sparkles size={20} className="text-highlight" />
              </Button>
            </a>
          </motion.div>
        </div>

        {/* Interactive Sandbox Section */}
        <div id="how-it-works" className="mt-32 max-w-4xl mx-auto scroll-mt-28">
          <SandboxDemo />
        </div>

        {/* Feature Cards Grid */}
        <div id="features" className="grid md:grid-cols-3 gap-6 mt-32 relative z-20 scroll-mt-28">
          {[
            {
              icon: <Bot className="text-highlight" size={32} />,
              title: "Adaptive AI Interviewer",
              desc: "Asks intelligent follow-up questions based on your actual answers, just like a real human."
            },
            {
              icon: <Target className="text-success" size={32} />,
              title: "Structured Evaluation",
              desc: "Get scored on the STAR method, technical accuracy, confidence, and communication."
            },
            {
              icon: <BrainCircuit className="text-accent" size={32} />,
              title: "Long-term Memory",
              desc: "The AI remembers your weak areas across sessions and tests them again to ensure growth."
            }
          ].map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 + 0.4 }}
            >
              <Card className="h-full hover:border-accent/30 transition-colors group">
                <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted leading-relaxed">{feature.desc}</p>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Internship Recommendation Section */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-32 relative"
        >
          <div className="absolute inset-0 bg-gradient-to-b from-accent/10 to-transparent rounded-[3rem] -z-10 blur-3xl" />
          <Card className="p-8 md:p-12 rounded-[3rem] border-accent/20 flex flex-col md:flex-row items-center gap-12">
            <div className="flex-1 space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-highlight/10 text-highlight font-medium">
                <Briefcase size={18} /> New Feature
              </div>
              <h2 className="text-3xl md:text-5xl font-display font-bold">Know where you stand. <br/>Apply with confidence.</h2>
              <p className="text-lg text-muted">
                Our new Internship Recommendation Agent analyzes your interview performance, determines your readiness level, and matches you with startups or enterprise tech giants accordingly.
              </p>
              <Link to="/login">
                <Button variant="secondary" className="gap-2">Explore Opportunities <ChevronRight size={18}/></Button>
              </Link>
            </div>
            <div className="flex-1 w-full relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-accent/30 to-highlight/30 rounded-2xl blur-xl" />
              <div className="relative bg-secondary/80 backdrop-blur-xl border border-border rounded-2xl p-6 shadow-2xl space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-border">
                  <span className="font-medium text-muted">Readiness Level</span>
                  <span className="text-success font-bold">Intermediate</span>
                </div>
                <div className="space-y-3">
                  {['Stripe', 'Vercel', 'Linear'].map(company => (
                    <div key={company} className="flex items-center gap-3 p-3 rounded-lg bg-white/5 hover:bg-white/10 transition-colors cursor-pointer">
                      <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center font-bold">{company[0]}</div>
                      <div>
                        <p className="font-medium">{company}</p>
                        <p className="text-xs text-muted">Frontend Engineering Intern</p>
                      </div>
                      <div className="ml-auto">
                        <span className="px-2 py-1 text-xs rounded bg-success/20 text-success">85% Match</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* Pricing Section */}
        <div id="pricing" className="mt-32 space-y-12 scroll-mt-28">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <h2 className="text-3xl md:text-5xl font-display font-bold">Simple, transparent pricing.</h2>
            <p className="text-muted text-lg">Choose the plan that fits your preparation intensity.</p>
            
            {/* Billing Toggle Switch */}
            <div className="inline-flex items-center gap-3 bg-secondary/50 border border-border/40 p-1.5 rounded-full relative z-20">
              <button
                type="button"
                onClick={() => setIsYearly(false)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  !isYearly 
                    ? 'bg-accent text-white shadow-lg shadow-accent/20' 
                    : 'text-muted hover:text-white'
                }`}
              >
                Billed Monthly
              </button>
              <button
                type="button"
                onClick={() => setIsYearly(true)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  isYearly 
                    ? 'bg-accent text-white shadow-lg shadow-accent/20' 
                    : 'text-muted hover:text-white'
                }`}
              >
                Billed Annually
                <span className="bg-success/20 border border-success/30 text-success text-[9px] px-1.5 py-0.5 rounded font-bold uppercase">Save 37%</span>
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Plan */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <Card className="p-8 h-full flex flex-col justify-between border-border/60 bg-secondary/10">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-white">Starter</h3>
                    <p className="text-muted text-sm mt-1">Get started with interview basics.</p>
                  </div>
                  <div className="flex flex-col gap-1 text-white">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-extrabold font-display">₹0</span>
                      <span className="text-muted text-sm font-medium">/ month</span>
                    </div>
                  </div>
                  <div className="h-px bg-border/50" />
                  <ul className="space-y-3.5 text-sm text-white/80">
                    <li className="flex items-center gap-2.5">
                      <span className="text-success text-xs">✓</span> 3 free full-length mock interviews
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className="text-success text-xs">✓</span> Basic scoring & STAR framework audit
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className="text-success text-xs">✓</span> Access to standard AI Coach
                    </li>
                  </ul>
                </div>
                <Link to="/login" className="mt-8 block">
                  <Button variant="outline" className="w-full">Get Started for Free</Button>
                </Link>
              </Card>
            </motion.div>

            {/* Pro Plan */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-accent to-highlight rounded-2xl blur-sm -z-10 opacity-70" />
              <Card className="p-8 h-full flex flex-col justify-between border-accent bg-background relative z-10">
                <div className="absolute top-4 right-4 bg-accent/20 border border-accent/30 text-accent text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full">
                  Recommended
                </div>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-white">Pro</h3>
                    <p className="text-muted text-sm mt-1">For serious job seekers aiming high.</p>
                  </div>
                  <div className="flex flex-col gap-1 text-white">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-extrabold font-display">
                        ₹{isYearly ? '125' : '199'}
                      </span>
                      <span className="text-muted text-sm font-medium">/ month</span>
                    </div>
                    {isYearly && (
                      <p className="text-[11px] text-success font-semibold mt-0.5">Billed annually (₹1,499/year)</p>
                    )}
                  </div>
                  <div className="h-px bg-border/50" />
                  <ul className="space-y-3.5 text-sm text-white/85">
                    <li className="flex items-center gap-2.5">
                      <span className="text-accent text-xs">✓</span> Unlimited live simulated sessions
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className="text-accent text-xs">✓</span> Custom AI Coach + personalized prep roadmaps
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className="text-accent text-xs">✓</span> Resume parsing & target company matching
                    </li>
                    <li className="flex items-center gap-2.5">
                      <span className="text-accent text-xs">✓</span> Deep analytics & historical scoring trends
                    </li>
                  </ul>
                </div>
                <Link to="/login" className="mt-8 block">
                  <Button className="w-full shadow-accent/20">Upgrade to Pro</Button>
                </Link>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Interactive Sandbox Demo Component
function SandboxDemo() {
  const navigate = useNavigate();
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [loadingStep, setLoadingStep] = useState(0);

  const questions = [
    {
      q: "How do you handle scaling bottlenecks in a database-heavy web app?",
      sample: "I would start by implementing caching for read-heavy operations using Redis, then analyze queries to add proper database indexing. If write load is still high, I'd split reads/writes via replication, and shard the database by tenant ID to scale out horizontally.",
      verdict: "Strong architectural trade-off descriptions.",
      score: "8.6/10",
      strengths: ["Clear database sharding logic.", "Logical scaling escalation starting from caches to replicas."],
      gaps: ["Could mention consistent hashing for distributed caches or write conflicts in master-slave setups."]
    },
    {
      q: "Tell me about a time you had to deliver a system under extremely tight deadlines.",
      sample: "We had to ship our checkout flow under a 2-week deadline. I worked with the product manager to trim non-critical components, created a modular API contract so frontend/backend could build in parallel, and automated tests to catch regressions daily. We shipped 1 day early with zero P0 bugs.",
      verdict: "Good STAR framework application, though metrics could be stronger.",
      score: "7.8/10",
      strengths: ["Excellent task priority reduction.", "Strong collaborative API mock contracts."],
      gaps: ["No clear mention of financial metrics or system load before vs after launch."]
    }
  ];

  const handleStartAnalyze = () => {
    setStep(2);
    setLoadingStep(0);
  };

  useEffect(() => {
    if (step !== 2) return;

    const intervals = [
      setTimeout(() => setLoadingStep(1), 700),
      setTimeout(() => setLoadingStep(2), 1400),
      setTimeout(() => setLoadingStep(3), 2100),
      setTimeout(() => setStep(3), 2800),
    ];

    return () => intervals.forEach(clearTimeout);
  }, [step]);

  const loadProgressMessages = [
    "Tokenizing answer logs...",
    "Running STAR compliance audit...",
    "Compiling feedback metrics...",
    "Finalizing report scorecard..."
  ];

  return (
    <Card className="border border-accent/20 bg-secondary/30 relative overflow-hidden p-8 shadow-2xl">
      <div className="absolute top-0 right-0 w-48 h-48 bg-accent/5 rounded-full blur-3xl -z-10" />
      
      <div className="flex items-center gap-2 mb-6">
        <Sparkles className="text-highlight animate-pulse" size={20} />
        <span className="text-xs uppercase font-bold text-highlight tracking-widest">Interactive Playground</span>
      </div>

      {step === 0 && (
        <div className="space-y-6">
          <div>
            <h3 className="text-2xl font-bold font-display">Try a Mini AI Mock Interview</h3>
            <p className="text-sm text-muted mt-1">Select a prompt below and answer as you would in a real technical screen.</p>
          </div>

          <div className="space-y-3">
            {questions.map((q, idx) => (
              <div 
                key={idx}
                onClick={() => { setQuestionIndex(idx); setStep(1); setUserAnswer(''); }}
                className="p-4 rounded-xl border border-border bg-secondary/50 hover:border-accent/40 hover:bg-secondary/80 transition-all cursor-pointer flex justify-between items-center group"
              >
                <div className="space-y-1">
                  <p className="text-xs text-accent font-bold uppercase tracking-wider">Prompt #{idx + 1}</p>
                  <p className="text-sm font-semibold text-white/90 group-hover:text-white transition-colors">{q.q}</p>
                </div>
                <ChevronRight size={18} className="text-muted group-hover:text-white transition-all group-hover:translate-x-1" />
              </div>
            ))}
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-6">
          <div className="flex justify-between items-start">
            <div>
              <button onClick={() => setStep(0)} className="text-xs text-muted hover:text-white transition-colors mb-2 flex items-center gap-1">← Go Back</button>
              <h3 className="text-lg font-bold font-display text-white">{questions[questionIndex].q}</h3>
            </div>
          </div>

          <div className="space-y-3">
            <textarea
              value={userAnswer}
              onChange={(e) => setUserAnswer(e.target.value)}
              placeholder="Type your response here..."
              className="w-full h-32 bg-background border border-border rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent transition-all placeholder:text-muted"
            />
            
            <div className="flex justify-between items-center gap-4">
              <button 
                onClick={() => setUserAnswer(questions[questionIndex].sample)}
                className="text-xs text-highlight hover:underline font-semibold"
              >
                💡 Paste Sample Answer
              </button>
              
              <Button 
                onClick={handleStartAnalyze} 
                disabled={!userAnswer.trim()} 
                size="sm"
                className="gap-1.5 shadow-accent/20"
              >
                Analyze Answer <ArrowRight size={16} />
              </Button>
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
          <div className="w-12 h-12 border-2 border-accent/20 border-t-accent rounded-full animate-spin" />
          <p className="text-sm font-medium animate-pulse text-white/95">{loadProgressMessages[loadingStep]}</p>
          <p className="text-xs text-muted">InterviewIQ neural classifiers are scoring your credentials.</p>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 pb-4 border-b border-border/50">
            <div>
              <button onClick={() => setStep(0)} className="text-xs text-muted hover:text-white transition-colors mb-2">← Start New Sandbox</button>
              <h3 className="text-lg font-bold font-display">Mini Scorecard</h3>
              <p className="text-xs text-muted mt-0.5">Based on sample answer heuristics</p>
            </div>
            
            <div className="bg-white/5 border border-white/5 rounded-xl p-3 px-5 text-center shrink-0">
              <p className="text-[10px] text-muted uppercase font-bold tracking-wider mb-0.5">Estimated Score</p>
              <p className="text-2xl font-bold text-highlight">{questions[questionIndex].score}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-success/5 border border-success/15 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-success">Strengths Detected</h4>
              <ul className="space-y-1.5 text-xs text-white/80 list-disc list-inside">
                {questions[questionIndex].strengths.map((str, idx) => <li key={idx}>{str}</li>)}
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-warning/5 border border-warning/15 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-warning">Opportunities for Growth</h4>
              <ul className="space-y-1.5 text-xs text-white/80 list-disc list-inside">
                {questions[questionIndex].gaps.map((gap, idx) => <li key={idx}>{gap}</li>)}
              </ul>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-secondary/40 border border-border flex items-center justify-between gap-4 flex-col sm:flex-row">
            <div>
              <p className="text-xs font-bold text-white">Want to record live audio and test real-time scaling scenarios?</p>
              <p className="text-[10px] text-muted mt-0.5">Create your profile and start practicing today.</p>
            </div>
            <button 
              onClick={() => navigate('/login')}
              className="px-4 py-2 text-xs font-bold bg-accent text-white rounded-lg hover:bg-accent/90 shrink-0 transition-colors"
            >
              Sign up for Free
            </button>
          </div>
        </div>
      )}

    </Card>
  );
}


