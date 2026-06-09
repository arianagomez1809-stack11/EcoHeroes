import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyC7cGfGrgil5TN4VbzqdYP51AiM8Emmfjk",
  authDomain: "ecoheroes-571d9.firebaseapp.com",
  projectId: "ecoheroes-571d9",
  storageBucket: "ecoheroes-571d9.firebasestorage.app",
  messagingSenderId: "161908137055",
  appId: "1:161908137055:web:9db8bf27932bcbea2a4fea",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export default app;

import { getFirestore } from "firebase/firestore";
export const db = getFirestore(app);