import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

// Your Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCjC7ol_TVtSUhL07uOxr7E0vMnk7y9gMo",
  authDomain: "ecommerce-c1153.firebaseapp.com",
  projectId: "ecommerce-c1153",
  storageBucket: "ecommerce-c1153.firebasestorage.app",
  messagingSenderId: "742268542010",
  appId: "1:742268542010:web:ddeac715cc1d3192052903",
  measurementId: "G-Z7BM7RXZMT"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore Database
export const db = getFirestore(app);

// Initialize Firebase Authentication
export const auth = getAuth(app);