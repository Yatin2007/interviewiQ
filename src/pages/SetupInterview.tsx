import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Play, UserCircle, Briefcase, BrainCircuit, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const TARGET_ROLES = [
  "Software Engineer",
  "Software Developer",
  "Full Stack Developer",
  "Frontend Developer",
  "Backend Developer",
  "Web Developer",
  "Mobile App Developer (Android/iOS)",
  "Game Developer",
  "Embedded Software Engineer",
  "Systems Programmer",
  "AI Engineer",
  "Machine Learning Engineer",
  "Deep Learning Engineer",
  "Generative AI Engineer",
  "AI Agent Developer",
  "NLP Engineer",
  "Computer Vision Engineer",
  "Data Scientist",
  "Data Analyst",
  "Data Engineer",
  "MLOps Engineer",
  "Prompt Engineer",
  "DevOps Engineer",
  "Cloud Engineer",
  "Site Reliability Engineer (SRE)",
  "Platform Engineer",
  "Infrastructure Engineer",
  "Kubernetes Engineer",
  "Cloud Security Engineer",
  "Cybersecurity Analyst",
  "Security Engineer",
  "Penetration Tester",
  "Ethical Hacker",
  "SOC Analyst",
  "Incident Response Engineer",
  "Digital Forensics Analyst",
  "Security Consultant",
  "Network Engineer",
  "Systems Administrator",
  "IT Support Engineer",
  "Database Administrator (DBA)",
  "Network Security Engineer",
  "Solutions Engineer",
  "QA Engineer",
  "Software Test Engineer",
  "Automation Test Engineer",
  "Manual Test Engineer",
  "Performance Test Engineer",
  "Quality Analyst",
  "Product Manager",
  "Associate Product Manager",
  "Business Analyst",
  "Technical Program Manager",
  "Project Manager",
  "Scrum Master",
  "Product Analyst",
  "UI Designer",
  "UX Designer",
  "Product Designer",
  "Graphic Designer",
  "Interaction Designer",
];

