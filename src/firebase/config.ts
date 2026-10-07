import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC9rVRyU_aHwOHWiMGyTgWd8ADMya-K6Hg",
  authDomain: "classmate-25e5e.firebaseapp.com",
  projectId: "classmate-25e5e",
  storageBucket: "classmate-25e5e.firebasestorage.app",
  messagingSenderId: "628281352525",
  appId: "1:628281352525:web:f44e9a1d98207207ad9704",
};

export const firebaseApp = initializeApp(firebaseConfig);

export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);
