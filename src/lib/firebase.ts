import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyANi3qnb-J6FK2iJG712HyVH7Ffre9W9RU",
  authDomain: "blogspace-4olgr.firebaseapp.com",
  projectId: "blogspace-4olgr",
  storageBucket: "blogspace-4olgr.firebasestorage.app",
  messagingSenderId: "949256947352",
  appId: "1:949256947352:web:a05aa826e6270b0d63b2ed"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
