import { useState, useRef, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useStore } from '@/store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Brain, 
  Send, 
  Bot,
  User
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
}

const INITIAL_COACH_MESSAGES: ChatMessage[] = [
  {
    id: '1',
    sender: 'ai',
    text: "Hello! I'm your AI Interview Coach. I've analyzed your recent System Design mock session (#9042-XJ).\n\nYour core scalability arguments were strong, but you need to practice hashing ring details and consistent database sharding configurations. Ask me anything about system design, STAR behavioral responses, or how to phrase database sharding trade-offs!"
  }
];

export default function Coach() {
  const profile = useStore((state) => state.profile);
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_COACH_MESSAGES);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = () => {
    if (!inputValue.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: inputValue
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      let responseText = "That's a very common question in technical interviews. Let me break down the response structure for you:\n\n";
      
      const query = inputValue.toLowerCase();
      if (query.includes('consistent hashing') || query.includes('sharding') || query.includes('database')) {
        responseText += `**Consistent Hashing Explanation**:\n\n1. **The Hash Ring**: Imagine a ring with values from 0 to 2^32-1. Both servers and database keys are hashed and mapped to this ring.\n2. **Mapping Keys**: A key is assigned to the first server it encounters moving clockwise.\n3. **Why it matters**: In standard hashing (hash(key) % N), adding a server moves almost all keys. With consistent hashing, only a fraction of keys (K/N) are remapped. This protects databases from cache-stampede issues.\n\n**Interviewer Pro-tip**: Mention virtual nodes (vnodes) to prevent uneven key distribution across servers. It shows senior-level depth!`;
      } else if (query.includes('star') || query.includes('behavioral')) {
        responseText += `**How to Master the STAR Method**:\n\n* **Situation**: Briefly describe the context (15% of your answer).\n* **Task**: State what your specific responsibility was (10%).\n* **Action**: Explain the exact steps you took. Use "I", not "we" (60% of your answer).\n* **Result**: Explain what happened. *Must be quantified* (e.g. "reduced latency by 40%") (15%).\n\n**Interviewer Pro-tip**: Always highlight a failure or bottleneck you overcame in the 'Action' phase to show resilience.`;
      } else if (query.includes('cap') || query.includes('cap theorem')) {
        responseText += `**The CAP Theorem (Consistency, Availability, Partition Tolerance)**:\n\n1. In distributed databases, you can only guarantee **two out of three** properties when a network partition (P) occurs.\n2. Since partitions are inevitable, your system design must choose between **Consistency** (all nodes see same data) or **Availability** (every query gets a non-error response).\n\n**Interviewer Pro-tip**: Relate this to databases. E.g. "For MongoDB we prioritize CP, but for DynamoDB/Cassandra we prioritize AP and support eventual consistency."`;
      } else {
        responseText += `To structure this answer for your **${profile.targetRole}** target role at **${profile.targetCompany}**:\n\n1. **State the core constraint**: Outline database scaling or API architectural implications immediately.\n2. **Discuss trade-offs**: Mention why you would choose MongoDB vs PostgreSQL, or monolith vs microservices.\n3. **STAR Frame**: Structure your engineering decisions as active actions you took under concrete performance bottlenecks.\n\nIs there a specific engineering scenario or behavioral query you would like me to frame?`;
      }

      const aiResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: responseText
      };

      setMessages(prev => [...prev, aiResponse]);
      setIsTyping(false);
    }, 1500);
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-10rem)] flex flex-col">
      
      {/* Chat Container */}
      <Card className="flex-1 flex flex-col p-0 overflow-hidden border-border/40 relative">
        
        {/* Header */}
        <div className="p-5 border-b border-border/50 bg-secondary/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent/15 border border-accent/20 flex items-center justify-center text-accent">
              <Brain size={22} />
            </div>
            <div>
              <h2 className="font-bold font-display text-base">AI Interview Coach</h2>
              <p className="text-xs text-success flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 bg-success rounded-full animate-pulse" /> Active Session
              </p>
            </div>
          </div>
          <span className="text-xs text-muted font-mono bg-white/5 px-2.5 py-1 rounded-full">Model: Gemini 3.5 Flash</span>
        </div>

        {/* Messages Area */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6 scrollbar-thin">
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-4 items-start ${msg.sender === 'user' ? 'justify-end' : ''}`}
              >
                {msg.sender === 'ai' && (
                  <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white shrink-0 text-sm font-bold">
                    <Bot size={16} />
                  </div>
                )}
                
                <div className={`p-4 rounded-2xl max-w-[85%] text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.sender === 'user'
                    ? 'bg-accent text-white rounded-tr-sm'
                    : 'bg-secondary/40 border border-border/40 text-white/90 rounded-tl-sm'
                }`}>
                  {msg.text}
                </div>

                {msg.sender === 'user' && (
                  <div className="w-8 h-8 rounded-lg bg-highlight flex items-center justify-center text-black shrink-0 text-sm font-bold">
                    <User size={16} />
                  </div>
                )}
              </motion.div>
            ))}

            {isTyping && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4 items-start">
                <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-white shrink-0 text-sm font-bold">
                  <Bot size={16} />
                </div>
                <div className="p-4 rounded-2xl bg-secondary/40 border border-border/40 text-muted rounded-tl-sm flex items-center gap-1.5">
                  Coach thinking
                  <span className="flex gap-0.5"><span className="animate-bounce font-extrabold">.</span><span className="animate-bounce font-extrabold" style={{animationDelay: '100ms'}}>.</span><span className="animate-bounce font-extrabold" style={{animationDelay: '200ms'}}>.</span></span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={chatEndRef} />
        </div>

        {/* Quick suggestions */}
        <div className="p-3 bg-secondary/10 border-t border-border/40 flex flex-wrap gap-2">
          {[
            "Explain database sharding",
            "What is CAP Theorem?",
            "Draft a STAR method behavioral answer"
          ].map(suggest => (
            <button 
              key={suggest} 
              onClick={() => { setInputValue(suggest); }}
              className="text-xs px-3 py-1.5 rounded-full border border-border/60 bg-white/5 text-muted hover:text-white hover:border-accent hover:bg-accent/10 transition-all font-medium"
            >
              {suggest}
            </button>
          ))}
        </div>

        {/* Message Input Box */}
        <div className="p-4 border-t border-border/50 bg-background/50 flex gap-2">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSend(); }}
            placeholder="Ask the coach for scaling tips or behavioral STAR frameworks..."
            className="flex-1 bg-secondary/50 border border-border rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-accent transition-all placeholder:text-muted"
          />
          <Button onClick={handleSend} size="sm" className="w-12 h-12 p-0 flex items-center justify-center shrink-0">
            <Send size={18} />
          </Button>
        </div>

      </Card>
    </div>
  );
}
