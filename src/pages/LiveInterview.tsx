import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Mic, MicOff, Video, VideoOff, PhoneOff, AlertCircle, Send, FileText, BrainCircuit, Eye, Database, ListChecks } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { 
  getOpeningQuestion, 
  getOpeningDrillQuestion,
  getOpeningResumeQuestion,
  getNextQuestion, 
  generateAIScorecard,
  runEvaluationAgent,
  runMemoryAgent,
  runLearningCoach 
} from '@/lib/gemini';
import type { ConversationTurn } from '@/lib/gemini';

const COACH_TIPS: Record<string, string> = {
  'Behavioral (STAR)': 'Use STAR: Situation → Task → Action → Result. Be specific, concise, and always end with the Result.',
  'Technical / System Design': 'Think out loud. Cover requirements → high-level design → components → trade-offs.',
  default: 'Listen carefully to the question. Structure your answer before speaking. Use real examples.',
};

export default function LiveInterview() {
  const location = useLocation();
  const navigate = useNavigate();
  const addInterview = useStore(s => s.addInterview);
  const addVerifiedSkill = useStore(s => s.addVerifiedSkill);

  const setupData = location.state as {
    role?: string; company?: string; interviewType?: string; persona?: string;
    isDrillMode?: boolean; historicalWeaknesses?: string; enableMemory?: boolean;
  } | null;

  const resumeData = useStore(s => s.resumeData);

  const role = setupData?.role || 'Software Engineer';
  const company = setupData?.company || 'the company';
  const interviewType = setupData?.interviewType || 'Mixed';
  const persona = setupData?.persona || 'Sarah';
  const isDrillMode = setupData?.isDrillMode || false;
  const historicalWeaknesses = setupData?.historicalWeaknesses || '';
  const enableMemory = setupData?.enableMemory || false;
  const interviewerRole = persona === 'David' ? 'Peer Engineer' : 'Technical Lead';
  const interviewerAvatar = persona === 'David' ? '🤓' : '👩‍💻';
  const coachTip = COACH_TIPS[interviewType] || COACH_TIPS['default'];

  // ── State ─────────────────────────────────────────────────────────────────
  const [transcript, setTranscript] = useState<ConversationTurn[]>([]);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [timer, setTimer] = useState(0);
  const [liveText, setLiveText] = useState('');
  const [speechSupported, setSpeechSupported] = useState(true);
  const [isEnding, setIsEnding] = useState(false);
  const [isAISpeaking, setIsAISpeaking] = useState(false);
  const [isAIThinking, setIsAIThinking] = useState(false);
  const [sessionDone, setSessionDone] = useState(false);
  const [apiError, setApiError] = useState(''); // shown in UI when Gemini fails
  
  // Agent states
  const [activeAgent, setActiveAgent] = useState<'Evaluator' | 'Memory' | 'Coach' | 'Interviewer' | null>(null);
  const [coachPlan, setCoachPlan] = useState('');

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null); // eslint-disable-line
  const transcriptEndRef = useRef<HTMLDivElement>(null);
  const startTimeRef = useRef<number>(Date.now());
  const autoStartRef = useRef(true);
  const isSubmittingRef = useRef(false); // prevents double-submissions
  const transcriptRef = useRef<ConversationTurn[]>([]); // tracks latest transcript for askAI
  const memoryStateRef = useRef<string>(''); // persistent agent memory across turns

  // ── Cleanup on unmount ────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
      recognitionRef.current?.stop();
    };
  }, []);

  // ── Timer ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    const interval = setInterval(() => setTimer(t => t + 1), 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (s: number) =>
    `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  // ── Auto-scroll ───────────────────────────────────────────────────────────
  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript, liveText, isAIThinking]);

  // ── Text-to-Speech ────────────────────────────────────────────────────────
  const speakText = useCallback((text: string, onDone?: () => void) => {
    if (!window.speechSynthesis) { onDone?.(); return; }
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.rate = 0.92;
    utt.pitch = 1.05;
    utt.volume = 1;
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(v =>
      v.lang.startsWith('en') && (
        v.name.includes('Samantha') || v.name.includes('Karen') ||
        v.name.toLowerCase().includes('female') ||
        v.name.toLowerCase().includes('google uk english female')
      )
    ) || voices.find(v => v.lang.startsWith('en'));
    if (preferred) utt.voice = preferred;
    utt.onstart = () => setIsAISpeaking(true);
    utt.onend = () => { setIsAISpeaking(false); onDone?.(); };
    utt.onerror = () => { setIsAISpeaking(false); onDone?.(); };
    window.speechSynthesis.speak(utt);
  }, []);

  // ── Speech Recognition ────────────────────────────────────────────────────
  const startRecordingFn = useCallback(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRec: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) { setSpeechSupported(false); return; }
    if (recognitionRef.current) return;

    const rec = new SpeechRec();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rec.onresult = (event: any) => {
      let interim = '';
      let finalText = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const chunk = event.results[i][0].transcript;
        if (event.results[i].isFinal) finalText += chunk + ' ';
        else interim += chunk;
      }
      if (finalText) setUserInput(prev => prev + finalText);
      setLiveText(interim);
    };
    rec.onerror = () => { recognitionRef.current = null; setIsRecording(false); setLiveText(''); };
    rec.onend = () => { recognitionRef.current = null; setIsRecording(false); setLiveText(''); };
    recognitionRef.current = rec;
    rec.start();
    setIsRecording(true);
  }, []);

  const startRecording = useCallback(() => {
    window.speechSynthesis?.cancel();
    setIsAISpeaking(false);
    autoStartRef.current = false;
    startRecordingFn();
  }, [startRecordingFn]);

  const stopRecording = useCallback(() => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setIsRecording(false);
  }, []);

  // ── Ask AI for next question (Multi-Agent Loop) ───────────────────────────
  const askAI = useCallback(async (history: ConversationTurn[], qNum: number) => {
    setIsAIThinking(true);
    setApiError('');
    try {
      let question;

      if (qNum === 0) {
        // First question: Just the interviewer agent
        setActiveAgent('Interviewer');
        if (isDrillMode) {
          question = await getOpeningDrillQuestion(role, company, interviewType, persona, historicalWeaknesses);
        } else if (enableMemory && resumeData) {
          question = await getOpeningResumeQuestion(role, company, interviewType, persona, resumeData.text);
        } else {
          question = await getOpeningQuestion(role, company, interviewType, persona);
        }
      } else {
        // Subsequent questions: Multi-Agent Loop
        const lastQuestion = history.filter(t => t.speaker === 'AI').at(-1)?.text || '';
        const lastAnswer = history.filter(t => t.speaker === 'You').at(-1)?.text || '';

        // 1. Evaluation Agent
        setActiveAgent('Evaluator');
        const evalResult = await runEvaluationAgent(role, lastQuestion, lastAnswer);
        console.log("👁️ EVALUATOR AGENT OUTPUT:", evalResult);

        // 2. Memory Agent
        setActiveAgent('Memory');
        const newMemory = await runMemoryAgent(memoryStateRef.current, evalResult);
        memoryStateRef.current = newMemory;
        console.log("🗄️ MEMORY AGENT STATE:", newMemory);

        // 3. Learning Coach
        setActiveAgent('Coach');
        const newCoachPlan = await runLearningCoach(newMemory, role);
        setCoachPlan(newCoachPlan);
        console.log("📋 LEARNING COACH PLAN:", newCoachPlan);

        // 4. Interviewer Agent
        setActiveAgent('Interviewer');
        question = await getNextQuestion(role, company, interviewType, persona, history, qNum, newCoachPlan);
      }

      const aiTurn: ConversationTurn = { speaker: 'AI', text: question };
      setTranscript(prev => {
        const updated = [...prev, aiTurn];
        transcriptRef.current = updated;
        return updated;
      });
      
      setQuestionNumber(qNum + 1);
      setIsAIThinking(false);
      setActiveAgent(null);
      isSubmittingRef.current = false;

      // Detect session end
      const isEnd = qNum >= (isDrillMode ? 3 : 6)
        || question.toLowerCase().includes('end session')
        || question.toLowerCase().includes('that concludes')
        || question.toLowerCase().includes('click end');
      if (isEnd) setSessionDone(true);

      // Speak question then auto-start mic
      autoStartRef.current = !isEnd;
      speakText(question, () => {
        if (autoStartRef.current && !isEnd) startRecordingFn();
      });
    } catch (err) {
      setIsAIThinking(false);
      isSubmittingRef.current = false;
      const errMsg = err instanceof Error ? err.message : String(err);
      console.error('Gemini API error:', errMsg);
      // Show error in UI but DO NOT loop — don't auto-start mic
      setApiError(`AI connection error. Check your API key or network and click retry.`);
    }
  }, [role, company, interviewType, persona, speakText, startRecordingFn]);

  // ── Start session on mount ────────────────────────────────────────────────
  useEffect(() => {
    const timeout = setTimeout(() => askAI([], 0), 800);
    return () => clearTimeout(timeout);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Submit user answer ────────────────────────────────────────────────────
  // ── Voice stop commands ───────────────────────────────────────────────────
  const STOP_COMMANDS = [
    'end interview', 'stop interview', 'stop session',
    "i'm done", 'end session', "that's all", 'finish interview',
    'conclude interview', 'exit interview', 'stop'
  ];

  const submitAnswer = useCallback((answer: string) => {
    // Guard: prevent double-submission
    if (!answer.trim() || isAIThinking || isAISpeaking || isSubmittingRef.current || sessionDone) return;
    isSubmittingRef.current = true;

    const trimmed = answer.trim();
    const lower = trimmed.toLowerCase();

    // 🛑 Voice stop command detected → end session immediately
    if (STOP_COMMANDS.some(cmd => lower.includes(cmd))) {
      stopRecording();
      window.speechSynthesis?.cancel();
      handleEndSession();
      return;
    }

    const userTurn: ConversationTurn = { speaker: 'You', text: trimmed };
    const nextQNum = questionNumber;

    // Update transcript and track in ref
    const updatedTranscript = [...transcriptRef.current, userTurn];
    transcriptRef.current = updatedTranscript;
    setTranscript(updatedTranscript);
    setUserInput('');
    setLiveText('');

    // Ask AI with the updated history (NO setTimeout inside setState)
    setTimeout(() => askAI(updatedTranscript, nextQNum), 400);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAIThinking, isAISpeaking, sessionDone, questionNumber, askAI]);

  // ── Auto-submit when mic stops (with guard) ────────────────────────────────
  useEffect(() => {
    if (!isRecording && userInput.trim() && !isSubmittingRef.current) {
      const timeout = setTimeout(() => submitAnswer(userInput), 600);
      return () => clearTimeout(timeout);
    }
  }, [isRecording]); // Only depend on isRecording to avoid re-triggering

  // ── End Session ───────────────────────────────────────────────────────────
  const handleEndSession = async () => {
    setIsEnding(true);
    window.speechSynthesis?.cancel();
    if (isRecording) stopRecording();

    const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
    const duration = `${Math.floor(elapsed / 60)} min ${elapsed % 60} sec`;

    // Generate AI scorecard from the real transcript
    let scorecard;
    try {
      const aiScore = await generateAIScorecard(role, company, interviewType, transcript);
      scorecard = {
        date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        role, company, type: interviewType, duration,
        ...aiScore,
      };
    } catch {
      scorecard = {
        date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        role, company, type: interviewType, duration,
        score: 70, strengths: ['Good effort', 'Engaged with questions', 'Professional demeanor'],
        weaknesses: ['Add more specific examples', 'Quantify your impact'],
        advice: `Great session! For the ${role} role at ${company}, focus on using specific metrics in your examples.`,
        skills: [{ subject: 'Communication', score: 72 }, { subject: 'Technical Depth', score: 68 }, { subject: 'Problem Solving', score: 70 }, { subject: 'Clarity', score: 74 }],
      };
    }

    await addInterview(scorecard);
    
    // Skill Gap Sniper verification logic
    const sniperMatch = role.match(/\((.+) Focus\)/);
    if (isDrillMode && sniperMatch && sniperMatch[1]) {
      const verifiedSkill = sniperMatch[1];
      if (scorecard.score >= 70) {
        addVerifiedSkill(verifiedSkill);
      }
    }

    navigate('/dashboard/analytics');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* API Error Banner */}
      {apiError && (
        <div className="bg-danger/20 border-b border-danger/40 text-danger text-sm px-6 py-2 flex items-center justify-between">
          <span>⚠️ {apiError}</span>
          <button onClick={() => { setApiError(''); askAI(transcriptRef.current, questionNumber); }}
            className="ml-4 underline text-xs hover:opacity-80">Retry</button>
        </div>
      )}
      {/* Top Bar */}
      <header className="h-16 border-b border-border bg-card/50 backdrop-blur-md flex items-center justify-between px-6 z-10">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-danger animate-pulse" />
          <span className="font-medium text-white/80">AI Interview — Live</span>
          <span className="font-mono text-muted ml-4">{formatTime(timer)}</span>
          {questionNumber > 0 && (
            <span className="ml-2 text-xs bg-accent/20 border border-accent/30 text-accent rounded-full px-3 py-1">
              Q{questionNumber}
            </span>
          )}
        </div>
        <Button variant="danger" size="sm" className="gap-2" onClick={handleEndSession} disabled={isEnding}>
          <PhoneOff size={16} /> {isEnding ? 'Generating Scorecard…' : 'End Session'}
        </Button>
      </header>

      {/* Main Grid */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-3 p-6 gap-6 h-[calc(100vh-4rem)]">

        {/* Left — AI Interviewer */}
        <div className="lg:col-span-2 flex flex-col gap-6 h-full">
          <Card className="flex-1 relative overflow-hidden flex items-center justify-center bg-black/50 border-border/40" glass={false}>
            <div className="relative z-10 flex flex-col items-center">
              <motion.div
                animate={
                  isAISpeaking || isAIThinking
                    ? { scale: [1, 1.08, 1], boxShadow: ['0 0 0px #6366f1', '0 0 60px #6366f1', '0 0 0px #6366f1'] }
                    : isRecording
                    ? { scale: [1, 1.03, 1] }
                    : {}
                }
                transition={{ duration: isAISpeaking ? 0.6 : 2, repeat: Infinity }}
                className="w-32 h-32 rounded-full bg-gradient-to-br from-accent to-highlight flex items-center justify-center text-4xl mb-4 shadow-xl"
              >
                {interviewerAvatar}
              </motion.div>

              {/* Sound wave when AI speaks */}
              {isAISpeaking && (
                <div className="flex items-end gap-1 h-8 mb-3">
                  {Array.from({ length: 7 }).map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{ height: [6, 22 + i * 3, 6] }}
                      transition={{ duration: 0.45, repeat: Infinity, delay: i * 0.07 }}
                      className="w-2 bg-accent rounded-full"
                    />
                  ))}
                </div>
              )}

              {/* Thinking dots */}
              {isAIThinking && !isAISpeaking && (
                <div className="flex gap-1.5 mb-3">
                  {[0, 150, 300].map(d => (
                    <motion.div key={d} animate={{ scale: [1, 1.5, 1], opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: d / 1000 }}
                      className="w-2.5 h-2.5 rounded-full bg-accent"
                    />
                  ))}
                </div>
              )}

              <h2 className="text-2xl font-bold font-display">{persona} — {interviewerRole}</h2>
              <p className={`mt-2 text-sm font-medium transition-colors ${
                isAIThinking ? 'text-yellow-400' : isAISpeaking ? 'text-accent' : isRecording ? 'text-danger' : 'text-muted'
              }`}>
                {isAIThinking ? '🧠 Thinking…' : isAISpeaking ? '🔊 Speaking…' : isRecording ? '🎙️ Listening to you…' : '⏳ Waiting'}
              </p>

              {/* Skip button */}
              {isAISpeaking && (
                <Button variant="outline" size="sm" className="mt-3 text-xs px-3 py-1"
                  onClick={() => {
                    window.speechSynthesis?.cancel();
                    setIsAISpeaking(false);
                    autoStartRef.current = false;
                    startRecordingFn();
                  }}>
                  Skip → Answer now
                </Button>
              )}
            </div>

            {/* User PIP */}
            {isVideoOn && (
              <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                className="absolute bottom-4 right-4 w-36 h-24 rounded-xl border border-white/20 bg-secondary/80 backdrop-blur-md overflow-hidden shadow-2xl flex items-center justify-center z-20">
                <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-black/60 px-1.5 py-0.5 rounded text-[8px] font-bold text-white uppercase tracking-wider">
                  <span className={`w-1.5 h-1.5 rounded-full ${isRecording ? 'bg-danger animate-pulse' : 'bg-success'}`} /> You
                </div>
                <div className="text-xs text-muted flex flex-col items-center">
                  <span className="text-lg">👤</span>
                  <span className="text-[10px] mt-1 font-semibold text-white/80">Candidate</span>
                </div>
              </motion.div>
            )}

            <div className={`absolute inset-0 border-2 rounded-2xl transition-colors duration-500 ${
              isAISpeaking ? 'border-accent/60' : isRecording ? 'border-danger/50' : 'border-transparent'
            }`} />
          </Card>

          {/* Controls */}
          <Card className="flex flex-col gap-4 p-6">
            <div className="flex items-center gap-4">
              <Button
                onClick={() => isRecording ? stopRecording() : startRecording()}
                variant={isRecording ? 'primary' : 'outline'}
                disabled={isAISpeaking || isAIThinking}
                className={`w-14 h-14 rounded-full p-0 flex items-center justify-center transition-all ${
                  isRecording ? 'animate-pulse shadow-[0_0_30px_rgba(239,68,68,0.5)] bg-danger hover:bg-danger/90' : ''
                } ${(isAISpeaking || isAIThinking) ? 'opacity-40 cursor-not-allowed' : ''}`}
              >
                {isRecording ? <Mic size={24} /> : <MicOff size={24} className="text-muted" />}
              </Button>

              <Button onClick={() => setIsVideoOn(!isVideoOn)} variant={isVideoOn ? 'primary' : 'outline'}
                className={`w-14 h-14 rounded-full p-0 flex items-center justify-center transition-all ${isVideoOn ? 'bg-accent text-white' : ''}`}>
                {isVideoOn ? <Video size={24} /> : <VideoOff size={24} className="text-muted" />}
              </Button>

              {/* Waveform */}
              <div className="flex items-center gap-1 h-12 flex-1 mx-4 justify-center">
                {Array.from({ length: 28 }).map((_, i) => (
                  <motion.div key={i}
                    animate={{ height: isRecording ? Math.random() * 36 + 6 : 4 }}
                    transition={{ duration: 0.15, repeat: Infinity, repeatType: 'mirror', delay: i * 0.02 }}
                    className={`w-1.5 rounded-full ${isRecording ? 'bg-danger' : 'bg-accent/30'}`}
                  />
                ))}
              </div>

              <div className="text-right text-sm">
                <p className={`font-bold mb-1 ${isRecording ? 'text-danger' : isAISpeaking ? 'text-accent' : isAIThinking ? 'text-yellow-400' : 'text-muted'}`}>
                  {isRecording ? '● REC' : isAISpeaking ? '🔊 AI Speaking' : isAIThinking ? '🧠 Thinking' : 'Mic Off'}
                </p>
                <p className="text-muted text-xs">{speechSupported ? 'Gemini AI' : 'Use text below'}</p>
              </div>
            </div>

            {/* Text input fallback */}
            <div className="flex gap-3 items-end">
              <textarea
                className="flex-1 bg-secondary/50 border border-border/60 rounded-xl px-4 py-3 text-sm text-white/90 placeholder:text-muted resize-none focus:outline-none focus:border-accent/60 transition-colors"
                placeholder={speechSupported ? 'Or type your answer here and press Enter…' : 'Type your answer here…'}
                rows={2}
                value={userInput + liveText}
                onChange={e => setUserInput(e.target.value)}
                disabled={isAIThinking || isAISpeaking}
                onKeyDown={e => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    const fullText = userInput + (liveText ? ' ' + liveText : '');
                    if (fullText.trim()) submitAnswer(fullText);
                  }
                }}
              />
              <Button onClick={() => {
                  const fullText = userInput + (liveText ? ' ' + liveText : '');
                  if (fullText.trim()) submitAnswer(fullText);
                }} 
                disabled={!(userInput.trim() || liveText.trim()) || isAIThinking || isAISpeaking}
                variant="primary" className="h-[72px] px-5 rounded-xl">
                <Send size={18} />
              </Button>
            </div>
          </Card>
        </div>

        {/* Right — Transcript + Tip */}
        <div className="flex flex-col gap-6 h-full">
          <Card className="flex-1 flex flex-col p-0 overflow-hidden border-border/50">
            <div className="p-4 border-b border-border/50 bg-secondary/30 flex items-center gap-2">
              <FileText size={18} />
              <h3 className="font-bold">Live Transcript</h3>
              {isDrillMode && (
                <span className="ml-2 bg-accent/20 text-accent text-xs px-2 py-0.5 rounded border border-accent/30 font-bold uppercase tracking-wider">
                  🎯 Rapid Drill
                </span>
              )}
              {isAIThinking && activeAgent && (
                <div className="ml-auto flex items-center gap-2 text-xs font-mono bg-secondary/80 px-3 py-1 rounded-md border border-border/50">
                  {activeAgent === 'Evaluator' && <><Eye size={14} className="text-blue-400 animate-pulse" /> Evaluating answer...</>}
                  {activeAgent === 'Memory' && <><Database size={14} className="text-purple-400 animate-pulse" /> Storing patterns...</>}
                  {activeAgent === 'Coach' && <><ListChecks size={14} className="text-green-400 animate-pulse" /> Formulating plan...</>}
                  {activeAgent === 'Interviewer' && <><BrainCircuit size={14} className="text-yellow-400 animate-pulse" /> Generating question...</>}
                </div>
              )}
            </div>
            
            {coachPlan && (
              <div className="bg-accent/10 border-b border-accent/20 p-3 px-4 flex items-start gap-3 text-sm">
                <div className="mt-0.5"><ListChecks size={16} className="text-accent" /></div>
                <div>
                  <p className="font-bold text-accent text-xs uppercase tracking-wider mb-1">Learning Coach Focus</p>
                  <p className="text-white/80 text-xs">{coachPlan}</p>
                </div>
              </div>
            )}

            <div className="flex-1 p-4 overflow-y-auto space-y-4">
              <AnimatePresence initial={false}>
                {transcript.map((msg, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    className={`flex flex-col ${msg.speaker === 'You' ? 'items-end' : 'items-start'}`}>
                    <span className="text-xs text-muted mb-1 font-medium">
                      {msg.speaker === 'AI' ? persona : 'You'}
                    </span>
                    <div className={`p-3 rounded-2xl max-w-[92%] text-sm leading-relaxed ${
                      msg.speaker === 'AI'
                        ? 'bg-secondary/80 border border-border/50 rounded-tl-sm text-white/90'
                        : 'bg-accent text-white rounded-tr-sm'
                    }`}>
                      {msg.text}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Thinking indicator in transcript */}
              {isAIThinking && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-start">
                  <span className="text-xs text-muted mb-1">{persona}</span>
                  <div className="p-3 rounded-2xl bg-secondary/50 border border-accent/20 flex gap-1.5 items-center">
                    {[0, 150, 300].map(d => (
                      <motion.div key={d} animate={{ scale: [1, 1.4, 1] }}
                        transition={{ duration: 0.7, repeat: Infinity, delay: d / 1000 }}
                        className="w-2 h-2 rounded-full bg-accent"
                      />
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Live speech preview */}
              {isRecording && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-end">
                  <span className="text-xs text-muted mb-1">You</span>
                  <div className="p-3 rounded-2xl max-w-[92%] text-sm bg-accent/20 border border-accent/30 text-white/60 italic">
                    {liveText || (
                      <span className="flex items-center gap-1">
                        Listening
                        {[0, 100, 200].map(d => (
                          <span key={d} className="animate-bounce" style={{ animationDelay: `${d}ms` }}>.</span>
                        ))}
                      </span>
                    )}
                    {userInput && <span className="block mt-1 text-white/80 not-italic">{userInput}</span>}
                  </div>
                </motion.div>
              )}

              <div ref={transcriptEndRef} />
            </div>
          </Card>

          {/* Coach Tip */}
          <Card className="p-4 bg-warning/5 border-warning/20 shrink-0">
            <div className="flex gap-3">
              <AlertCircle className="text-warning shrink-0 mt-0.5" size={18} />
              <div>
                <h4 className="text-sm font-bold text-warning mb-1">Coach Tip</h4>
                <p className="text-sm text-white/70">{coachTip}</p>
              </div>
            </div>
          </Card>

          {/* Stop Command Hint */}
          <Card className="p-4 bg-danger/5 border-danger/20 shrink-0">
            <div className="flex gap-3 items-start">
              <span className="text-lg shrink-0">🛑</span>
              <div>
                <h4 className="text-sm font-bold text-danger mb-1">Stop Command</h4>
                <p className="text-sm text-white/60">
                  Say <span className="font-bold text-white/90">"end interview"</span> anytime to conclude and see your scorecard.
                </p>
                <p className="text-xs text-muted mt-1">Also works: "I'm done" · "stop session" · "finish interview"</p>
              </div>
            </div>
          </Card>

        </div>
      </main>
    </div>
  );
}