export default function SetupInterview() {
  const navigate = useNavigate();

  const [role, setRole] = useState(TARGET_ROLES[0]);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [company, setCompany] = useState('');
  const [interviewType, setInterviewType] = useState('Technical / System Design');
  const [persona, setPersona] = useState('Sarah');
  const [enableMemory, setEnableMemory] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Redirect to the mock live interview cockpit
    navigate('/dashboard/interview', {
      state: { role, company, interviewType, persona, enableMemory }
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      
      <div>
        <h1 className="text-3xl font-display font-bold">Configure Mock Interview</h1>
        <p className="text-muted mt-2">Tailor the AI Interviewer to match your upcoming job application.</p>
      </div>

      <form className="space-y-6" onSubmit={handleSubmit}>
        
        <Card className="space-y-6">
          <div className="flex items-center gap-2 pb-4 border-b border-border/50">
            <Briefcase className="text-accent" />
            <h2 className="text-xl font-bold">Role & Details</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 relative">
              <label className="text-sm font-medium text-white/80">Target Role</label>
              
              {/* Custom Dropdown to force downward opening */}
              <div 
                onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                className="w-full bg-[#1A1A24] border border-border rounded-lg px-4 py-3 text-white flex justify-between items-center cursor-pointer focus:outline-none focus:border-accent transition-all"
              >
                <span>{role}</span>
                <ChevronDown size={18} className={`text-muted transition-transform ${isRoleDropdownOpen ? 'rotate-180' : ''}`} />
              </div>

              {isRoleDropdownOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-40" 
                    onClick={() => setIsRoleDropdownOpen(false)} 
                  />
                  <div className="absolute top-full left-0 mt-2 w-full bg-[#1A1A24] border border-border rounded-lg max-h-64 overflow-y-auto z-50 shadow-xl">
                    {TARGET_ROLES.map(r => (
                      <div 
                        key={r}
                        onClick={() => {
                          setRole(r);
                          setIsRoleDropdownOpen(false);
                        }}
                        className={`px-4 py-2.5 cursor-pointer hover:bg-accent/10 transition-colors ${
                          role === r ? 'text-accent bg-accent/5 font-medium' : 'text-white/90'
                        }`}
                      >
                        {r}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Target Company (Optional)</label>
              <input 
                type="text" 
                placeholder="e.g. Stripe, Google" 
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full bg-secondary/50 border border-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-accent transition-all" 
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-white/80">Interview Type</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {['Behavioral (STAR)', 'Technical / System Design', 'Mixed'].map((type) => (
                <div 
                  key={type} 
                  onClick={() => setInterviewType(type)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    interviewType === type 
                      ? 'bg-accent/20 border-accent text-white' 
                      : 'bg-secondary/30 border-border/50 text-muted hover:border-white/20'
                  }`}
                >
                  <p className="font-medium text-center text-sm">{type}</p>
                </div>
              ))}
            </div>

            {/* Dynamic Type Description */}
            <motion.div 
              key={interviewType}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3 p-3.5 bg-secondary/20 border border-border/30 rounded-xl text-xs text-muted leading-relaxed"
            >
              {interviewType === 'Behavioral (STAR)' && (
                <p>💬 <strong className="text-white">Behavioral Mode:</strong> Evaluates your soft skills, leadership achievements, conflict resolution strategies, and communication effectiveness parsed against the STAR (Situation, Task, Action, Result) methodology.</p>
              )}
              {interviewType === 'Technical / System Design' && (
                <p>🏗️ <strong className="text-white">System Design Mode:</strong> Examines horizontal scalability, caching strategies, database partitioning, API protocol trade-offs, and microservice architectures matching modern backend standards.</p>
              )}
              {interviewType === 'Mixed' && (
                <p>⚡ <strong className="text-white">Hybrid Mode:</strong> Evaluates your profile across a balanced layout of peer-level soft skill scenarios and rigorous architectural whiteboard discussions.</p>
              )}
            </motion.div>
          </div>
        </Card>

        <Card className="space-y-6">
          <div className="flex items-center gap-2 pb-4 border-b border-border/50">
            <UserCircle className="text-highlight" />
            <h2 className="text-xl font-bold">AI Persona</h2>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div 
              onClick={() => setPersona('Sarah')}
              className={`p-4 rounded-xl border cursor-pointer transition-all relative overflow-hidden ${
                persona === 'Sarah'
                  ? 'border-accent bg-accent/10 text-white'
                  : 'border-border/50 bg-secondary/30 text-muted hover:border-white/20'
              }`}
            >
              {persona === 'Sarah' && (
                <div className="absolute top-2 right-2 w-3 h-3 bg-success rounded-full animate-pulse" />
              )}
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-xl">🤖</div>
                <div>
                  <h4 className="font-bold">Sarah</h4>
                  <p className="text-xs text-muted">Strict & Analytical</p>
                </div>
              </div>
              <p className="text-sm text-white/70">Focuses heavily on edge cases, scaling issues, and presses for detailed technical explanations.</p>
            </div>
            
            <div 
              onClick={() => setPersona('David')}
              className={`p-4 rounded-xl border cursor-pointer transition-all relative overflow-hidden ${
                persona === 'David'
                  ? 'border-accent bg-accent/10 text-white'
                  : 'border-border/50 bg-secondary/30 text-muted hover:border-white/20'
              }`}
            >
              {persona === 'David' && (
                <div className="absolute top-2 right-2 w-3 h-3 bg-success rounded-full animate-pulse" />
              )}
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-xl">🤓</div>
                <div>
                  <h4 className="font-bold">David</h4>
                  <p className="text-xs text-muted">Friendly & Collaborative</p>
                </div>
              </div>
              <p className="text-sm text-white/70">Acts like a peer engineer. Expects you to brainstorm solutions together and explain trade-offs.</p>
            </div>
          </div>
        </Card>

        <Card className="space-y-4 bg-secondary/20">
          <div className="flex items-center gap-2">
            <BrainCircuit className="text-success" />
            <h3 className="font-bold">Memory & Context</h3>
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input 
              type="checkbox" 
              checked={enableMemory} 
              onChange={(e) => setEnableMemory(e.target.checked)}
              className="w-5 h-5 rounded border-border bg-secondary accent-accent" 
            />
            <span className="text-sm text-white/80">Enable AI Memory (Incorporate your previous feedback and resume into this session)</span>
          </label>
        </Card>

        <div className="flex justify-end pt-4">
          <Button type="submit" size="lg" className="w-full sm:w-auto gap-2 shadow-accent/25 hover:shadow-accent/40">
            <Play size={20} fill="currentColor" /> Launch Interview Session
          </Button>
        </div>

      </form>
    </div>
  );
}
