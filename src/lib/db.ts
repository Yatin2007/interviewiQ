import { db } from './firebase';
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where
} from 'firebase/firestore';

export interface FirebaseInterviewRecord {
  id?: string;
  userId: string;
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
  timestamp: string;
}

// Save completed mock interview report
export const saveInterviewResult = async (userId: string, record: Omit<FirebaseInterviewRecord, 'userId' | 'timestamp'>) => {
  try {
    const docRef = await addDoc(collection(db, "interviews"), {
      userId,
      ...record,
      timestamp: new Date().toISOString()
    });
    return docRef.id;
  } catch (error) {
    console.error("Error saving interview to Firestore:", error);
    throw error;
  }
};

// Fetch user's previous mock sessions
export const fetchUserInterviews = async (userId: string) => {
  try {
    // Simple query - no composite index needed (sort in JS)
    const q = query(
      collection(db, "interviews"), 
      where("userId", "==", userId)
    );
    const querySnapshot = await getDocs(q);
    const records: FirebaseInterviewRecord[] = [];
    querySnapshot.forEach((doc) => {
      records.push({ id: doc.id, ...doc.data() } as FirebaseInterviewRecord);
    });
    // Sort by timestamp descending in JS (avoids needing a Firestore composite index)
    records.sort((a, b) => (b.timestamp || '').localeCompare(a.timestamp || ''));
    return records;
  } catch (error) {
    console.error("Error fetching interviews from Firestore:", error);
    throw error;
  }
};
