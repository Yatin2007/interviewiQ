import { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useStore } from '@/store/useStore';
import { motion } from 'framer-motion';
import { 
  Settings as SettingsIcon, 
  User, 
  Sliders, 
  CheckCircle
} from 'lucide-react';


export default function Settings() {
  const profile = useStore((state) => state.profile);
  const updateProfile = useStore((state) => state.updateProfile);

  const [activeTab, setActiveTab] = useState<'profile' | 'interview'>('profile');
  const [formData, setFormData] = useState({
    name: profile.name,
    email: profile.email,
    targetRole: profile.targetRole,
    targetCompany: profile.targetCompany,
    difficulty: profile.difficulty,
    aiPersona: profile.aiPersona,
  });

  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(formData);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-display font-bold flex items-center gap-3">
          <SettingsIcon className="text-accent animate-spin-slow" /> Settings & Configuration
        </h1>
        <p className="text-muted mt-2">Manage your profile and adjust AI interviewer setup configurations.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Navigation Tabs */}
        <aside className="w-full md:w-64 space-y-1">
          {[
            { id: 'profile', name: 'Profile Settings', icon: <User size={18} /> },
            { id: 'interview', name: 'AI Interviewer Setup', icon: <Sliders size={18} /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all ${
                activeTab === tab.id
                  ? 'bg-accent/15 border border-accent/20 text-accent font-semibold'
                  : 'bg-transparent text-muted hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              {tab.icon}
              {tab.name}
            </button>
          ))}
        </aside>

        {/* Content Form */}
        <div className="flex-1">
          <form onSubmit={handleSave} className="space-y-6">
            
            {activeTab === 'profile' && (
              <Card className="space-y-6">
                <div className="flex items-center gap-2 pb-4 border-b border-border/50">
                  <User className="text-accent" />
                  <h3 className="font-bold text-lg font-display">Personal Details</h3>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Full Name</label>
                      <input 
                        type="text" 
                        value={formData.name} 
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Email Address</label>
                      <input 
                        type="email" 
                        value={formData.email} 
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Target Job Role</label>
                      <input 
                        type="text" 
                        value={formData.targetRole} 
                        onChange={(e) => setFormData({...formData, targetRole: e.target.value})}
                        className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Target Company</label>
                      <input 
                        type="text" 
                        value={formData.targetCompany} 
                        onChange={(e) => setFormData({...formData, targetCompany: e.target.value})}
                        className="w-full bg-secondary/50 border border-border rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent transition-all"
                      />
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {activeTab === 'interview' && (
              <Card className="space-y-6">
                <div className="flex items-center gap-2 pb-4 border-b border-border/50">
                  <Sliders className="text-accent" />
                  <h3 className="font-bold text-lg font-display">Interviewer Preferences</h3>
                </div>

                <div className="space-y-6">
                  {/* Difficulty Settings */}
                  <div className="space-y-3">
                    <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">Difficulty Level</label>
                    <div className="grid grid-cols-3 gap-3">
                      {(['Beginner', 'Intermediate', 'Advanced'] as const).map((level) => (
                        <div 
                          key={level}
                          onClick={() => setFormData({...formData, difficulty: level})}
                          className={`p-3.5 rounded-xl border text-center cursor-pointer transition-all ${
                            formData.difficulty === level 
                              ? 'bg-accent/15 border-accent text-white font-semibold ring-1 ring-accent/30' 
                              : 'bg-secondary/20 border-border/60 text-muted hover:border-white/20'
                          }`}
                        >
                          <p className="text-sm">{level}</p>
                        </div>
                      ))}
                    </div>
                    <p className="text-xs text-muted leading-relaxed">
                      Advanced mode pushes you on edge cases, API consistency trade-offs, and micro-optimizations.
                    </p>
                  </div>

                  {/* AI Persona */}
                  <div className="space-y-3">
                    <label className="text-xs font-semibold text-white/80 uppercase tracking-wider">AI Persona Model</label>
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { id: 'Sarah', name: 'Sarah (Analytical)', desc: 'Strict, details-driven, presses heavily on database and scale mechanics.' },
                        { id: 'David', name: 'David (Collaborative)', desc: 'Friendly, brainstorms with you, focuses on practical architectural compromises.' },
                      ].map((persona) => (
                        <div
                          key={persona.id}
                          onClick={() => setFormData({...formData, aiPersona: persona.id as any})}
                          className={`p-4 rounded-xl border cursor-pointer transition-all ${
                            formData.aiPersona === persona.id 
                              ? 'bg-accent/15 border-accent text-white ring-1 ring-accent/30' 
                              : 'bg-secondary/20 border-border/60 text-muted hover:border-white/20'
                          }`}
                        >
                          <h4 className="font-bold text-sm mb-1.5">{persona.name}</h4>
                          <p className="text-xs leading-normal">{persona.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            )}

            {/* Save Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-border/50">
              <div className="flex-1">
                {saveSuccess && (
                  <motion.p 
                    initial={{ opacity: 0, x: -10 }} 
                    animate={{ opacity: 1, x: 0 }} 
                    className="text-success text-sm flex items-center gap-1.5 font-medium"
                  >
                    <CheckCircle size={16} /> Changes saved successfully!
                  </motion.p>
                )}
              </div>
              <Button type="submit">Save Changes</Button>
            </div>

          </form>
        </div>

      </div>

    </div>
  );
}
