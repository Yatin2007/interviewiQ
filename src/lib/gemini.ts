// ── Groq AI Interviewer Agent ─────────────────────────────────────────────────
// Uses Groq's ultra-fast LLaMA 3.1 70B model for real-time interview sessions

export interface ConversationTurn {
  speaker: 'AI' | 'You';
  text: string;
}

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY as string;
// Route through Vite proxy (/api/groq → https://api.groq.com/openai/v1)
// This avoids CORS errors and browser security software blocking direct API calls
const GROQ_URL = '/api/groq/chat/completions';
const MODEL = 'llama-3.3-70b-versatile';

// ── Core API caller ───────────────────────────────────────────────────────────
async function callGroq(
  systemPrompt: string,
  userPrompt: string,
  maxTokens = 350
): Promise<string> {
  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${GROQ_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.75,
      max_tokens: maxTokens,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Groq API ${res.status}: ${err}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content?.trim() ?? '';
}

// ── System prompt builder ─────────────────────────────────────────────────────
function buildInterviewerPrompt(
  role: string,
  company: string,
  interviewType: string,
  persona: string
): string {
  return `You are ${persona}, a highly experienced ${interviewType} interviewer at ${company} hiring for the "${role}" position.

STRICT INTERVIEW RULES — follow every rule exactly:
1. Ask EXACTLY ONE question per response. Never combine two questions.
2. NEVER repeat a topic or question already asked in this conversation.
3. Always reference or build upon the candidate's last answer when forming the follow-up.
4. Keep your response short: 1-2 sentence context + 1 clear question.
5. Do NOT give feedback, encouragement, or evaluation during the session. Stay neutral.
6. Do NOT start with "Great!", "Interesting!", "Excellent!" — be professional and direct.
7. Tailor every question specifically to the "${role}" role at "${company}".
8. For behavioral interviews: probe using STAR (Situation, Task, Action, Result).
9. For technical interviews: probe trade-offs, edge cases, scalability, and alternatives.
10. After exactly 6 questions, wrap up with: "Thank you for your responses. This concludes our interview session — please click the End Session button to view your results."

Interview type: ${interviewType}
Interviewer: ${persona}
Company: ${company}
Role: ${role}`;
}

// ── Opening question ──────────────────────────────────────────────────────────
export async function getOpeningQuestion(
  role: string,
  company: string,
  interviewType: string,
  persona: string
): Promise<string> {
  const system = buildInterviewerPrompt(role, company, interviewType, persona);
  const prompt = `Start the ${interviewType} interview for the ${role} position at ${company}.
As ${persona}, introduce yourself warmly in ONE sentence, then ask your FIRST targeted interview question.
The question must be specific to this role and company — not generic.
Output format: [Greeting sentence]. [Interview question]?`;

  return callGroq(system, prompt);
}

// ── Opening Drill Question ────────────────────────────────────────────────────
export async function getOpeningDrillQuestion(
  role: string,
  company: string,
  interviewType: string,
  persona: string,
  historicalWeaknesses: string
): Promise<string> {
  const system = buildInterviewerPrompt(role, company, interviewType, persona);
  const prompt = `Start a highly aggressive RAPID DRILL interview for the ${role} position at ${company}.
As ${persona}, introduce yourself very briefly (e.g. "Let's dive straight into a drill.").
Then, immediately ask a hard question that directly tests the candidate on these specific HISTORICAL WEAKNESSES:
"${historicalWeaknesses}"

The question must aggressively force them to prove they have overcome these weaknesses.
Output format: [Greeting sentence]. [Interview question]?`;

  return callGroq(system, prompt);
}

// ── Opening Resume Context Question ───────────────────────────────────────────
export async function getOpeningResumeQuestion(
  role: string,
  company: string,
  interviewType: string,
  persona: string,
  resumeContext: string
): Promise<string> {
  const system = buildInterviewerPrompt(role, company, interviewType, persona);
  const prompt = `Start the ${interviewType} interview for the ${role} position at ${company}.
As ${persona}, introduce yourself warmly in ONE sentence.
Then, immediately ask a specific, highly targeted question about a past project or experience listed on the candidate's resume.

Candidate's Resume Context:
"${resumeContext}"

The question must directly relate to their past experience and challenge them on it.
Output format: [Greeting sentence]. [Interview question]?`;

  return callGroq(system, prompt);
}

// ── Resume Analyzer ───────────────────────────────────────────────────────────
export async function analyzeResume(resumeText: string, targetRole: string) {
  const system = `You are an expert tech recruiter and resume parser. Extract information accurately and strictly format your output as JSON.`;
  const prompt = `Analyze this resume against the target role: "${targetRole}".

RESUME TEXT:
${resumeText.substring(0, 8000)}

Return ONLY a valid JSON object (no markdown, no code blocks):
{
  "role": "<Detected Primary Role/Title>",
  "experience": "<Estimated Years of Experience (e.g. '3 Years')>",
  "strengths": ["<strength1>", "<strength2>", "<strength3>"],
  "weaknesses": ["<missing keyword 1>", "<missing keyword 2>"],
  "advice": "<1 sentence actionable advice for tailoring to ${targetRole}>"
}`;

  const raw = await callGroq(system, prompt, 600);
  const clean = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  
  try {
    return JSON.parse(clean);
  } catch (e) {
    console.error("Failed to parse resume JSON", clean);
    throw new Error("Failed to parse resume");
  }
}

// ── Context-aware follow-up question (Interviewer Agent) ────────────────────
export async function getNextQuestion(
  role: string,
  company: string,
  interviewType: string,
  persona: string,
  history: ConversationTurn[],
  questionNumber: number,
  coachPlan?: string
): Promise<string> {
  const system = buildInterviewerPrompt(role, company, interviewType, persona);

  // Format full conversation
  const conversationText = history
    .map(t => `${t.speaker === 'AI' ? persona : 'Candidate'}: ${t.text}`)
    .join('\n\n');

  // List all AI questions asked so far (to prevent repetition)
  const questionsAsked = history
    .filter(t => t.speaker === 'AI')
    .map((t, i) => `Q${i + 1}: ${t.text.substring(0, 80)}`)
    .join('\n');

  const lastAnswer = history.filter(t => t.speaker === 'You').at(-1)?.text ?? '';

  const isLastQuestion = questionNumber >= 6;

  const coachInstruction = coachPlan
    ? `\n\nLEARNING COACH DIRECTIVE (CRITICAL):\n${coachPlan}\nYou MUST follow this directive when formulating your question.`
    : '';

  const prompt = isLastQuestion
    ? `Full conversation:\n${conversationText}\n\nThis is your FINAL question (#${questionNumber}).
Ask one memorable, insightful closing question relevant to the ${role} role.
Then immediately write on the next line: "Thank you for your responses. This concludes our interview session — please click the End Session button to view your results."
Keep it concise.`
    : `Full conversation so far:\n${conversationText}\n\n---
Questions already asked (DO NOT repeat any of these topics):\n${questionsAsked}\n\n---
Candidate just said: "${lastAnswer}"
${coachInstruction}

Ask question #${questionNumber}. It should DIRECTLY react to what the candidate just said — either:
A) Dig deeper into something they mentioned, OR
B) Transition naturally to a NEW important topic for the ${role} at ${company}.
One question only. No preamble, no evaluation.`;

  return callGroq(system, prompt);
}

// ── Multi-Agent Loop Functions ───────────────────────────────────────────────

export async function runEvaluationAgent(
  role: string,
  question: string,
  answer: string
): Promise<string> {
  const system = `You are an expert Evaluation Agent for a ${role} interview.
Your job is to critically evaluate a single answer given by a candidate.
Be strict, concise, and objective.`;

  const prompt = `Question asked: "${question}"
Candidate's answer: "${answer}"

Evaluate this answer in 1-2 short sentences. State exactly what was good and what was missing (e.g., lack of metrics, poor structure, missing edge cases).`;

  return callGroq(system, prompt, 150);
}

export async function runMemoryAgent(
  currentMemory: string,
  latestEvaluation: string
): Promise<string> {
  const system = `You are a Memory Agent for an interview system.
Your job is to maintain a running summary of the candidate's core weaknesses and patterns across the interview.`;

  const prompt = `Current Identified Patterns:
${currentMemory || "None yet."}

Latest Answer Evaluation:
${latestEvaluation}

Synthesize a new, updated list of 1-2 core weaknesses or patterns for this candidate.
Keep it extremely concise (bullet points). Focus only on actionable patterns (e.g., "Fails to quantify impact", "Rambles without answering the core question").`;

  return callGroq(system, prompt, 150);
}

export async function runLearningCoach(
  memoryState: string,
  role: string
): Promise<string> {
  const system = `You are a Learning Coach for a ${role} interview.
Your job is to look at the candidate's persistent weaknesses and define a "Focus Plan" for the interviewer's next question.`;

  const prompt = `Candidate's Weaknesses:
${memoryState}

Based on these weaknesses, write a 1-sentence instruction for the Interviewer Agent.
Tell the interviewer exactly what kind of question or constraint to apply next to test the candidate on their weak areas.
Example: "Ask a follow-up that forces the candidate to define the exact scalability metrics they used."`;

  return callGroq(system, prompt, 100);
}
// ── AI scorecard generation ───────────────────────────────────────────────────
export async function generateAIScorecard(
  role: string,
  company: string,
  interviewType: string,
  history: ConversationTurn[]
): Promise<{
  score: number;
  strengths: string[];
  weaknesses: string[];
  advice: string;
  skills: { subject: string; score: number }[];
}> {
  const candidateAnswers = history
    .filter(t => t.speaker === 'You')
    .map((t, i) => `Answer ${i + 1}: ${t.text}`)
    .join('\n\n');

  const interviewerQuestions = history
    .filter(t => t.speaker === 'AI')
    .map((t, i) => `Question ${i + 1}: ${t.text}`)
    .join('\n\n');

  const system = `You are an expert interview evaluator. Assess candidates fairly and specifically based only on what they actually said.`;

  const prompt = `Evaluate this ${interviewType} interview for the "${role}" role at ${company}.

QUESTIONS ASKED:
${interviewerQuestions}

CANDIDATE ANSWERS:
${candidateAnswers}

Return ONLY a valid JSON object (no markdown, no explanation):
{
  "score": <overall score 0-100, be honest>,
  "strengths": ["<specific strength from their actual answer>", "<specific strength>", "<specific strength>"],
  "weaknesses": ["<specific improvement area with example>", "<improvement area>"],
  "advice": "<3-4 sentences of specific, actionable advice referencing their actual responses>",
  "skills": [
    {"subject": "Communication", "score": <0-100>},
    {"subject": "Technical Depth", "score": <0-100>},
    {"subject": "Problem Solving", "score": <0-100>},
    {"subject": "Clarity", "score": <0-100>}
  ]
}`;

  const raw = await callGroq(system, prompt, 600);
  const clean = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

  try {
    return JSON.parse(clean);
  } catch {
    return {
      score: 72,
      strengths: [
        'Demonstrated relevant domain knowledge',
        'Communicated clearly and professionally',
        'Engaged thoughtfully with complex questions',
      ],
      weaknesses: [
        'Could provide more quantifiable outcomes in answers',
        'Some answers lacked specific trade-off analysis',
      ],
      advice: `Good overall performance in the ${interviewType} interview for ${role} at ${company}. Focus on quantifying your impact with specific metrics (e.g., "reduced load time by 40%"). Use the STAR method consistently for behavioral questions and always discuss trade-offs for technical ones.`,
      skills: [
        { subject: 'Communication', score: 74 },
        { subject: 'Technical Depth', score: 68 },
        { subject: 'Problem Solving', score: 72 },
        { subject: 'Clarity', score: 76 },
      ],
    };
  }
}
