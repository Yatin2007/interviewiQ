# Developer Integration Guide: Firebase Authentication & Firestore

This guide provides step-by-step instructions to link **InterviewIQ** with your production Google Firebase console. By the end of this guide, you will have live **Google Sign-In** and **Firestore** database saving.

---

## Step 1: Create a Firebase Project

1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Click **Add Project** and give it a name (e.g., `interviewiq-prod`).
3. (Optional) Enable or disable Google Analytics, then click **Create Project**.
4. Once loaded, click the **Web icon (</>)** in the center dashboard to register a new Web App.
5. Give your Web App a nickname and click **Register app**.
6. Copy the `firebaseConfig` credentials object shown on the screen (you will paste this in the React app).

---

## Step 2: Install Firebase SDK

Run the following command in your terminal (`interviewiq-web` directory):

```bash
npm install firebase
```

---

## Step 3: Initialize Firebase in React

Create a file named `src/lib/firebase.ts` to host the initialization:

```typescript
// src/lib/firebase.ts
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  GoogleAuthProvider, 
  signInWithPopup,
  signOut
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Paste your configuration from Step 1 here
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Google Auth popup helper
export const loginWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    // This gives you a Google Access Token. You can use it to access Google APIs.
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const token = credential?.accessToken;
    // The signed-in user info
    const user = result.user;
    return user;
  } catch (error) {
    console.error("Google Sign-In Error", error);
    throw error;
  }
};

// Sign Out helper
export const logoutFromFirebase = async () => {
  await signOut(auth);
};
```

---

## Step 4: Enable Authentication & Firestore Database

### 1. Enable Google Provider in Firebase Console
- In the Firebase Console sidebar, go to **Build** > **Authentication**.
- Click the **Sign-in method** tab.
- Click **Add new provider** and select **Google**.
- Enable the toggle, configure your support email, and click **Save**.

### 2. Create Firestore Database
- In the Firebase Console sidebar, go to **Build** > **Firestore Database**.
- Click **Create Database**.
- Select a location near your users.
- Select **Start in Test Mode** (for initial development) or **Production Mode**.
  - If selecting Production Mode, edit the rules tab to allow users to read/write their own records:
  ```javascript
  rules_version = '2';
  service cloud.firestore {
    match /databases/{database}/documents {
      match /users/{userId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
      match /interviews/{interviewId} {
        allow read, write: if request.auth != null && resource.data.userId == request.auth.uid;
        allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
      }
    }
  }
  ```

---

## Step 5: Read & Write Interview Logs to Firestore

Create database utility wrappers to fetch and upload user mock logs:

```typescript
// src/lib/db.ts
import { db } from './firebase';
import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  orderBy,
  doc,
  setDoc
} from 'firebase/firestore';

export interface FirebaseInterviewRecord {
  userId: string;
  date: string;
  role: string;
  company: string;
  type: string;
  score: number;
  duration: string;
  advice: string;
  strengths: string[];
  weaknesses: string[];
}

// Upload a new interview log
export const saveInterviewResult = async (userId: string, record: Omit<FirebaseInterviewRecord, 'userId'>) => {
  try {
    const docRef = await addDoc(collection(db, "interviews"), {
      userId,
      ...record,
      timestamp: new Date().toISOString()
    });
    return docRef.id;
  } catch (e) {
    console.error("Error saving document: ", e);
    throw e;
  }
};

// Fetch user's previous interviews sorted by date
export const fetchUserInterviews = async (userId: string) => {
  try {
    const q = query(
      collection(db, "interviews"), 
      where("userId", "==", userId),
      orderBy("timestamp", "desc")
    );
    const querySnapshot = await getDocs(q);
    const records: any[] = [];
    querySnapshot.forEach((doc) => {
      records.push({ id: doc.id, ...doc.data() });
    });
    return records;
  } catch (e) {
    console.error("Error fetching documents: ", e);
    throw e;
  }
};
```

---

## Step 6: Hook into Zustand App State

Update your store configuration (`src/store/useStore.ts`) to synchronize status changes automatically:

```typescript
// In your src/store/useStore.ts:
import { auth, loginWithGoogle, logoutFromFirebase } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

// Listen to Firebase auth changes on application mount
export const listenToAuthChanges = (storeInstance: any) => {
  onAuthStateChanged(auth, async (firebaseUser) => {
    if (firebaseUser) {
      const newUser = {
        name: firebaseUser.displayName || 'Developer',
        email: firebaseUser.email || '',
        photoURL: firebaseUser.photoURL || '',
        googleLinked: true,
      };
      // Load Firestore records for this user
      // const history = await fetchUserInterviews(firebaseUser.uid);
      // storeInstance.setState({ user: newUser, history });
      storeInstance.setState({ user: newUser });
    } else {
      storeInstance.setState({ user: null });
    }
  });
};
```

You are now ready to run your application using production backends! Happy coding! 🚀
