import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Hardcoded config to ensure immediate functionality without env var issues
const firebaseConfig = {
    apiKey: "AIzaSyAYBV8k8-c68TwTTq1iLOZTIlUu_Mm-634",
    authDomain: "careeros-d8556.firebaseapp.com",
    projectId: "careeros-d8556",
    storageBucket: "careeros-d8556.firebasestorage.app",
    messagingSenderId: "351791581762",
    appId: "1:351791581762:web:301684a5d645e227adfbdb"
};

// Initialize Firebase (Singleton)
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export { auth, googleProvider };
