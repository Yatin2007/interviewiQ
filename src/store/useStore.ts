import { create } from 'zustand';
import { loginWithGoogle, logoutFromFirebase } from '@/lib/firebase';
import { fetchUserInterviews, saveInterviewResult } from '@/lib/db';

export interface User {
  name: string;
  email: string;
  photoURL?: string;
  googleLinked?: boolean;
  githubLinked?: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  targetRole: string;
  targetCompany: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  aiPersona: 'Sarah' | 'David';
}

export interface ResumeAnalysis {
  text: string;
  role: string;
  experience: string;
  strengths: string[];
  weaknesses: string[];
  advice: string;
  filename: string;
}

export interface InterviewRecord {
  id: string;
  date: string;
  role: string;
  company: string;
  type: string;
  score: number;
  duration: string;
  skills: { subject: string; score: number }[];
  strengths: string[];
  weaknesses: string[];
  advice: string;
}

interface AppState {
  user: User | null;
  profile: UserProfile;
  history: InterviewRecord[];
  resumeData: ResumeAnalysis | null;
  verifiedSkills: string[];
  login: (email: string) => void;
  loginGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (profile: Partial<UserProfile>) => void;
  setResumeData: (data: ResumeAnalysis | null) => void;
  addVerifiedSkill: (skill: string) => void;
  addInterview: (record: Omit<InterviewRecord, 'id'> & { id?: string }) => Promise<void>;
}

const DEFAULT_PROFILE: UserProfile = {
  name: 'Candidate Name',
  email: 'email@example.com',
  targetRole: 'Software Engineer',
  targetCompany: 'Google',
  difficulty: 'Intermediate',
  aiPersona: 'Sarah',
};

const INITIAL_HISTORY: InterviewRecord[] = [];

export const useStore = create<AppState>((set) => {
  return {
    user: null,
    profile: DEFAULT_PROFILE,
    history: INITIAL_HISTORY,
    resumeData: null,
    verifiedSkills: [],

    login: async (email: string) => {
      const name = email.split('@')[0].split('.').map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
      const newUser = {
        name: name,
        email: email,
        photoURL: `https://api.dicebear.com/7.x/adventurer/svg?seed=${email}`,
        googleLinked: false,
        githubLinked: false,
      };

      // Load Firestore records for this user using email as the identifier
      let dbHistory: InterviewRecord[] = [];
      try {
        const records = await fetchUserInterviews(email);
        dbHistory = records.map(r => ({
          id: r.id || '',
          date: r.date,
          role: r.role,
          company: r.company,
          type: r.type,
          score: r.score,
          duration: r.duration,
          skills: r.skills || [],
          strengths: r.strengths || [],
          weaknesses: r.weaknesses || [],
          advice: r.advice || ''
        }));
      } catch (err) {
        console.warn("Firestore history fetch failed:", err);
      }

      set({ 
        user: newUser,
        profile: {
          name: newUser.name,
          email: newUser.email,
          targetRole: 'Software Engineer',
          targetCompany: 'Google',
          difficulty: 'Intermediate',
          aiPersona: 'Sarah',
        },
        history: dbHistory
      });
    },

    loginGoogle: async () => {
      const firebaseUser = await loginWithGoogle();
      if (!firebaseUser) throw new Error('Google sign-in failed');

      const googleUser: User = {
        name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
        email: firebaseUser.email || '',
        photoURL: firebaseUser.photoURL || `https://api.dicebear.com/7.x/adventurer/svg?seed=${firebaseUser.email}`,
        googleLinked: true,
        githubLinked: false,
      };

      // Load existing interview history from Firestore
      let dbHistory: InterviewRecord[] = [];
      try {
        const records = await fetchUserInterviews(googleUser.email);
        dbHistory = records.map(r => ({
          id: r.id || '',
          date: r.date,
          role: r.role,
          company: r.company,
          type: r.type,
          score: r.score,
          duration: r.duration,
          skills: r.skills || [],
          strengths: r.strengths || [],
          weaknesses: r.weaknesses || [],
          advice: r.advice || ''
        }));
      } catch {
        console.warn('Could not load Firestore history for Google user.');
      }

      set({
        user: googleUser,
        profile: {
          name: googleUser.name,
          email: googleUser.email,
          targetRole: 'Software Engineer',
          targetCompany: 'Google',
          difficulty: 'Intermediate',
          aiPersona: 'Sarah',
        },
        history: dbHistory
      });
    },

    logout: async () => {
      try {
        await logoutFromFirebase();
      } catch (err) {
        console.error("Firebase logout failed:", err);
      }
      set({ user: null, history: [] });
    },

    updateProfile: (profileUpdates) => {
      set((state) => ({
        profile: { ...state.profile, ...profileUpdates },
      }));
    },

    setResumeData: (data) => {
      set({ resumeData: data });
    },

    addVerifiedSkill: (skill) => {
      set((state) => ({
        verifiedSkills: state.verifiedSkills.includes(skill) 
          ? state.verifiedSkills 
          : [...state.verifiedSkills, skill]
      }));
    },

    addInterview: async (record) => {
      const user = useStore.getState().user;
      const recordId = record.id || `#${Math.floor(1000 + Math.random() * 9000)}-${Math.random().toString(36).substring(2, 4).toUpperCase()}`;
      
      const newRecord: InterviewRecord = {
        ...record,
        id: recordId
      };

      if (user) {
        try {
          await saveInterviewResult(user.email, newRecord);
        } catch (err) {
          console.error("Could not sync record to Firestore:", err);
        }
      }

      set((state) => ({
        history: [newRecord, ...state.history],
      }));
    },
  };
});
