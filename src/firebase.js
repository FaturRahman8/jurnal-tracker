import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyC9OTwMP-hv98LC6vGN-qf3yMzVmC0aoVs",
  authDomain: "jurnal-tracker-15bc7.firebaseapp.com",
  projectId: "jurnal-tracker-15bc7",
  storageBucket: "jurnal-tracker-15bc7.firebasestorage.app",
  messagingSenderId: "20628338561",
  appId: "1:20628338561:web:c2d1ab8f0424921b2a1a80"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);